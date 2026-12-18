// @vitest-environment node
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { randomUUID, createHash } from "node:crypto";
import { handleAdmin } from "@/server/forms/admin";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { handleForms, deliverPendingMail, type FormsDatabase, type FormsEnvironment } from "@/server/forms/service";

let sqlite: DatabaseSync;
let env: FormsEnvironment;
let fetchMock: ReturnType<typeof vi.fn>;

function databaseAdapter(db: DatabaseSync): FormsDatabase {
  function statement(sql: string, values: unknown[] = []) {
    const execute = () => db.prepare(sql);
    return {
      bind: (...args: unknown[]) => statement(sql, args.map(value=>value instanceof ArrayBuffer?new Uint8Array(value):value)),
      first: async <T>() => (execute().get(...values as never[]) ?? null) as T | null,
      all: async <T>() => ({ results: execute().all(...values as never[]) as T[] }),
      run: async () => execute().run(...values as never[]),
    };
  }
  return {
    prepare: statement,
    batch: async statements => {
      db.exec("BEGIN");
      try { for (const item of statements) await item.run(); db.exec("COMMIT"); }
      catch (error) { db.exec("ROLLBACK"); throw error; }
    },
  };
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-11-16T10:00:00Z"));
  sqlite = new DatabaseSync(":memory:");
  sqlite.exec(readFileSync("migrations/0001_website_forms.sql", "utf8"));
  env = { FORMS_DB: databaseAdapter(sqlite), BREVO_API_KEY: "test-secret-never-in-client", BREVO_SENDER_EMAIL: "avisos@hybridhub.pt", FORMS_TURNSTILE_SITE_KEY: "public-test-key", FORMS_TURNSTILE_SECRET: "private-test-key" };
  fetchMock = vi.fn(async (url: string) => url.includes("siteverify") ? Response.json({ success: true, hostname: "hybridhub.pt", action: "website-form" }) : Response.json({ messageId: randomUUID() }, { status: 201 }));
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => { sqlite.close(); vi.unstubAllGlobals(); vi.useRealTimers(); });

const payload = (extra: Record<string, unknown> = {}) => ({ id: randomUUID(), kind: "launch", idioma: "en", email: "athlete@example.com", consent: true, token: "valid-token", ...extra });
function request(body: unknown, origin = "https://hybridhub.pt") {
  return new Request("https://hybridhub.pt/api/forms", { method: "POST", headers: { Origin: origin, "Content-Type": "application/json" }, body: JSON.stringify(body) });
}
const mailCalls = () => fetchMock.mock.calls.filter(([url]) => String(url).includes("api.brevo.com"));

describe("website forms", () => {
  const partner = { type: "coach", city: "Maia", country: "Portugal", sports: "Corrida", description: "Treino para iniciantes", activities: "Individual e em grupo", website: "@coach" };
  it("stores an optional image atomically, retries without duplicates and restricts preview/download to the owner",async()=>{
    sqlite.exec(readFileSync("migrations/0002_subscribers_admin.sql","utf8"));
    const bytes=readFileSync("src/assets/hybrid-hub-wordmark.webp");
    const body=payload({kind:"partner",nome:"Coach Test",partner:{...partner,image:{contentType:"image/webp",data:bytes.toString("base64")}}});
    expect((await handleForms(request(body),env)).status).toBe(202);
    expect((await handleForms(request(body),env)).status).toBe(202);
    expect(sqlite.prepare("SELECT COUNT(*) AS n FROM partner_application_images").get()?.['n']).toBe(1);
    const image=sqlite.prepare("SELECT bytes FROM partner_application_images").get()?.['bytes'];
    expect(Buffer.from(image as Uint8Array)).toEqual(bytes);
    expect(sqlite.prepare("SELECT name FROM sqlite_master WHERE name='member_profiles'").get()).toBeUndefined();
    const messages=mailCalls().map(call=>String((call[1] as RequestInit).body));
    expect(messages).toHaveLength(2);expect(messages.join("")).not.toContain(bytes.toString("base64"));
    const privateUrl=`https://hybridhub.pt/api/admin?action=partner-image&id=${body.id}`;
    expect((await handleAdmin(new Request(privateUrl),env)).status).toBe(401);
    const token="a".repeat(64);
    sqlite.prepare("INSERT INTO admin_sessions(token_hash,expires_at) VALUES(?,?)").run(createHash("sha256").update(token).digest("hex"),Date.now()+3600000);
    const headers={Cookie:`__Host-hh_admin=${token}`};
    const preview=await handleAdmin(new Request(privateUrl,{headers}),env);
    expect(preview.status).toBe(200);expect(preview.headers.get("Content-Type")).toBe("image/webp");
    expect(preview.headers.get("Cache-Control")).toContain("no-store");expect(preview.headers.get("X-Content-Type-Options")).toBe("nosniff");
    expect(Buffer.from(await preview.arrayBuffer())).toEqual(bytes);
    const download=await handleAdmin(new Request(privateUrl+"&download=1",{headers}),env);expect(download.headers.get("Content-Disposition")).toContain("attachment");
    expect((await handleAdmin(new Request(privateUrl,{headers:{...headers,"sec-fetch-site":"cross-site"}}),env)).status).toBe(403);
    const list=await(await handleAdmin(new Request("https://hybridhub.pt/api/admin?action=list&group=partners",{headers}),env)).json();
    expect(list.subscribers[0]).toMatchObject({id:body.id,hasImage:1});expect(JSON.stringify(list)).not.toContain(bytes.toString("base64"));
    expect((await handleForms(request({...body,partner:{...partner}}),env)).status).toBe(409);
    sqlite.prepare("DELETE FROM form_submissions WHERE id=?").run(body.id);
    expect(sqlite.prepare("SELECT COUNT(*) AS n FROM partner_application_images").get()?.['n']).toBe(0);
    expect((await handleAdmin(new Request(privateUrl,{headers}),env)).status).toBe(404);
  });
  it("rejects disguised, oversized and misplaced images before saving or sending",async()=>{
    for (const image of [{contentType:"image/svg+xml",data:Buffer.from("<svg></svg>").toString("base64")},{contentType:"image/webp",data:Buffer.alloc(64,65).toString("base64")},{contentType:"image/webp",data:"a".repeat(666672)}]) {
      expect((await handleForms(request(payload({kind:"partner",nome:"Test",partner:{...partner,image}})),env)).status).toBe(400);
    }
    const bytes=readFileSync("src/assets/hybrid-hub-wordmark.webp");
    const image={contentType:"image/webp",data:bytes.toString("base64")};
    expect((await handleForms(request(payload({partner:{...partner,image}})),env)).status).toBe(400);
    expect(sqlite.prepare("SELECT COUNT(*) AS n FROM form_submissions").get()?.['n']).toBe(0);expect(fetchMock).not.toHaveBeenCalled();
    fetchMock.mockResolvedValueOnce(Response.json({success:false}));
    expect((await handleForms(request(payload({kind:"partner",nome:"Test",partner:{...partner,image}})),env)).status).toBe(403);
    expect(sqlite.prepare("SELECT COUNT(*) AS n FROM form_submissions").get()?.['n']).toBe(0);
  });
  it("rolls back both the image and application if the delivery queue cannot be saved",async()=>{
    sqlite.exec("CREATE TRIGGER reject_mail BEFORE INSERT ON form_mail_outbox BEGIN SELECT RAISE(ABORT,'test failure'); END;");
    const image={contentType:"image/webp",data:readFileSync("src/assets/hybrid-hub-wordmark.webp").toString("base64")};
    expect((await handleForms(request(payload({kind:"partner",nome:"Test",partner:{...partner,image}})),env)).status).toBe(503);
    expect(sqlite.prepare("SELECT COUNT(*) AS n FROM form_submissions").get()?.['n']).toBe(0);
    expect(sqlite.prepare("SELECT COUNT(*) AS n FROM partner_application_images").get()?.['n']).toBe(0);
    expect(mailCalls()).toHaveLength(0);
  });
  it.each(["pt", "es", "en"])("durably stores partner interest separately from launch and confirms next steps in %s", async idioma => {
    const body = payload({ kind: "partner", idioma, nome: "Coach Test", partner });
    expect((await handleForms(request(body), env)).status).toBe(202);
    const saved = sqlite.prepare("SELECT * FROM form_submissions").get();
    expect(saved?.['kind']).toBe("contact");
    expect(saved?.['subject']).toBe("[Participação] PT / coach");
    expect(saved?.['message']).toContain("Cidade: Maia");
    expect(saved?.['consent_text']).toMatch(/publica|published/);
    const emails = mailCalls().map(call => JSON.parse((call[1] as RequestInit).body as string));
    const user = emails.find(email => email.to[0].email === "athlete@example.com");
    expect(user.textContent).toMatch(idioma === "pt" ? /Nenhum perfil será publicado/ : idioma === "es" ? /No publicaremos ningún perfil/ : /won't publish a profile/);
    expect(emails.find(email => email.to[0].email === "hybridhubadmin@gmail.com").textContent).toContain("https://hybridhub.pt/inscritos");
    expect((await handleForms(request(body), env)).status).toBe(202);
    expect(mailCalls()).toHaveLength(2);
  });
  it("stores community activities and rejects incomplete or spoofed partner classifications", async () => {
    for (const invalid of [{ partner: undefined }, { partner: { ...partner, city: " " } }, { partner: { ...partner, type: "unknown" } }, { nome: "" }, { consent: false }]) {
      expect((await handleForms(request(payload({ kind: "partner", nome: "Test", partner, ...invalid })), env)).status).toBe(400);
    }
    expect((await handleForms(request(payload({ kind: "contact", nome: "Test", assunto: "[Participação] Comunidade", mensagem: "spoof" })), env)).status).toBe(400);
    expect(mailCalls()).toHaveLength(0);
    expect((await handleForms(request(payload({ kind: "partner", nome: "Run club", partner: { ...partner, type: "community", activities: "Sábados às 9h" } })), env)).status).toBe(202);
    const saved = sqlite.prepare("SELECT * FROM form_submissions").get();
    expect(saved?.['subject']).toBe("[Participação] Comunidade");
    expect(saved?.['message']).toContain("Atividades e frequência: Sábados às 9h");
  });
  it("only exposes public configuration and fails closed until setup is complete", async () => {
    const response = await handleForms(new Request("https://hybridhub.pt/api/forms"), env);
    expect(await response.json()).toEqual({ ready: true, siteKey: "public-test-key", offer: {available:true,reserved:0,launchedAt:null} });
    expect((await handleForms(request(payload()), {})).status).toBe(503);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each([
    [{ consent: false }, 400], [{ email: "invalid" }, 400], [{ idioma: "fr" }, 400], [{ kind: "contact" }, 400], [{ mensagem: "x".repeat(2001) }, 400],
  ])("rejects invalid form data without saving or sending", async (extra, status) => {
    expect((await handleForms(request(payload(extra)), env)).status).toBe(status);
    expect(sqlite.prepare("SELECT COUNT(*) AS total FROM form_submissions").get()?.['total']).toBe(0);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rejects cross-site submissions and invalid challenge hostnames", async () => {
    expect((await handleForms(request(payload(), "https://elsewhere.example"), env)).status).toBe(403);
    fetchMock.mockResolvedValue(Response.json({ success: true, hostname: "elsewhere.example", action: "website-form" }));
    expect((await handleForms(request(payload()), env)).status).toBe(403);
    expect(mailCalls()).toHaveLength(0);
  });

  it.each(["pt", "es", "en"])("saves consent and sends the correct %s confirmation plus one admin notification", async idioma => {
    expect((await handleForms(request(payload({ idioma })), env)).status).toBe(202);
    const saved = sqlite.prepare("SELECT * FROM form_submissions").get();
    expect(saved?.['language']).toBe(idioma);
    expect(saved?.['consent_text']).toMatch(idioma === "pt" ? /^Quero receber/ : idioma === "es" ? /^Quiero recibir/ : /^I want to receive/);
    const calls = mailCalls();
    expect(calls).toHaveLength(2);
    const emails = calls.map(call => JSON.parse((call[1] as RequestInit).body as string));
    expect(emails.find(email => email.to[0].email === "athlete@example.com").subject).toMatch(idioma === "pt" ? /inscrição confirmada/ : idioma === "es" ? /inscripción confirmada/ : /launch list/);
    expect(emails.find(email => email.to[0].email === "hybridhubadmin@gmail.com").replyTo.email).toBe("athlete@example.com");
    expect(sqlite.prepare("SELECT COUNT(*) AS total FROM form_mail_outbox WHERE state='sent'").get()?.['total']).toBe(2);
  });

  it("retries the same saved request without duplicate emails and rejects changed content with a reused id", async () => {
    const body = payload();
    expect((await handleForms(request(body), env)).status).toBe(202);
    expect((await handleForms(request(body), env)).status).toBe(202);
    expect((await handleForms(request({ ...body, email: "someone-else@example.com" }), env)).status).toBe(409);
    expect(mailCalls()).toHaveLength(2);
  });

  it("deduplicates launch sign-ups by email, including case differences", async () => {
    await handleForms(request(payload()), env);
    await handleForms(request(payload({ email: "ATHLETE@example.com" })), env);
    expect(mailCalls()).toHaveLength(2);
    expect(sqlite.prepare("SELECT COUNT(*) AS total FROM form_submissions").get()?.['total']).toBe(1);
  });

  it("stores a contact message and escapes user content in notification HTML", async () => {
    await handleForms(request(payload({ kind: "contact", nome: '<script>alert("name")</script>', assunto: "Pergunta", mensagem: "Mensagem <img src=x onerror=alert(1)>" })), env);
    const emails = mailCalls().map(call => JSON.parse((call[1] as RequestInit).body as string));
    const admin = emails.find(email => email.to[0].email === "hybridhubadmin@gmail.com");
    expect(admin.htmlContent).toContain("&lt;script&gt;");
    expect(admin.htmlContent).not.toContain("<script>");
    expect(admin.textContent).toContain("Mensagem <img src=x onerror=alert(1)>");
    expect(emails.find(email => email.to[0].email === "athlete@example.com").subject).toMatch(/received your message/);
  });

  it("keeps requests durably saved while the email provider is unavailable and retries later", async () => {
    const original = fetchMock.getMockImplementation()! as (url: string) => Promise<Response>;
    fetchMock.mockImplementation(async (url: string) => url.includes("siteverify") ? original(url) : Response.json({}, { status: 503 }));
    expect((await handleForms(request(payload()), env)).status).toBe(202);
    expect(sqlite.prepare("SELECT COUNT(*) AS total FROM form_submissions").get()?.['total']).toBe(1);
    expect(sqlite.prepare("SELECT COUNT(*) AS total FROM form_mail_outbox WHERE state='pending'").get()?.['total']).toBe(2);
    vi.setSystemTime(new Date("2026-11-16T10:02:00Z"));
    fetchMock.mockImplementation(original);
    await deliverPendingMail(env);
    expect(sqlite.prepare("SELECT COUNT(*) AS total FROM form_mail_outbox WHERE state='sent'").get()?.['total']).toBe(2);
  });

  it("queues emails after the daily free allowance is reserved, then sends them the next day", async () => {
    sqlite.prepare("INSERT INTO form_mail_budget(day,used) VALUES('2026-11-16',300)").run();
    expect((await handleForms(request(payload()), env)).status).toBe(202);
    expect(mailCalls()).toHaveLength(0);
    vi.setSystemTime(new Date("2026-11-17T00:05:00Z"));
    await deliverPendingMail(env);
    expect(mailCalls()).toHaveLength(2);
  });

  it("retries only the failed notification after a user confirmation has succeeded", async () => {
    fetchMock.mockImplementation(async (url: string, options?: RequestInit) => {
      if (url.includes("siteverify")) return Response.json({ success: true, hostname: "hybridhub.pt", action: "website-form" });
      const email = JSON.parse(options?.body as string);
      return email.to[0].email === "hybridhubadmin@gmail.com" ? Response.json({}, { status: 503 }) : Response.json({ messageId: "user-confirmation" }, { status: 201 });
    });
    await handleForms(request(payload()), env);
    expect(sqlite.prepare("SELECT state FROM form_mail_outbox WHERE recipient='user'").get()?.['state']).toBe("sent");
    vi.setSystemTime(new Date("2026-11-16T10:02:00Z"));
    fetchMock.mockResolvedValue(Response.json({ messageId: "admin-notification" }, { status: 201 }));
    await deliverPendingMail(env);
    const recipients = mailCalls().map(call => JSON.parse((call[1] as RequestInit).body as string).to[0].email);
    expect(recipients.filter(email => email === "athlete@example.com")).toHaveLength(1);
    expect(sqlite.prepare("SELECT COUNT(*) AS total FROM form_mail_outbox WHERE state='sent'").get()?.['total']).toBe(2);
  });

  it("does not acknowledge a submission if durable storage fails", async () => {
    const broken = { ...env, FORMS_DB: { ...env.FORMS_DB!, batch: async () => { throw new Error("storage_unavailable"); } } };
    const logger = vi.spyOn(console, "error").mockImplementation(() => {});
    expect((await handleForms(request(payload()), broken)).status).toBe(503);
    expect(mailCalls()).toHaveLength(0);
    logger.mockRestore();
  });
});

describe("HX365 giveaway", () => {
  const admin = "https://hybridhub.pt/api/admin";
  const cookie = "__Host-hh_admin=" + "a".repeat(64);
  const adminPost = (body: unknown, authenticated = true) =>
    handleAdmin(
      new Request(admin, {
        method: "POST",
        headers: {
          Origin: "https://hybridhub.pt",
          "Content-Type": "application/json",
          ...(authenticated ? { cookie } : {}),
        },
        body: JSON.stringify(body),
      }),
      env,
    );
  const settings = {
    location: "Vila Nova de Famalicão",
    eventDate: "2027-01-16",
    closing: "2026-12-29T20:00",
    categories: ["men", "mixed"],
    post: "https://www.instagram.com/p/example/?ref=tracking",
    rules: "Apenas para testes de integração. ".repeat(4),
  };
  const open = { action: "giveaway-open", revision: 0, confirmed: true, settings };
  const answers = {
    revision: 1,
    instagram: "@Atleta_1",
    age: 28,
    categories: ["mixed"],
    previous: false,
    level: "new",
    pace: "unknown",
    available: true,
    stranger: true,
    rules: true,
  };
  const entry = (extra: Record<string, unknown> = {}) =>
    payload({ kind: "giveaway", idioma: "pt", nome: "Ana Teste", giveaway: answers, ...extra });
  const send = async (data: unknown) => (await handleForms(request(data), env)).status;
  beforeEach(() => {
    sqlite.exec(readFileSync("migrations/0002_subscribers_admin.sql", "utf8"));
    sqlite
      .prepare("INSERT INTO admin_sessions(token_hash,expires_at) VALUES(?,?)")
      .run(createHash("sha256").update("a".repeat(64)).digest("hex"), Date.now() + 3600000);
  });

  it("does not start without valid dates, rules, owner approval and authentication", async () => {
    expect(await send(entry())).toBe(409);
    expect((await adminPost(open, false)).status).toBe(401);
    expect((await adminPost({ ...open, confirmed: false })).status).toBe(400);
    for (const bad of [
      { post: "https://invalid.invalid/p/fake/" },
      { categories: [] },
      { rules: "" },
      { eventDate: "2027-02-31" },
    ]) {
      expect((await adminPost({ ...open, settings: { ...settings, ...bad } })).status).toBe(400);
    }
    expect(
      (await adminPost({ ...open, settings: { ...settings, closing: "2027-01-22T22:00" } })).status,
    ).toBe(409);
    expect((await adminPost(open)).status).toBe(200);
    expect((await adminPost(open)).status).toBe(409);
    expect(await send(entry())).toBe(202);
    expect((await adminPost({ action: "giveaway-close", revision: 1 })).status).toBe(200);
    expect(await send(entry())).toBe(409);
    expect((await adminPost({ ...open, revision: 2 })).status).toBe(200);
    expect(await send(entry())).toBe(409);
    vi.setSystemTime(new Date("2026-12-29T20:00:00Z"));
    expect(await send(entry({ giveaway: { ...answers, revision: 3 } }))).toBe(409);
  });
  it("enforces categories, availability, consent and Turnstile before saving", async () => {
    expect((await adminPost(open)).ok).toBe(true);
    for (const bad of [
      { age: 17 },
      { available: false },
      { stranger: false },
      { rules: false },
      { categories: [] },
      { categories: ["mixed", "mixed"] },
      { instagram: "@.@xyz" },
      { level: "pro" },
    ]) {
      expect(await send(entry({ giveaway: { ...answers, ...bad } }))).toBe(400);
    }
    expect(await send(entry({ consent: false }))).toBe(400);
    expect(await send(entry({ campaign: true }))).toBe(400);
    expect(await send(entry({ giveaway: { ...answers, categories: ["women"] } }))).toBe(409);
    fetchMock.mockResolvedValueOnce(Response.json({ success: false }));
    expect(await send(entry())).toBe(403);
    expect(sqlite.prepare("SELECT count(*) n FROM hx365_entries").get()?.["n"]).toBe(0);
    expect(mailCalls()).toHaveLength(0);
  });
  it.each([
    ["pt", "Olá Ana,", "Obrigado por participares", "Boa sorte e bons treinos!"],
    ["es", "Hola Ana,", "Gracias por participar", "Mucha suerte"],
    ["en", "Hi Ana,", "Thanks for entering", "Good luck"],
  ])("thanks the entrant in %s without exposing the private notification", async (idioma, greeting, thanks, luck) => {
    expect((await adminPost(open)).ok).toBe(true);
    expect(await send(entry({ idioma }))).toBe(202);
    const messages = mailCalls().map(call => JSON.parse((call[1] as RequestInit).body as string));
    const message = messages.find(item => item.to[0].email === "athlete@example.com");
    expect(message.to).toEqual([{ email: "athlete@example.com" }]);
    expect(message.replyTo.email).toBe("hybridhubadmin@gmail.com");
    expect(message.subject).toContain("HX365");
    for (const body of [message.textContent, message.htmlContent]) {
      expect(body).toContain(greeting);
      expect(body).toContain(thanks);
      expect(body).toContain(luck);
      expect(body).not.toContain("/inscritos");
      expect(body).not.toContain("@atleta_1");
    }
    expect(new Set(messages.map(item => item.headers.IdempotencyKey)).size).toBe(2);
  });
  it.each(["user", "admin"])("only retries the failed %s notification", async recipient => {
    expect((await adminPost(open)).ok).toBe(true);
    fetchMock.mockImplementation(async (url: string, init: RequestInit) => {
      if (url.includes("siteverify")) return Response.json({ success: true, hostname: "hybridhub.pt", action: "website-form" });
      return JSON.parse(init.body as string).tags.includes(recipient)
        ? Response.json({}, { status: 503 })
        : Response.json({ messageId: randomUUID() }, { status: 201 });
    });
    const data = entry();
    expect(await send(data)).toBe(202);
    expect(sqlite.prepare("SELECT state FROM hx365_mail_outbox WHERE recipient=?").get(recipient)?.state).toBe("pending");
    expect(await send(data)).toBe(202);
    expect(mailCalls()).toHaveLength(2);
    vi.setSystemTime(Date.now() + 120000);
    fetchMock.mockResolvedValue(Response.json({ messageId: "giveaway-retry" }, { status: 201 }));
    await deliverPendingMail(env);
    expect(mailCalls()).toHaveLength(3);
    expect(JSON.parse((mailCalls()[2][1] as RequestInit).body as string).tags).toContain(recipient);
    expect(sqlite.prepare("SELECT COUNT(*) n FROM hx365_mail_outbox WHERE state='sent'").get()?.n).toBe(2);
  });
  it("separates entries, deduplicates email and handle, and restricts list and spreadsheet access", async () => {
    expect((await adminPost(open)).ok).toBe(true);
    const first = entry({ nome: "=Formula Test" });
    for (const data of [
      first,
      first,
      entry({ email: "ATHLETE@example.com", giveaway: { ...answers, instagram: "another" } }),
      entry({ email: "other@example.com", giveaway: { ...answers, instagram: "atleta_1" } }),
      entry({ email: "other@example.com", giveaway: { ...answers, instagram: "another" } }),
    ]) {
      expect(await send(data)).toBe(202);
    }
    expect(sqlite.prepare("SELECT COUNT(*) n FROM form_submissions").get()?.["n"]).toBe(0);
    const messages = mailCalls().map(call => JSON.parse((call[1] as RequestInit).body as string));
    expect(messages.map(item => item.to[0].email).sort()).toEqual([
      "athlete@example.com", "hybridhubadmin@gmail.com", "hybridhubadmin@gmail.com", "other@example.com",
    ]);
    for (const message of messages.filter(item => item.tags.includes("admin"))) {
      expect(message.to).toEqual([{ email: "hybridhubadmin@gmail.com" }]);
      expect(message.subject).toContain("giveaway HX365");
      expect(message.textContent).toContain("https://hybridhub.pt/inscritos");
    }
    for (const action of ["giveaway", "giveaway-export"]) {
      const url = admin + "?action=" + action;
      expect((await handleAdmin(new Request(url), env)).status).toBe(401);
      const response = await handleAdmin(new Request(url, { headers: { cookie } }), env);
      expect(response.headers.get("cache-control")).toContain("no-store");
      if (action === "giveaway") {
        const data = await response.json();
        expect(data.total).toBe(2);
        expect(data.entries[1]).toMatchObject({
          number: 1,
          instagram: "atleta_1",
          categories: ["mixed"],
          previous: false,
          revision: 1,
        });
        expect(data.settings.post).toBe("https://www.instagram.com/p/example/");
      } else {
        const csv = await response.text();
        expect(csv).toContain("'=Formula Test");
        expect(csv).toContain("Mista");
        expect(csv.split("\r\n")).toHaveLength(3);
      }
    }
  });
});
