import { Link, Localized, T, useLanguage } from "@/i18n";

import { useState, type UIEvent } from "react";
import { LaunchNotice } from "./LaunchNotice";
import { Smartphone, ArrowRight, Compass, UsersRound, Dumbbell } from "lucide-react";
import hero from "@/assets/glimpse-hybrid-leiria-runner.jpg";
import train from "@/assets/hybrid-hub-community-sunset.png";
import { appScreens } from "./app-screens";
import type { MemberHighlights } from "./member-profiles";
import merch from "@/assets/hybrid-hub-em-breve.png";

export { Features } from "./FeatureCarousel";

const wrap = "mx-auto max-w-7xl px-5 md:px-10";

export function Hero() {
  return (
    <section data-home-hero className="relative flex min-h-[100svh] items-center overflow-hidden">
      <Localized as="img" src={hero} alt="Atleta a correr num evento de corrida ao ar livre" width={1920} height={1280} className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0 bg-background/72 md:bg-background/60" />
      <div className={`relative w-full pb-8 pt-20 md:pb-10 md:pt-24 [@media(max-height:720px)]:pb-4 [@media(max-height:720px)]:pt-20 ${wrap}`}>
        <h1 className="text-5xl sm:text-6xl lg:text-[clamp(4rem,17svh,8rem)]"><T>{"TRAIN•"}</T><br /><span className="text-primary"><T>{"CONNECT•"}</T></span><br /><T>{"COMPETE"}</T></h1>
        <p className="mt-6 max-w-xl text-lg font-medium md:text-xl [@media(max-height:720px)]:mt-4"><T>{"Encontra companhia para correr, treinar e preparar a tua próxima prova."}</T></p>
        <p className="mt-2 max-w-xl text-neutral-200"><T>Em breve para iOS e Android.</T></p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row [@media(max-height:720px)]:mt-5">
          <a href="#aviso-lancamento" className="btn-primary px-3 text-center text-xs sm:px-7 sm:text-sm"><T>Avisem-me no lançamento</T><ArrowRight size={16} aria-hidden="true" className="shrink-0" /></a>
          <a href="#funcionalidades" className="btn-ghost px-3 text-center text-xs sm:px-7 sm:text-sm"><T>Ver a app em ação</T></a>
        </div>
      </div>
    </section>
  );
}

export function About({ compact = false }: { compact?: boolean }) {
  return (
    <section className={`grid grid-cols-1 items-center gap-8 py-8 md:grid-cols-2 md:gap-12 md:py-16 ${wrap} ${compact ? "md:py-14" : ""}`}>
      <Localized as="img" src={train} alt="Grupo de atletas a conversar junto ao mar ao pôr do sol" loading="lazy" width={1080} height={1350} className={`aspect-[4/5] w-full rounded-sm object-cover ${compact ? "max-w-[280px] md:max-w-[400px]" : "max-w-[320px] md:max-w-[440px]"}`} />
      <div>
        <p className="eyebrow"><T>{"Sobre a Hybrid Hub"}</T></p>
        <h2 className="mt-4 text-3xl md:text-5xl"><T>{"MAIS DO QUE "}</T><span className="text-primary"><T>{"TREINAR."}</T></span></h2>
        {compact ? (
          <>
            <p className="mt-6 text-muted-foreground md:text-lg"><T>{"Nem sempre é fácil encontrar alguém com quem treinar ou participar numa prova. A Hybrid Hub nasceu para aproximar pessoas que partilham interesses, objetivos e a vontade de praticar desporto."}</T></p>
            <p className="mt-4 text-muted-foreground md:text-lg"><T>{"Não organizamos todos os treinos nem todos os eventos — ajudamos-te a encontrar as pessoas e as oportunidades certas."}</T></p>
          </>
        ) : (
          <p className="mt-5 text-pretty text-muted-foreground md:text-lg"><T>A Hybrid Hub nasceu para juntar quem quer treinar, mas nem sempre tem com quem. Encontra pessoas com o teu ritmo, partilha objetivos e transforma cada treino numa experiência em conjunto.</T></p>
        )}
      </div>
    </section>
  );
}

function PhoneSlot({ label, src }: { label: string; src?: string | undefined }) {
  if (src) {
    return (
      <div className="mx-auto w-56 shrink-0 snap-center rounded-[2.5rem] border-4 border-secondary bg-background p-2 md:w-full md:max-w-[220px]">
        <Localized as="img" src={src} alt={label} loading="lazy" width={864} height={1920} className="aspect-[9/19] w-full rounded-[2rem] object-cover" />
      </div>
    );
  }
  return (
    <div className="mx-auto w-56 shrink-0 snap-center rounded-[2.5rem] border-4 border-secondary bg-background p-2 md:w-full md:max-w-[220px]">
      <div className="flex aspect-[9/19] flex-col items-center justify-center gap-3 rounded-[2rem] border border-dashed border-border text-center text-muted-foreground">
        <Smartphone size={26} />
        <span className="px-6 text-xs font-medium uppercase tracking-widest"><T>{label}</T></span>
      </div>
    </div>
  );
}

const steps = [
  {
    n: "01", title: "EXPLORA", icon: Compass,
    summary: "Descobre treinos, provas e pessoas perto de ti.",
    text: "Descobre treinos e provas na tua zona.",
  },
  {
    n: "02", title: "LIGA-TE", icon: UsersRound,
    summary: "Encontra quem partilha os teus objetivos.",
    text: "Encontra pessoas com objetivos e horários compatíveis.",
  },
  {
    n: "03", title: "TREINA", icon: Dumbbell,
    summary: "Combina o encontro e supera-te em conjunto.",
    text: "Combina o local e a hora, e treina em companhia.",
  },
];

export function HowItWorksSummary() {
  return (
    <section id="como-funciona" aria-labelledby="steps-title" className={`scroll-mt-16 py-8 md:py-12 ${wrap}`}>
      <p className="eyebrow"><T>Como funciona</T></p>
      <h2 id="steps-title" className="mt-3 text-balance text-3xl leading-[1.08] md:text-5xl">
        <T>TRÊS PASSOS.</T>{" "}<span className="text-primary"><T>UM OBJETIVO.</T></span>
      </h2>
      <ol className="mt-5 grid border-b border-border md:mt-8 md:grid-cols-3 md:gap-8 md:border-0">
        {steps.map(({ n, title, icon: Icon, summary }) => (
          <li key={n} className="flex items-start gap-4 border-t border-border py-4 md:border-primary md:pt-5 md:pb-0">
            <Icon aria-hidden="true" size={28} strokeWidth={1.6} className="shrink-0 text-primary md:size-8" />
            <div>
              <h3 className="text-lg md:text-2xl">
                <span className="mr-2 text-primary" aria-hidden="true">{n}</span><T>{title}</T>
              </h3>
              <p className="mt-1 text-pretty text-sm leading-relaxed text-muted-foreground md:mt-2 md:text-base">
                <T>{summary}</T>
              </p>
            </div>
          </li>
        ))}
      </ol>
      <Link to="/como-funciona" className="btn-ghost mt-6 w-full px-3 text-center text-xs sm:w-auto sm:px-7 sm:text-sm md:mt-8">
        <T>Descobre como funciona</T><ArrowRight size={16} aria-hidden="true" className="shrink-0" />
      </Link>
    </section>
  );
}

export function HowItWorks({ headingLevel = 2 }: { headingLevel?: 1 | 2 }) {
  const screens = appScreens[useLanguage()];
  const Heading = headingLevel === 1 ? "h1" : "h2";
  const [activeStep, setActiveStep] = useState(0);
  function updateProgress(event: UIEvent<HTMLDivElement>) {
    const track = event.currentTarget;
    const cards = Array.from(track.children) as HTMLElement[];
    const origin = cards[0]?.offsetLeft ?? 0;
    let nearest = 0;
    cards.forEach((card, index) => {
      if (Math.abs(card.offsetLeft - origin - track.scrollLeft) < Math.abs((cards[nearest]?.offsetLeft ?? origin) - origin - track.scrollLeft)) nearest = index;
    });
    setActiveStep(nearest);
  }
  return (
    <section className={`py-8 md:py-16 ${wrap}`}>
      <p className="eyebrow"><T>{"Como funciona"}</T></p>
      <Heading className="mt-4 text-3xl md:text-5xl"><T>{"EXPLORA. "}</T><span className="text-primary"><T>{"LIGA-TE."}</T></span><T>{" TREINA."}</T></Heading>
      <div className="mt-5 flex items-center justify-between gap-3 md:hidden">
        <p className="text-xs text-muted-foreground"><T>{"Desliza para ver os passos "}</T><span aria-hidden="true"><T>{"→"}</T></span></p>
        <p className="shrink-0 text-sm font-medium" role="status" aria-live="polite" aria-atomic="true"><T>{"Passo "}</T><T>{activeStep + 1}</T><T>{" de "}</T><T>{steps.length}</T></p>
      </div>
      <div className="mt-3 flex gap-2 md:hidden" aria-hidden="true">
        <T>{steps.map((s, index) => <span key={s.n} className={`h-1 flex-1 rounded-full ${index === activeStep ? "bg-primary" : "bg-border"}`} />)}</T>
      </div>
      <Localized as="div" onScroll={updateProgress} className="-mr-5 mt-8 flex snap-x snap-mandatory gap-5 overflow-x-auto overscroll-x-contain pr-5 pb-4 md:mr-0 md:mt-12 md:grid md:grid-cols-3 md:gap-8 md:overflow-visible md:pr-0 md:pb-0" role="region" aria-label="Passos de como funciona" tabIndex={0}>
        <T>{steps.map((s) => (
          <div key={s.n} className="w-[78vw] max-w-80 flex-none snap-start border-t border-primary pt-6 md:w-auto md:max-w-none">
            <span className="text-5xl font-extrabold text-primary"><T>{s.n}</T></span>
            <h3 className="mt-4 text-3xl"><T>{s.title}</T></h3>
            <p className="mt-3 min-h-12 text-muted-foreground"><T>{s.text}</T></p>
            <div className="mt-6"><PhoneSlot label={`Ecrã — ${s.title.toLowerCase()}`} src={s.n === "01" ? screens.explore : s.n === "02" ? screens.partners : screens.training} /></div>
          </div>
        ))}</T>
      </Localized>
    </section>
  );
}

export function Community({ headingLevel = 2, highlights = [] }: { headingLevel?: 1 | 2; highlights?: MemberHighlights }) {
  const Heading = headingLevel === 1 ? "h1" : "h2";
  return (
    <section className="bg-muted">
      <div className={`py-8 ${headingLevel === 1 ? "md:py-20" : "md:py-12"} ${wrap}`}>
        <p className="eyebrow"><T>{"Comunidade"}</T></p>
        <Heading className="mt-4 text-balance text-4xl md:text-6xl"><T>{"HÁ ESPAÇO "}</T><span className="text-primary"><T>{"PARA TI."}</T></span></Heading>
        {headingLevel === 1 && (
        <p className="mt-6 max-w-2xl text-muted-foreground md:text-lg"><T>{"Seja para correr, combinar corrida e força no treino híbrido ou preparar uma prova como HYROX, a Hybrid Hub aproxima pessoas com vontade de treinar em conjunto em Portugal."}</T></p>
        )}
        <div className={`grid gap-px bg-border sm:grid-cols-3 ${headingLevel === 1 ? "mt-10 md:mt-12" : "mt-4 md:mt-7"}`}>
          <T>{[
            { title: "A COMEÇAR", text: "Dá os primeiros passos com companhia e ganha confiança ao teu ritmo." },
            { title: "A TREINAR", text: "Partilha a rotina, mantém a motivação e encontra novos parceiros de treino." },
            { title: "A COMPETIR", text: "Encontra quem partilhe os teus objetivos e prepara a próxima prova em conjunto." },
          ].map(({ title, text }) => (
            <div key={title} className={`bg-muted sm:px-6 ${headingLevel === 1 ? "py-4 md:py-6" : "py-3 sm:first:pl-0"}`}>
              <h3 className={`font-extrabold ${headingLevel === 1 ? "text-2xl" : "text-xl md:text-2xl"}`}><T>{title}</T></h3>
              <p className={`text-sm leading-relaxed text-muted-foreground md:text-base ${headingLevel === 1 ? "mt-3" : "mt-1"}`}><T>{text}</T></p>
            </div>
          ))}</T>
        </div>
        {headingLevel === 2 && (
          <div className="mt-4 border-t border-border pt-5 md:mt-7 md:pt-7">
            {highlights.length > 0 && (
              <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-center md:gap-6">
                <p className="text-lg font-semibold md:text-xl"><T>Já há quem faça parte. Só faltas tu.</T></p>
                <ul className="flex flex-wrap gap-x-5 gap-y-2 max-sm:grid max-sm:grid-flow-col max-sm:auto-cols-fr max-sm:gap-2">
                  {highlights.map(({ id, kind, name, src }) => (
                    <li key={id} className="flex min-w-0 items-center gap-2 max-sm:flex-col">
                      {src ? (
                        <img src={src} width={52} height={52} alt="" loading="lazy" className="size-13 shrink-0 rounded-lg border border-border bg-black object-contain" />
                      ) : (
                        <span className="grid size-13 shrink-0 place-items-center rounded-lg border border-border bg-black text-primary" aria-hidden="true">
                          {kind === "coach" ? <Dumbbell /> : <UsersRound />}
                        </span>
                      )}
                      <span className="text-center text-xs font-medium [overflow-wrap:anywhere] md:text-sm">{name}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <div className="grid gap-3 md:grid-cols-2">
              <Link to="/quem-ja-faz-parte" className="btn-primary min-h-12 px-4 text-center text-xs md:text-sm"><T>Quem já faz parte</T><ArrowRight size={16} className="shrink-0" aria-hidden="true" /></Link>
              <Link to="/coaches-comunidades" className="btn-ghost min-h-12 border-primary px-4 text-center text-xs hover:bg-primary md:text-sm"><T>És coach ou representas uma comunidade?</T><ArrowRight size={16} className="shrink-0" aria-hidden="true" /></Link>
            </div>
            <div className="mt-3 flex flex-wrap gap-x-6 text-sm text-neutral-300 underline underline-offset-4">
              <Link to="/comunidade" className="py-2 hover:text-primary"><T>Explora a comunidade</T></Link>
              <Link to="/parceiros-de-treino" className="py-2 hover:text-primary"><T>Como encontrar parceiros</T></Link>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export function AppSummary() {
  return (
    <section id="app" aria-labelledby="app-title" className={`scroll-mt-16 py-8 text-center md:py-12 ${wrap}`}>
      <p className="eyebrow"><T>A app</T></p>
      <h2 id="app-title" className="mx-auto mt-3 max-w-3xl text-balance text-3xl leading-[1.08] md:text-5xl">
        <T>O TEU PRÓXIMO DESAFIO</T>{" "}<span className="block text-primary"><T>COMEÇA AQUI.</T></span>
      </h2>
      <p className="mx-auto mt-4 max-w-2xl text-pretty text-sm leading-relaxed text-muted-foreground sm:text-base md:text-lg">
        <T>A Hybrid Hub está a chegar. Prepara-te para encontrar parceiros, descobrir novos desafios e treinar em comunidade.</T>
      </p>
      <div className="mx-auto mt-5 grid max-w-md grid-cols-2 gap-3">
        {["App Store", "Google Play"].map((store) => (
          <div key={store} className="flex flex-col items-center justify-center rounded-sm border border-dashed border-border px-1 py-2.5 uppercase sm:flex-row sm:gap-1.5">
            <span className="text-xs font-semibold tracking-wider">{store}</span>
            <span className="text-[11px] tracking-wide text-muted-foreground">
              <span aria-hidden="true" className="hidden sm:inline">— </span><T>Em breve</T>
            </span>
          </div>
        ))}
      </div>
      <a href="#aviso-lancamento" className="btn-primary mt-5 w-full px-3 text-xs sm:w-auto sm:px-7 sm:text-sm">
        <T>Avisem-me no lançamento</T><ArrowRight size={16} aria-hidden="true" className="shrink-0" />
      </a>
    </section>
  );
}

export function AppShowcase({ headingLevel = 2 }: { headingLevel?: 1 | 2 }) {
  const screens = appScreens[useLanguage()];
  const Heading = headingLevel === 1 ? "h1" : "h2";
  return (
    <section className={`py-8 md:py-10 ${wrap}`}>
      <div className="max-w-2xl">
        <p className="eyebrow"><T>{"A app"}</T></p>
        <Heading className="mt-4 text-3xl md:text-5xl"><T>{"TUDO COMEÇA COM UMA "}</T><span className="text-primary"><T>{"LIGAÇÃO."}</T></span></Heading>
        <p className="mt-6 text-muted-foreground md:text-lg"><T>{"Encontra oportunidades, descobre pessoas e mantém-te ligado ao desporto."}</T></p>
        <p className="mt-4 text-sm text-muted-foreground"><T>{"A app está em preparação para iOS e Android."}</T></p>
        <Localized as="a" href="#aviso-lancamento" className="btn-primary mt-5"><T>{"Avisem-me no lançamento "}</T><ArrowRight size={16} /></Localized>
      </div>
      <div className="mt-10 flex snap-x gap-6 overflow-x-auto pb-4 md:mt-8 md:grid md:grid-cols-3 md:overflow-visible">
        <T>{[1, 2, 3].map((i) => (
          <PhoneSlot key={i} label={i === 1 ? "Ecrã de boas-vindas da app Hybrid Hub" : `Captura de ecrã ${i}`} src={i === 1 ? screens.welcome : i === 2 ? screens.actions : screens.create} />
        ))}</T>
      </div>
      {/* Espaço para os botões oficiais das lojas, quando a app estiver disponível. */}
      <div className="mt-8 grid grid-cols-2 gap-3 sm:flex sm:flex-row sm:gap-4 md:mt-6">
        <T>{["App Store", "Google Play"].map((s) => (
          <div key={s} className="flex h-12 min-w-0 items-center justify-center whitespace-nowrap rounded-sm border border-dashed border-border px-1 text-[10px] font-medium uppercase text-muted-foreground sm:h-14 sm:w-48 sm:px-0 sm:text-xs sm:tracking-widest">
            <T>{s}</T><T>{" — em breve"}</T></div>
        ))}</T>
      </div>
    </section>
  );
}

const merchItems = ["Bucket hats reversíveis", "T-shirts oficiais", "Hoodies oficiais"];

export function Shop() {
  return (
    <section className="bg-muted">
      <div className={`grid gap-8 py-8 md:grid-cols-2 md:items-center md:gap-12 md:py-16 ${wrap}`}>
        <Localized as="img" src={merch} alt="Sweatshirt e bucket hat Hybrid Hub — em breve" loading="lazy" width={1024} height={768} className="w-full rounded-sm object-cover" />
        <div>
          <p className="eyebrow"><T>{"Loja"}</T></p>
          <h2 className="mt-6 text-3xl md:text-5xl"><T>{"VESTE A "}</T><span className="text-primary"><T>{"COMUNIDADE."}</T></span></h2>
          <p className="mt-6 text-muted-foreground md:text-lg"><T>{"A Hybrid Hub também se vive fora dos treinos."}</T></p>
          <ul className="mt-8 space-y-2 text-sm">
            <T>{merchItems.map((m) => <li key={m} className="flex gap-3"><span className="text-primary"><T>{"—"}</T></span><T>{m}</T></li>)}</T>
          </ul>
          <p className="mt-8 text-sm font-bold tracking-[0.25em] text-primary"><T>{"EU NÃO TREINO SOZINHO."}</T></p>
          <Link to="/loja" className="btn-ghost mt-6"><T>Ver a coleção</T><ArrowRight size={16} aria-hidden="true" /></Link>
        </div>
      </div>
    </section>
  );
}

export function FinalCta() {
  return <LaunchNotice />;
}

export function PageTop({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <div className={`pt-32 md:pt-40 ${wrap}`}>
      <p className="eyebrow"><T>{eyebrow}</T></p>
      <h1 className="mt-6 text-5xl md:text-8xl"><T>{title}</T></h1>
    </div>
  );
}
