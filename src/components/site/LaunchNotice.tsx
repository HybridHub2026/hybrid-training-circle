import { Link, T, Localized, useLanguage, translateText } from "@/i18n";
import { useState, type FormEvent } from "react";
import { FormProtection, useWebsiteForm } from "./WebsiteForm";
import { launchOfferCopy } from "@/i18n/launch-offer";

export function LaunchNotice() {
  const language = useLanguage();
  const websiteForm = useWebsiteForm();
  const copy=launchOfferCopy[language];
  const campaign=websiteForm.offer?.available !== false;
  const launchedAt=websiteForm.offer?.launchedAt;
  const expiry=launchedAt ? new Intl.DateTimeFormat({pt:"pt-PT",es:"es-ES",en:"en-GB"}[language],{dateStyle:"long",timeZone:"Europe/Lisbon"}).format(launchedAt+60*86400000) : null;
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [email, setEmail] = useState("");

  async function subscribe(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!websiteForm.ready || status === "sending") return;
    const fields = new FormData(event.currentTarget);
    if (fields.get("_gotcha")) return;
    setStatus("sending");
    try {
      await websiteForm.submit({ kind: "launch", email, idioma: language, campaign, consent: fields.get("consent") === "on", _gotcha: fields.get("_gotcha") ?? "", consentimento: campaign ? copy.consent : translateText("Quero receber por email o aviso de lançamento da Hybrid Hub. Posso cancelar a qualquer momento por resposta ao email.", language) });
      setStatus("success");
      setEmail("");
    } catch {
      setStatus("error");
    }
  }

  return (
    <section id="aviso-lancamento" className="scroll-mt-16 border-y border-border bg-muted">
      <div className="mx-auto max-w-3xl px-5 py-7 md:px-10 md:py-10">
        <p className="eyebrow">{campaign ? copy.eyebrow : <T>{"App em preparação · iOS e Android"}</T>}</p>
        <h2 className="mt-3 text-balance text-3xl md:text-4xl">{copy.title}</h2>
        <p className={`mt-2 text-sm text-neutral-300 md:text-base ${campaign ? "hidden sm:block" : ""}`}>{campaign ? copy.intro : copy.full}</p>
        {campaign && (
          <div className="mt-4 rounded-sm border border-primary/60 px-4 pt-3">
            <p className="font-bold text-primary">{copy.highlight}</p>
            <p className="mt-1 text-sm text-neutral-300">{copy.rules[1]}</p>
            <details className="text-sm">
              <summary className="cursor-pointer py-3 text-primary underline underline-offset-4">{copy.conditions}</summary>
              <ul className="list-disc space-y-3 pb-4 pl-5 text-neutral-300">
                {copy.rules.map((rule, index) => (
                  <li key={index}>{index === 2 && expiry ? `${copy.expires} ${expiry}.` : rule}</li>
                ))}
              </ul>
            </details>
          </div>
        )}
        {status === "success" ? (
          <div className="mt-8 rounded-sm border border-primary p-6" role="status">
            <p className="font-semibold"><T>{"O teu pedido foi recebido!"}</T></p>
            <p className="mt-2 text-muted-foreground">{campaign ? copy.success : <T>{"Vamos avisar-te neste email quando a app estiver disponível. Obrigado por fazeres parte deste início."}</T>}</p>
          </div>
        ) : (
          <form onSubmit={subscribe} method="POST" className="mt-4">
            <input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
            <label htmlFor="launch-email" className="text-sm font-medium"><T>{"O teu email"}</T></label>
            <div className="mt-1 flex">
              <Localized as="input" id="launch-email" name="email" type="email" autoComplete="email" required maxLength={254} value={email} onChange={(event) => setEmail(event.target.value)} placeholder="nome@exemplo.pt" className="min-h-12 min-w-0 flex-1 rounded-sm border border-border bg-background px-4 text-base focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary" aria-describedby="launch-privacy launch-feedback" disabled={status === "sending"} />
            </div>
            <label className="mt-3 flex cursor-pointer items-start gap-3 text-sm leading-5 text-neutral-300">
              <input type="checkbox" name="consent" required className="mt-1 h-5 w-5 shrink-0 accent-primary" disabled={status === "sending"} />
              <span>{campaign ? copy.consent : <T>{"Quero receber por email o aviso de lançamento da Hybrid Hub. Posso cancelar a qualquer momento por resposta ao email."}</T>}</span>
            </label>
            <div className="sm:flex sm:items-end sm:gap-4">
              <div className="min-w-0 flex-1 [&>div]:mt-3">
                <FormProtection {...websiteForm.protection} language={language} />
              </div>
              <button type="submit" className="btn-primary mt-3 min-h-12 w-full px-3 text-xs disabled:cursor-wait disabled:opacity-60 sm:w-auto sm:px-5 sm:text-sm" disabled={!websiteForm.ready || status === "sending"}>
                {status === "sending" ? <T>{"A enviar…"}</T> : copy.button}
              </button>
            </div>
            <p id="launch-privacy" className="mt-3 text-sm text-muted-foreground"><T>{"Consulta a "}</T><Link to="/privacidade" className="text-primary underline underline-offset-4"><T>{"Política de Privacidade"}</T></Link><T>{" para saberes como tratamos os teus dados."}</T></p>
            <p id="launch-feedback" role={status === "error" ? "alert" : "status"} className="mt-4 text-sm text-foreground"><T>{status === "error" ? "Não foi possível enviar o pedido. O teu email continua no campo; tenta novamente ou contacta hybridhubadmin@gmail.com." : ""}</T></p>
          </form>
        )}
      </div>
    </section>
  );
}
