import { ensureGiveawayTables, giveawayFields, registerGiveaway } from "./giveaway";
import { z } from "zod";
import { partnerSchema, partnerSubjects, partnerMessage, partnerConsent, isPartner } from "./partners";
import { consentText, makeEmail, type RecipientKind, type Submission } from "./emails";
import { campaignAvailability, campaignCode, campaignEmailKey, campaignMail, campaignStatements, ensureCampaign, queueOpeningMail } from "./campaign";
import { launchOfferCopy } from "../../i18n/launch-offer";
import { decodePartnerImage, ensurePartnerImages } from "./partner-images";

interface Statement {
  bind(...values: unknown[]): Statement;
  first<T>(): Promise<T | null>;
  all<T>(): Promise<{ results: T[] }>;
  run(): Promise<unknown>;
}
export interface FormsDatabase {
  prepare(sql: string): Statement;
  batch(statements: Statement[]): Promise<unknown>;
}
export interface FormsEnvironment {
  PROFILE_TRANSLATOR?: { run(model: string, input: { text: string; source_lang: string; target_lang: string }): Promise<{ translated_text?: string }> };
  FORMS_DB?: FormsDatabase;
  BREVO_API_KEY?: string;
  BREVO_SENDER_EMAIL?: string;
  FORMS_ADMIN_EMAIL?: string;
  FORMS_TURNSTILE_SITE_KEY?: string;
  FORMS_TURNSTILE_SECRET?: string;
}

const schema = z.object({
  id: z.string().uuid(),
  kind: z.enum(["launch", "contact", "partner", "giveaway"]),
  giveaway: giveawayFields.optional(),
  partner: partnerSchema.optional(),
  campaign: z.boolean().optional(),
  idioma: z.enum(["pt", "es", "en"]),
  email: z.string().trim().email().max(254).transform(value => value.toLowerCase()),
  nome: z.string().trim().max(100).default(""),
  assunto: z.string().trim().max(160).default(""),
  mensagem: z.string().trim().max(2000).default(""),
  consent: z.literal(true),
  token: z.string().min(1).max(4096),
  _gotcha: z.string().max(100).default(""),
}).refine(value => value.kind !== "contact" || (value.nome && value.assunto && value.mensagem && !isPartner(value.assunto)))
  .refine(value => value.kind !== "partner" || (value.nome && value.partner))
  .refine(value => value.kind === "partner" || value.partner === undefined)
  .refine(value => value.kind === "giveaway"
    ? !!value.giveaway && /^\S+\s+\S+/.test(value.nome) && !/[\r\n\t]/.test(value.nome)
    : value.giveaway === undefined)
  .refine(value => !value.campaign || value.kind === "launch");

const json = (body: unknown, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" } });
export function formsConfigured(env: FormsEnvironment) {
  return Boolean(env.FORMS_DB && env.BREVO_API_KEY && env.BREVO_SENDER_EMAIL && env.FORMS_TURNSTILE_SITE_KEY && env.FORMS_TURNSTILE_SECRET);
}

export async function readLimitedJson(request: Request, limit = 16384) {
  const reader = request.body?.getReader();
  if (!reader) throw new Error("empty_body");
  const chunks: Uint8Array[] = [];
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > limit) { await reader.cancel(); throw new Error("body_too_large"); }
    chunks.push(value);
  }
  const buffer = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) { buffer.set(chunk, offset); offset += chunk.byteLength; }
  return JSON.parse(new TextDecoder().decode(buffer)) as unknown;
}

async function digest(value: string) {
  return Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value))), byte => byte.toString(16).padStart(2, "0")).join("");
}

export async function handleForms(request: Request, env: FormsEnvironment, waitUntil?: (promise: Promise<unknown>) => void): Promise<Response> {
  if (request.method === "GET") {
    try { return json({ ready: formsConfigured(env), siteKey: env.FORMS_TURNSTILE_SITE_KEY ?? "", offer: env.FORMS_DB ? await campaignAvailability(env.FORMS_DB) : null }); }
    catch { return json({ ready: false, siteKey: "" }, 503); }
  }
  if (request.method !== "POST") return json({ error: "method_not_allowed" }, 405);
  if (!formsConfigured(env)) return json({ error: "service_unavailable" }, 503);
  const requestUrl = new URL(request.url);
  const allowedOrigins = new Set(["https://hybridhub.pt", "https://www.hybridhub.pt"]);
  if (["localhost", "127.0.0.1"].includes(requestUrl.hostname)) allowedOrigins.add(requestUrl.origin);
  if (!allowedOrigins.has(request.headers.get("origin") ?? "")) return json({ error: "invalid_origin" }, 403);
  if (!request.headers.get("content-type")?.startsWith("application/json")) return json({ error: "invalid_content_type" }, 415);
  let body: z.infer<typeof schema>;
  try {
    const result = schema.safeParse(await readLimitedJson(request, 700000));
    if (!result.success) return json({ error: "invalid_form" }, 400);
    body = result.data;
  } catch { return json({ error: "invalid_form" }, 400); }
  if (body._gotcha) return json({ accepted: true }, 202);
  let imageBytes: Uint8Array | undefined;
  try { if (body.partner?.image) imageBytes=decodePartnerImage(body.partner.image); }
  catch {return json({error:"invalid_image"},400);}
  const db = env.FORMS_DB!;
  const { token, _gotcha, ...content } = body;
  const requestHash = await digest(JSON.stringify(content));
  try {
    const existing = await db.prepare("SELECT request_hash FROM form_submissions WHERE id=?").bind(body.id).first<{ request_hash: string }>();
    if (existing) return existing.request_hash === requestHash ? json({ accepted: true }, 202) : json({ error: "request_conflict" }, 409);
    const verification = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: new URLSearchParams({ secret: env.FORMS_TURNSTILE_SECRET!, response: token, idempotency_key: body.id }),
      signal: AbortSignal.timeout(10000),
    });
    if (!verification.ok) return json({ error: "verification_unavailable" }, 503);
    const proof = await verification.json() as { success?: boolean; hostname?: string; action?: string };
    if (!proof.success || !["hybridhub.pt", "www.hybridhub.pt", ...(["localhost", "127.0.0.1"].includes(requestUrl.hostname) ? [requestUrl.hostname] : [])].includes(proof.hostname ?? "") || proof.action !== "website-form") return json({ error: "verification_failed" }, 403);
    if (body.kind === "giveaway") {
      const accepted = await registerGiveaway(db, body, body.giveaway!);
      if (accepted) {
        const delivery = deliverPendingMail(env, 2).catch(() => {
          console.error("Giveaway notification pending; scheduled retry will follow.");
        });
        if (waitUntil) waitUntil(delivery); else await delivery;
      }
      return accepted ? json({ accepted: true }, 202) : json({ error: "giveaway_changed" }, 409);
    }
    if (body.kind === "launch") {
      const signedUp = await db.prepare("SELECT id FROM form_submissions WHERE kind='launch' AND email=?").bind(body.email).first();
      if (signedUp && !body.campaign) return json({ accepted: true }, 202);
    }
    const now = Date.now();
    const partner = body.kind === "partner" ? body.partner! : undefined;
    const kind = body.kind === "partner" ? "contact" : body.kind;
    const submission: Submission = { id: body.id, kind, language: body.idioma, email: body.email, name: body.nome, subject: partner ? partnerSubjects[partner.type] : body.assunto, message: partner ? partnerMessage(partner) : body.mensagem, consent_text: partner ? partnerConsent[body.idioma] : body.campaign ? launchOfferCopy[body.idioma].consent : consentText(kind, body.idioma), request_hash: requestHash, created_at: now };
    if (body.campaign) await ensureCampaign(db);
    if (imageBytes) await ensurePartnerImages(db);
    await db.batch([
      db.prepare("INSERT INTO form_submissions(id,kind,language,email,name,subject,message,consent_text,request_hash,created_at) VALUES(?,?,?,?,?,?,?,?,?,?) ON CONFLICT DO NOTHING").bind(...Object.values(submission)),
      ...(imageBytes ? [db.prepare("INSERT INTO partner_application_images(submission_id,content_type,bytes,created_at) SELECT id,'image/webp',?,? FROM form_submissions WHERE id=? ON CONFLICT DO NOTHING").bind(imageBytes.buffer,now,body.id)] : []),
      ...(body.campaign ? campaignStatements(db, {id:body.id,email:body.email,emailKey:await campaignEmailKey(body.email),claimId:body.id,code:campaignCode(),language:body.idioma,now}) : []),
      ...(["user", "admin"] as const).map(recipient => db.prepare(`INSERT INTO form_mail_outbox(id,submission_id,recipient) SELECT ?,id,? FROM form_submissions WHERE id=? ${body.campaign ? "AND NOT EXISTS(SELECT 1 FROM launch_hat_slots WHERE submission_id=form_submissions.id)" : ""} ON CONFLICT DO NOTHING`).bind(`${body.id}:${recipient}`, recipient, body.id)),
    ]);
    // Acknowledgement means durably saved, even if the email provider is temporarily unavailable.
    const stored = await db.prepare("SELECT id FROM form_submissions WHERE id=? OR (kind='launch' AND email=?)").bind(body.id, body.email).first();
    if (!stored) throw new Error("save_failed");
    const delivery = deliverPendingMail(env, 2).catch(() => { console.error("Forms mail delivery pending; scheduled retry will follow."); });
    if (waitUntil) waitUntil(delivery); else await delivery;
    return json({ accepted: true }, 202);
  } catch {
    console.error("Website form could not be processed.");
    return json({ error: "service_unavailable" }, 503);
  }
}

interface MailJob { id: string; submission_id: string; recipient: RecipientKind; attempts: number; first_attempt_at: number | null; last_error: string | null }

export async function deliverPendingMail(env: FormsEnvironment, limit = 10) {
  if (!formsConfigured(env)) return;
  const db = env.FORMS_DB!;
  await queueOpeningMail(db);
  await ensureGiveawayTables(db);
  for (let index = 0; index < limit; index++) {
    const now = Date.now();
    const day = new Date(now).toISOString().slice(0, 10);
    const candidate = await db.prepare(`SELECT id,source FROM (
      SELECT id,recipient,state,next_attempt_at,lease_until,'form_mail_outbox' AS source FROM form_mail_outbox
      UNION ALL
      SELECT id,recipient,state,next_attempt_at,lease_until,'hx365_mail_outbox' AS source FROM hx365_mail_outbox
    ) WHERE (state='pending' AND next_attempt_at<=?) OR (state='sending' AND lease_until<=?)
    ORDER BY CASE recipient WHEN 'user' THEN 0 ELSE 1 END,id LIMIT 1`).bind(now, now).first<{ id: string; source: string }>();
    if (!candidate) break;
    const mailTable = candidate.source === "hx365_mail_outbox" ? "hx365_mail_outbox" : "form_mail_outbox";
    // Reserve quota atomically; retries count conservatively towards the same daily allowance.
    await db.prepare("INSERT INTO form_mail_budget(day,used) VALUES(?,0) ON CONFLICT DO NOTHING").bind(day).run();
    const budget = await db.prepare("UPDATE form_mail_budget SET used=used+1 WHERE day=? AND used<300 RETURNING used").bind(day).first();
    if (!budget) break;
    const job = await db.prepare(`UPDATE ${mailTable} SET state='sending',lease_until=?,attempts=attempts+1,first_attempt_at=COALESCE(first_attempt_at,?) WHERE id=? AND ((state='pending' AND next_attempt_at<=?) OR (state='sending' AND lease_until<=?)) RETURNING id,submission_id,recipient,attempts,first_attempt_at,last_error`).bind(now + 90000, now, candidate.id, now, now).first<MailJob>();
    if (!job) continue;
    // Never retry an ambiguous transport failure after Brevo's idempotency window.
    if (job.attempts > 8 || (job.last_error === "uncertain" && now - (job.first_attempt_at ?? now) >= 14 * 60000)) {
      await db.prepare(`UPDATE ${mailTable} SET state='review',lease_until=0 WHERE id=?`).bind(job.id).run();
      continue;
    }
    const submission = mailTable === "hx365_mail_outbox"
      ? await db.prepare(`SELECT id,'contact' AS kind,language,email,name,
          'Nova participação no giveaway HX365' AS subject,
          'Instagram: @' || instagram || char(10) || 'Consultar participação: https://hybridhub.pt/inscritos' AS message,
          'Participação no giveaway HX365' AS consent_text,'' AS request_hash,created AS created_at
          FROM hx365_entries WHERE id=?`).bind(job.submission_id).first<Submission>()
      : await db.prepare("SELECT * FROM form_submissions WHERE id=?").bind(job.submission_id).first<Submission>();
    if (!submission) continue;
    let failure = "uncertain";
    let review = false;
    let delay = Math.min(60000 * 2 ** (job.attempts - 1), 3600000);
    try {
      const offer = submission.kind === "launch" && (job.id.includes(":campaign:") || job.id.startsWith("campaign-open:") || Object.values(launchOfferCopy).some(copy=>copy.consent===submission.consent_text)) ? await campaignMail(db,submission.id,job.id.startsWith("campaign-open:")) : undefined;
      const response = await fetch("https://api.brevo.com/v3/smtp/email", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json", "api-key": env.BREVO_API_KEY! },
        body: JSON.stringify({ ...makeEmail(submission, job.recipient, env.BREVO_SENDER_EMAIL!, env.FORMS_ADMIN_EMAIL ?? "hybridhubadmin@gmail.com", offer), ...(mailTable === "hx365_mail_outbox" ? { subject: "Hybrid Hub — nova participação no giveaway HX365" } : {}), headers: { IdempotencyKey: job.id } }),
        signal: AbortSignal.timeout(10000),
      });
      const result = await response.json().catch(() => ({})) as { messageId?: string; code?: string; message?: string };
      if (response.ok && result.messageId) {
        await db.prepare(`UPDATE ${mailTable} SET state='sent',message_id=?,lease_until=0,last_error=NULL WHERE id=?`).bind(result.messageId, job.id).run();
        continue;
      }
      // Brevo returns duplicate_parameter when a previously accepted idempotent request is repeated.
      if (response.status === 400 && result.code === "duplicate_parameter" && /idempotenc/i.test(result.message ?? "")) {
        await db.prepare(`UPDATE ${mailTable} SET state='sent',lease_until=0,last_error=NULL WHERE id=?`).bind(job.id).run();
        continue;
      }
      failure = `provider_${response.status}`;
      review = response.status >= 400 && response.status < 500 && ![402, 429].includes(response.status) && result.code !== "not_enough_credits";
      if (response.status === 402 || result.code === "not_enough_credits") delay = 24 * 3600000;
    } catch { /* Keep ambiguous failures within the provider's idempotency window. */ }
    await db.prepare(`UPDATE ${mailTable} SET state=?,last_error=?,next_attempt_at=?,lease_until=0 WHERE id=?`).bind(review ? "review" : "pending", failure, now + delay, job.id).run();
  }
  await db.prepare("DELETE FROM form_mail_budget WHERE day<?").bind(new Date(Date.now() - 7 * 86400000).toISOString().slice(0, 10)).run();
}
