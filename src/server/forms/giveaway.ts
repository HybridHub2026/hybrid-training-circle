import { z } from "zod";
import { initialGiveaway } from "./hx365-opening";
import { excelCsv } from "../../lib/partner-application";
import {
  categories,
  categoryKeys,
  levels,
  paces,
  lisbonMinute,
  type Giveaway,
  type GiveawayEntry,
  type GiveawaySettings,
} from "../../lib/giveaway";
import type { FormsDatabase } from "./service";

const choices = z
  .array(z.enum(categoryKeys))
  .min(1)
  .max(categoryKeys.length)
  .refine((items) => new Set(items).size === items.length);
const revision = z.number().int().nonnegative();
const campaignSettings = z.object({
  location: z.string().trim().min(2).max(150),
  eventDate: z.string().date(),
  closing: z
    .string()
    .regex(/^\d{4}-\d\d-\d\dT(?:[01]\d|2[0-3]):[0-5]\d$/)
    .refine((v) => z.string().date().safeParse(v.slice(0, 10)).success),
  categories: choices,
  post: z
    .string()
    .trim()
    .max(512)
    .regex(
      /^https:\/\/(?:www\.)?instagram\.com\/(?:[\w.]+\/)?(?:p|reels?|tv)\/[\w-]+\/?(?:\?[^\s]*)?$/i,
    )
    .transform((url) => url.split("?")[0]!)
    .or(z.literal("")),
  rules: z.string().trim().min(80).max(16000),
});
export const giveawayAction = z.discriminatedUnion("action", [
  z.object({ action: z.literal("giveaway-close"), revision }),
  z.object({
    action: z.literal("giveaway-open"),
    revision,
    confirmed: z.literal(true),
    settings: campaignSettings,
  }),
]);

export const giveawayFields = z.object({
  revision,
  instagram: z
    .string()
    .trim()
    .regex(/^@?(?!\.)(?!.*\.\.)[a-zA-Z0-9._]{1,30}(?<!\.)$/)
    .transform((handle) => handle.replace(/^@/, "").toLowerCase()),
  age: z.number().int().min(18).max(120),
  categories: choices,
  previous: z.boolean(),
  level: z.enum(["new", "intermediate", "advanced"]),
  pace: z.enum(["under5", "five", "six", "seven", "unknown"]),
  available: z.literal(true),
  stranger: z.literal(true),
  rules: z.literal(true),
});

const init = new WeakMap<FormsDatabase, Promise<unknown>>();
export async function ensureGiveawayTables(db: FormsDatabase) {
  let job = init.get(db);
  if (!job) {
    // Revisions keep the rules accepted at entry time, even if the organiser pauses the form.
    job = db.batch([
      db.prepare(`CREATE TABLE IF NOT EXISTS hx365_mail_outbox (
        id TEXT PRIMARY KEY, submission_id TEXT NOT NULL, recipient TEXT NOT NULL DEFAULT 'admin',
        state TEXT NOT NULL DEFAULT 'pending', attempts INTEGER NOT NULL DEFAULT 0,
        next_attempt_at INTEGER NOT NULL DEFAULT 0, lease_until INTEGER NOT NULL DEFAULT 0,
        first_attempt_at INTEGER, message_id TEXT, last_error TEXT)`),
      db.prepare(`CREATE TABLE IF NOT EXISTS hx365_settings (
        revision INTEGER PRIMARY KEY, enabled INTEGER NOT NULL, settings TEXT NOT NULL, changed_at INTEGER NOT NULL)`),
      db.prepare(`CREATE TABLE IF NOT EXISTS hx365_entries (
        number INTEGER PRIMARY KEY, id TEXT UNIQUE NOT NULL, email TEXT UNIQUE NOT NULL,
        instagram TEXT UNIQUE NOT NULL, name TEXT NOT NULL, language TEXT NOT NULL,
        answers TEXT NOT NULL, revision INTEGER NOT NULL REFERENCES hx365_settings(revision),
        created INTEGER NOT NULL)`),
    ]);
    init.set(db, job);
  }
  try {
    await job;
  } catch (error) {
    init.delete(db);
    throw error;
  }
}

export async function giveawayStatus(db: FormsDatabase): Promise<Giveaway> {
  await ensureGiveawayTables(db);
  type SettingsRow = { revision: number; enabled: number; settings: string };
  const latest = () =>
    db
      .prepare(
        "SELECT revision,enabled,settings FROM hx365_settings ORDER BY revision DESC LIMIT 1",
      )
      .first<SettingsRow>();
  let row = await latest();
  if (!row) {
    // Bootstrap the published campaign only once. An admin close or edit always wins,
    // including across simultaneous requests, fresh workers and redeploys.
    const now = Date.now();
    const currentMinute = lisbonMinute(now);
    if (currentMinute < initialGiveaway.from)
      return { state: "pending", revision: 0, settings: null };
    const settings = campaignSettings.parse(initialGiveaway.settings);
    if (
      settings.closing.slice(0, 10) > settings.eventDate ||
      initialGiveaway.from >= settings.closing
    )
      throw new Error("invalid_campaign_window");
    const insert = await db
      .prepare(
        `INSERT INTO hx365_settings(revision,enabled,settings,changed_at)
      SELECT 1, 1, ?, ? WHERE NOT EXISTS (SELECT 1 FROM hx365_settings)
      ON CONFLICT(revision) DO NOTHING RETURNING revision,enabled,settings`,
      )
      .bind(JSON.stringify(settings), now)
      .first<SettingsRow>();
    row = insert ?? (await latest());
    if (!row) throw new Error("campaign_unavailable");
  }
  const settings = JSON.parse(row.settings) as GiveawaySettings;
  const open = row.enabled && settings.closing > lisbonMinute(Date.now());
  return { state: open ? "open" : "closed", revision: row.revision, settings };
}

export async function changeGiveaway(db: FormsDatabase, body: z.infer<typeof giveawayAction>) {
  const current = await giveawayStatus(db);
  const opening = body.action === "giveaway-open";
  if (body.revision !== current.revision) return { error: "Atualiza a página. A campanha mudou." };
  const settings = opening ? body.settings : current.settings;
  if (!settings) return { error: "Ainda não há inscrições abertas." };
  if (
    opening &&
    (settings.closing <= lisbonMinute(Date.now()) ||
      settings.closing.slice(0, 10) > settings.eventDate)
  )
    return { error: "Escolhe um prazo futuro, até ao dia da prova." };
  const saved = await db
    .prepare(
      `INSERT INTO hx365_settings(revision,enabled,settings,changed_at)
      VALUES(?,?,?,?) ON CONFLICT(revision) DO NOTHING RETURNING revision`,
    )
    .bind(current.revision + 1, opening ? 1 : 0, JSON.stringify(settings), Date.now())
    .first();
  return saved ? { ok: true } : { error: "A campanha mudou. Atualiza a página." };
}

// The public response never discloses whether a handle or email was already registered.
export async function registerGiveaway(
  db: FormsDatabase,
  body: {
    id: string;
    email: string;
    nome: string;
    idioma: string;
    consent: true;
  },
  entry: z.infer<typeof giveawayFields>,
) {
  const current = await giveawayStatus(db);
  if (
    current.state !== "open" ||
    !current.settings ||
    entry.revision !== current.revision ||
    entry.categories.some((key) => !current.settings!.categories.includes(key))
  )
    return false;
  const { revision, instagram, ...answers } = entry;
  const now = Date.now();
  // Check the revision again inside the write so closing the form also stops in-flight requests.
  await db.batch([
    db
    .prepare(
      `INSERT INTO hx365_entries
    (id,email,instagram,name,language,answers,revision,created)
    SELECT ?,?,?,?,?,?,?,? FROM hx365_settings WHERE revision=? AND enabled=1
    AND revision=(SELECT MAX(revision) FROM hx365_settings)
    AND json_extract(settings,'$.closing')>?
    ON CONFLICT DO NOTHING`,
    )
    .bind(
      body.id,
      body.email,
      instagram,
      body.nome,
      body.idioma,
      JSON.stringify({ ...answers, consent: body.consent }),
      revision,
      now,
      revision,
      lisbonMinute(now),
    ),
    // Keep the original admin key and only enqueue mail for this new entry.
    ...(["user", "admin"] as const).map(recipient =>
      db.prepare(`INSERT INTO hx365_mail_outbox(id,submission_id,recipient)
        SELECT ?,id,? FROM hx365_entries WHERE id=? AND created=?
        ON CONFLICT DO NOTHING`).bind(
          recipient === "admin" ? `giveaway:${body.id}` : `giveaway:user:${body.id}`,
          recipient, body.id, now,
        ),
    ),
  ]);
  return !!(await db
    .prepare("SELECT 1 FROM hx365_entries WHERE email=? OR instagram=? OR id=? LIMIT 1")
    .bind(body.email, instagram, body.id)
    .first());
}

export async function giveawayList(db: FormsDatabase, csv: boolean) {
  const campaign = await giveawayStatus(db);
  const count = await db.prepare("SELECT COUNT(*) AS n FROM hx365_entries").first<{ n: number }>();
  const total = count?.n ?? 0;
  if (csv && total > 10000) throw new Error("export_too_large");
  const rows = await db
    .prepare(
      `SELECT number,name,email,instagram,answers,revision,created,language
    FROM hx365_entries ORDER BY number ${csv ? "ASC" : "DESC"} LIMIT ${csv ? 10000 : 25}`,
    )
    .all<
      Omit<GiveawayEntry, "categories" | "level" | "age" | "pace" | "previous"> & {
        answers: string;
        language: string;
      }
    >();
  const entries = rows.results.map(({ answers, ...row }) => ({
    ...row,
    ...(JSON.parse(answers) as Omit<GiveawayEntry, keyof typeof row>),
  }));
  if (!csv) return { ...campaign, total, entries };
  return excelCsv([
    [
      "Ordem",
      "Nome",
      "Instagram",
      "Email",
      "Idade",
      "Duplas",
      "Já fez uma prova híbrida",
      "Nível",
      "Ritmo",
      "Disponível",
      "Aceita parceiro desconhecido",
      "Regulamento e privacidade",
      "Versão",
      "Idioma",
      "Data (UTC)",
    ],
    ...entries.map((row) => [
      String(row.number),
      row.name,
      row.instagram,
      row.email,
      String(row.age),
      row.categories.map((key) => categories[key]).join(", "),
      row.previous ? "Sim" : "Não",
      levels[row.level],
      paces[row.pace],
      "Sim",
      "Sim",
      "Sim",
      String(row.revision),
      row.language,
      new Date(row.created).toISOString(),
    ]),
  ]);
}
