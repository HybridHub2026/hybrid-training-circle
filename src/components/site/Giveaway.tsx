import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Check,
  ChevronDown,
  Clock3,
  Instagram,
  MapPin,
} from "lucide-react";
import { Link, T, useLanguage } from "@/i18n";
import {
  categories,
  levels,
  paces,
  raceDefaults,
  type Giveaway,
  type GiveawaySettings,
} from "@/lib/giveaway";
import { FormProtection, useWebsiteForm } from "./WebsiteForm";
import photo from "@/assets/train-together.jpg";

const raceUrl = "https://simulation.hx365.pt/";
const instagram = "https://www.instagram.com/hybridhub.app/";
const input =
  "mt-2 block w-full min-w-0 border border-white/25 rounded-sm bg-[#111] py-3 px-3 text-base font-normal focus:outline-primary";
const check = "mt-0.5 size-5 shrink-0 accent-primary";
const link = "text-primary underline underline-offset-4";

function localizedDate(value: string, language: string) {
  // Date-only and datetime-local values are already in Lisbon time.
  const [day, time] = value.split("T");
  const date = new Intl.DateTimeFormat(
    language === "pt" ? "pt-PT" : language === "es" ? "es-ES" : "en-GB",
    { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" },
  ).format(new Date(day + "T12:00Z"));
  return time ? date + " · " + time : date;
}

export function GiveawayContent({
  campaign,
  preview = false,
  error = false,
}: {
  campaign: Giveaway | null;
  preview?: boolean;
  error?: boolean;
}) {
  const language = useLanguage();
  const settings = campaign?.settings;
  const open = campaign?.state === "open" && settings;
  return (
    <div className="isolate [--primary:#F5C518]">
      <section className="relative isolate overflow-hidden border-b border-border">
        <div className="absolute inset-y-0 right-0 -z-10 w-full sm:w-2/3 lg:w-[56%]">
          <img
            src={photo}
            alt=""
            fetchPriority="high"
            className="size-full -translate-y-12 object-cover object-[50%_42%] sm:translate-y-0 sm:object-[50%_49%]"
          />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,#0009_0%,#0002_29%,#0009_54%,#000_95%)] sm:bg-[linear-gradient(90deg,black_0%,#0006_33%,#0000_73%),linear-gradient(0deg,#0009,transparent_45%)]" />
        </div>
        <div
          className={`mx-auto flex max-w-7xl flex-col items-start justify-end px-5 pb-10 md:px-10 md:pb-16 sm:justify-center ${preview ? "pt-24" : "pt-52 sm:pt-36"} ${open ? "min-h-[530px]" : "min-h-[max(650px,82svh)]"}`}
        >
          <p className="flex items-center gap-3 text-xs font-semibold tracking-[.18em] uppercase">
            <span className="bg-primary px-2.5 py-1 text-black">
              <T>Giveaway</T>
            </span>
            <span>
              Hybrid Hub <span className="text-primary">/</span> HX365
            </span>
          </p>
          <h1 className="mt-6 max-w-[16ch] text-[clamp(1.65rem,8.35vw,4rem)] leading-[1.01] tracking-[-.045em] sm:text-[clamp(2.4rem,5.25vw,4.6rem)]">
            <T>Entras a solo.</T>
            <br />
            <span className="text-primary">
              <T>Competes em dupla.</T>
            </span>
          </h1>
          {campaign?.state === "pending" && (
            <div className="mt-7 max-w-[29rem] sm:w-1/2">
              <p className="mb-5 text-sm font-medium text-zinc-200">
                <a
                  className="inline-flex items-center gap-2 hover:underline"
                  href={raceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <CalendarDays className="shrink-0 text-primary" size={17} />{" "}
                  <span>
                    {localizedDate(raceDefaults.eventDate, language)}
                    <br className="sm:hidden" />
                    <span className="hidden sm:inline"> · </span>Vila Nova de Famalicão
                  </span>{" "}
                  <ArrowUpRight className="shrink-0" size={16} />
                </a>
              </p>
              <p className="text-lg font-semibold">
                <T>O giveaway ainda não abriu.</T>
              </p>
              <p className="mt-2 text-base leading-relaxed text-zinc-300">
                <T>
                  Ainda não tens parceiro para a prova? Segue a Hybrid Hub no Instagram para saberes
                  quando abrem as inscrições.
                </T>
              </p>
            </div>
          )}
          {campaign?.state === "closed" && (
            <div className="mt-7 max-w-md sm:w-1/2">
              <p className="text-lg font-semibold">
                <T>Inscrições encerradas.</T>
              </p>
              <p className="mt-2 text-zinc-300">
                <T>Obrigado pelo teu interesse. Acompanha as novidades no nosso Instagram.</T>
              </p>
            </div>
          )}
          {open && (
            <p className="mt-6 max-w-[30rem] text-base leading-relaxed text-zinc-200 sm:w-[48%] md:text-lg">
              <T>
                A Hybrid Hub oferece uma inscrição dupla para a prova da HX365. Inscreve-te a solo.
                Vamos sortear duas pessoas que ainda não se conhecem para competirem juntas.
              </T>
            </p>
          )}
          {error ? (
            <p role="alert" className="mt-8 max-w-md">
              <T>Não foi possível verificar as inscrições.</T>{" "}
              <button className={link} onClick={() => window.location.reload()}>
                <T>Tentar novamente</T>
              </button>
            </p>
          ) : !campaign ? (
            <p role="status" className="mt-8">
              <T>A verificar as inscrições…</T>
            </p>
          ) : open ? (
            <a className="btn-primary mt-7" href="#participar">
              <T>Quero participar</T>
              <ArrowDown size={18} />
            </a>
          ) : (
            <a
              className="btn-primary mt-7"
              href={instagram}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Instagram size={18} />
              @hybridhub.app
              <ArrowUpRight size={17} />
            </a>
          )}
        </div>
      </section>
      {settings && (
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-10 md:px-10 md:py-16 lg:grid-cols-[minmax(0,0.86fr)_minmax(0,1.14fr)] lg:gap-20">
          <section className="min-w-0">
            <p className="eyebrow">
              <a
                className="inline-flex items-center gap-2 hover:underline"
                href={raceUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <T>Prova HX365</T>
                <ArrowUpRight size={16} />
              </a>
            </p>
            <ul className="mt-5 space-y-3 text-sm leading-relaxed">
              <li className="flex items-start gap-3">
                <CalendarDays className="shrink-0 text-primary" size={19} />
                {settings.eventDate
                  ? localizedDate(settings.eventDate, language)
                  : "Data da prova por definir"}
              </li>
              <li className="flex items-start gap-3">
                <MapPin className="shrink-0 text-primary" size={19} />
                <span className="break-words">{settings.location || "Local por definir"}</span>
              </li>
              <li className="flex items-start gap-3">
                <Clock3 className="shrink-0 text-primary" size={19} />
                <span>
                  <T>Fim das inscrições</T>
                  <br />
                  {settings.closing
                    ? localizedDate(settings.closing, language)
                    : "Prazo por definir"}{" "}
                  <T>(hora de Lisboa)</T>
                </span>
              </li>
            </ul>
            {open && (
              <>
                <h2 className="mt-10 text-2xl">
                  <T>Como participar</T>
                </h2>
                <ol className="mt-3 divide-y divide-border text-sm leading-relaxed text-zinc-200">
                  {[
                    "Segue a Hybrid Hub e a HX365 no Instagram.",
                    "Deixa um gosto na publicação do giveaway e comenta «EU VOU».",
                    "Preenche o formulário individualmente. Só conta uma participação por pessoa.",
                  ].map((step, i) => (
                    <li className="flex gap-4 py-4" key={step}>
                      <span aria-hidden="true" className="font-bold text-primary">
                        0{i + 1}
                      </span>
                      <T>{step}</T>
                    </li>
                  ))}
                </ol>
                <a
                  className="inline-flex items-center gap-2 text-sm font-medium text-primary"
                  target="_blank"
                  rel="noopener noreferrer"
                  href={preview ? instagram : settings.post || instagram}
                >
                  <T>
                    {settings.post && !preview
                      ? "Ver publicação no Instagram"
                      : "Abrir Instagram da Hybrid Hub"}
                  </T>
                  <ArrowUpRight size={16} />
                </a>
              </>
            )}
            <details
              id="regulamento"
              className="group mt-7 scroll-mt-24 border-y border-border py-5 text-sm"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-2 font-semibold">
                <T>Regulamento do giveaway</T> (PT)
                <ChevronDown size={18} className="ml-auto group-open:rotate-180" />
              </summary>
              <div
                lang="pt-PT"
                className="mt-5 whitespace-pre-wrap break-words leading-relaxed text-zinc-300"
              >
                {settings.rules || "O texto do regulamento será apresentado aqui."}
              </div>
            </details>
            <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
              <T>
                Esta iniciativa não é patrocinada nem administrada pelo Instagram e não está
                associada à plataforma.
              </T>
            </p>
          </section>
          {open && (
            <EntryForm
              key={campaign.revision}
              settings={settings}
              revision={campaign.revision}
              preview={preview}
            />
          )}
        </div>
      )}
    </div>
  );
}

function EntryForm({
  settings,
  revision,
  preview,
}: {
  settings: GiveawaySettings;
  revision: number;
  preview: boolean;
}) {
  const language = useLanguage();
  const [step, setStep] = useState(1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  const form = useWebsiteForm();
  const move = (next: number) => {
    setStep(next);
    setError("");
    requestAnimationFrame(() => {
      heading.current?.focus({ preventScroll: true });
      heading.current?.scrollIntoView({ block: "start" });
    });
  };
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const value = (key: string) => String(data.get(key) ?? "").trim();
    if (busy || data.get("_gotcha")) return;
    if (step === 1) {
      if (!/^\S+\s+\S+/.test(value("nome"))) return setError("Indica o teu nome e apelido.");
      if (!/^@?(?!\.)(?!.*\.\.)(?!.*\.$)[\w.]{1,30}$/.test(value("instagram")))
        return setError("Indica o teu utilizador do Instagram, sem o link.");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value("email")))
        return setError("Confirma o teu email.");
      move(2);
      return;
    }
    const selected = data.getAll("category");
    if (!selected.length) return setError("Escolhe pelo menos uma categoria.");
    if (preview) {
      move(3);
      return;
    }
    if (!form.ready) return;
    setError("");
    setBusy(true);
    try {
      await form.submit({
        kind: "giveaway",
        idioma: language,
        nome: value("nome"),
        email: value("email"),
        consent: data.has("consent"),
        giveaway: {
          revision,
          instagram: value("instagram"),
          age: Number(value("age")),
          categories: selected,
          previous: value("previous") === "yes",
          level: value("level"),
          pace: value("pace"),
          available: data.has("available"),
          stranger: data.has("stranger"),
          rules: data.has("rules"),
        },
      });
      move(3);
    } catch (reason) {
      setError(
        reason instanceof Error && reason.message === "giveaway_changed"
          ? "O prazo terminou ou as condições mudaram. Atualiza a página."
          : "Não foi possível confirmar a inscrição. Revê os dados e tenta novamente.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <section
      id="participar"
      className="min-w-0 scroll-mt-24 self-start rounded-sm border border-border bg-card p-4 sm:p-8"
    >
      {step < 3 ? (
        <div className="mb-6 flex items-center gap-3">
          <span className="eyebrow">
            <T>Passo</T> {step} / 2
          </span>
          <span className="h-px flex-1 bg-white/25">
            <span className={`block h-px bg-primary ${step === 1 ? "w-1/2" : "w-full"}`} />
          </span>
        </div>
      ) : (
        <Check className="mb-4 text-primary" />
      )}
      <h2
        ref={heading}
        tabIndex={-1}
        className="scroll-mt-40 text-2xl leading-tight outline-none sm:text-3xl"
      >
        <T>
          {step === 1
            ? "Os teus dados"
            : step === 2
              ? "A tua dupla"
              : preview
                ? "Fim da pré-visualização"
                : "Participação recebida"}
        </T>
      </h2>
      {step === 3 ? (
        <p role="status" className="mt-4 text-sm leading-relaxed">
          <T>
            {preview
              ? "Simulação concluída. Nenhum dado foi enviado."
              : "Vamos validar as participações. Se repetiste a inscrição, só conta a primeira por email ou Instagram. Contactamos os vencedores por email."}
          </T>
        </p>
      ) : (
        <form method="post" className="mt-5 text-sm" onSubmit={submit}>
          <input hidden tabIndex={-1} name="_gotcha" autoComplete="off" />
          <fieldset hidden={step !== 1} disabled={busy} className="min-w-0 space-y-4">
            <p className="text-muted-foreground">
              <T>Participação individual a partir dos 18 anos. Todos os campos são obrigatórios.</T>
            </p>
            <label className="block">
              <T>Nome completo</T>
              <input
                className={input}
                name="nome"
                autoComplete={preview ? "off" : "name"}
                maxLength={100}
                required
              />
            </label>
            <label className="block">
              <T>Email</T>
              <input
                type="email"
                name="email"
                className={input}
                autoComplete={preview ? "off" : "email"}
                maxLength={254}
                required
              />
            </label>
            <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_6rem] gap-3">
              <label>
                <T>Instagram</T>
                <input
                  className={input}
                  name="instagram"
                  maxLength={31}
                  autoCapitalize="none"
                  spellCheck={false}
                  placeholder="@..."
                  required
                />
              </label>
              <label>
                <T>Idade</T>
                <input
                  className={input}
                  type="number"
                  inputMode="numeric"
                  name="age"
                  min={18}
                  max={120}
                  required
                  placeholder="18+"
                />
              </label>
            </div>
            <label className="flex cursor-pointer gap-3 py-2">
              <input className={check} type="checkbox" name="available" required />
              <T>Tenho disponibilidade para a data e o local da prova.</T>
            </label>
          </fieldset>
          <fieldset hidden={step !== 2} disabled={step !== 2 || busy} className="min-w-0 space-y-5">
            <fieldset>
              <legend className="font-semibold">
                <T>Em que categorias aceitas competir?</T>
              </legend>
              <div className="mt-2 grid grid-cols-1 gap-2 min-[380px]:grid-cols-2">
                {settings.categories.map((key) => (
                  <label
                    key={key}
                    className="flex min-h-11 cursor-pointer items-center gap-2 rounded-sm border border-border px-2 text-[13px] sm:px-3 sm:text-sm has-checked:border-primary"
                  >
                    <input
                      className="size-4 accent-primary"
                      type="checkbox"
                      name="category"
                      value={key}
                    />
                    <T>{categories[key]}</T>
                  </label>
                ))}
              </div>
            </fieldset>
            <fieldset>
              <legend>
                <T>Já participaste numa prova de treino híbrido?</T>
              </legend>
              <div className="flex gap-6">
                {["yes", "no"].map((v) => (
                  <label key={v} className="flex min-h-11 items-center gap-2">
                    <input
                      name="previous"
                      required
                      className="size-4 accent-primary"
                      type="radio"
                      value={v}
                    />
                    <T>{v === "yes" ? "Sim" : "Não"}</T>
                  </label>
                ))}
              </div>
            </fieldset>
            {(
              [
                ["level", "Nível de experiência", levels],
                ["pace", "Ritmo médio de corrida", paces],
              ] as const
            ).map(([name, label, options]) => (
              <label className="block" key={name}>
                <T>{label}</T>
                <select className={input} name={name} defaultValue="" required>
                  <option disabled value="">
                    <T>Seleciona uma opção</T>
                  </option>
                  {Object.entries(options).map(([key, title]) => (
                    <option key={key} value={key}>
                      <T>{title}</T>
                    </option>
                  ))}
                </select>
              </label>
            ))}
            <label className="flex gap-3">
              <input className={check} name="stranger" type="checkbox" required />
              <T>Aceito competir com alguém que ainda não conheço.</T>
            </label>
            <label className="flex gap-3">
              <input className={check} name="rules" type="checkbox" required />
              <span>
                <T>Li e aceito o</T>{" "}
                <a
                  className={link}
                  href="#regulamento"
                  onClick={() => {
                    const rules = document.querySelector<HTMLDetailsElement>("#regulamento");
                    if (rules) rules.open = true;
                  }}
                >
                  <T>regulamento do giveaway</T>
                </a>
                .
              </span>
            </label>
            <label className="flex gap-3">
              <input className={check} name="consent" type="checkbox" required />
              <span>
                <T>Li a</T>{" "}
                <Link to="/privacidade" target="_blank" rel="noopener" className={link}>
                  <T>Política de Privacidade</T>
                </Link>{" "}
                <T>
                  e aceito o tratamento dos meus dados pela Hybrid Hub para gerir a participação e
                  contactar os vencedores.
                </T>
              </span>
            </label>
            <p className="text-xs leading-relaxed text-muted-foreground">
              <T>
                Os dados ficam separados das listas de marketing. Para retirar a participação,
                escreve para
              </T>{" "}
              <a className="underline" href="mailto:hybridhubadmin@gmail.com">
                hybridhubadmin@gmail.com
              </a>
              .
            </p>
          </fieldset>
          {step === 2 && !preview && <FormProtection {...form.protection} language={language} />}
          {error && (
            <p role="alert" className="mt-4 text-primary">
              <T>{error}</T>
            </p>
          )}
          <div className="mt-5 flex flex-wrap items-center gap-3">
            {step === 2 && (
              <button
                type="button"
                className="min-h-11 px-2 underline"
                disabled={busy}
                onClick={() => move(1)}
              >
                <T>Voltar</T>
              </button>
            )}
            <button
              type="submit"
              className="btn-primary flex-1 px-3 disabled:opacity-50"
              disabled={busy || (step === 2 && !preview && !form.ready)}
            >
              <T>
                {step === 1
                  ? "Continuar"
                  : busy
                    ? "A enviar…"
                    : preview
                      ? "Simular inscrição"
                      : "Participar"}
              </T>
              <ArrowRight size={18} />
            </button>
          </div>
        </form>
      )}
    </section>
  );
}

export function GiveawayPage() {
  const [campaign, setCampaign] = useState<Giveaway | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/giveaway", { cache: "no-store", signal: controller.signal })
      .then(async (res) => {
        if (!res.ok) throw new Error();
        const data = (await res.json()) as Giveaway;
        if (!controller.signal.aborted) setCampaign(data);
      })
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });
    return () => controller.abort();
  }, []);
  return <GiveawayContent campaign={campaign} error={failed} />;
}
