import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import useEmblaCarousel from "embla-carousel-react";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Dumbbell,
  Globe2,
  Ticket,
  Users,
  UserCheck,
  X,
  ZoomIn,
} from "lucide-react";
import { T, useLanguage } from "@/i18n";
import { featureScreen, stories, topics as appTopics } from "./feature-stories";

const homeTopics = ["training", ...appTopics.filter((topic) => topic !== "training")] as const;

const icons = {
  partners: Users,
  training: Dumbbell,
  tickets: Ticket,
  races: CalendarDays,
  communities: Globe2,
  coaches: UserCheck,
};
const labels = {
  pt: {
    title: "Já te aconteceu?",
    previous: "Funcionalidade anterior",
    next: "Funcionalidade seguinte",
    enlarge: "Ampliar ecrã",
    close: "Fechar imagem",
    action: "O teu próximo desafio começa aqui.",
  },
  es: {
    title: "¿Te ha pasado?",
    previous: "Función anterior",
    next: "Función siguiente",
    enlarge: "Ampliar pantalla",
    close: "Cerrar imagen",
    action: "Tu próximo reto empieza aquí.",
  },
  en: {
    title: "Sound familiar?",
    previous: "Previous feature",
    next: "Next feature",
    enlarge: "Enlarge screenshot",
    close: "Close image",
    action: "Your next challenge starts here.",
  },
};
const arrow =
  "grid size-11 shrink-0 place-items-center rounded-full border border-primary text-primary transition-colors enabled:cursor-pointer enabled:hover:bg-primary enabled:hover:text-background disabled:border-border disabled:text-muted-foreground/60 focus-visible:outline-2 focus-visible:outline-primary";

export function Features({ showLaunchCta = true }: { showLaunchCta?: boolean }) {
  const topics = showLaunchCta ? appTopics : homeTopics;
  const language = useLanguage();
  const copy = labels[language];
  const [viewport, api] = useEmblaCarousel({
    align: "start",
    breakpoints: { "(prefers-reduced-motion: reduce)": { duration: 0 } },
  });
  const [index, setIndex] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const current = topics[index]!;
  useEffect(() => {
    if (!api) return;
    const update = () => setIndex(api.selectedScrollSnap());
    update();
    api.on("select", update).on("reInit", update);
    return () => {
      api.off("select", update).off("reInit", update);
    };
  }, [api]);

  function navigate(event: KeyboardEvent<HTMLElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey || dialog.current?.open) return;
    switch (event.key) {
      case "ArrowLeft":
        api?.scrollPrev();
        break;
      case "ArrowRight":
        api?.scrollNext();
        break;
      case "Home":
        api?.scrollTo(0);
        break;
      case "End":
        api?.scrollTo(topics.length - 1);
        break;
      default:
        return;
    }
    event.preventDefault();
  }

  return (
    <section
      id="funcionalidades"
      aria-labelledby="features-title"
      onKeyDown={navigate}
      className="scroll-mt-16 bg-muted"
    >
      <div className="mx-auto max-w-7xl px-5 py-8 md:px-10 md:py-12">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2 md:mb-7">
          <div>
            <p className="eyebrow">
              <T>Funcionalidades</T>
            </p>
            <h2
              id="features-title"
              className="mt-2 scroll-mt-32 text-[clamp(1.05rem,5vw,1.875rem)] md:text-4xl"
            >
              {copy.title}
            </h2>
          </div>
          <div className="flex items-center gap-2 md:gap-4">
            <p
              role="status"
              aria-atomic="true"
              className="whitespace-nowrap text-xs font-semibold tabular-nums md:text-sm"
            >
              <span className="sr-only">{stories[language][current].label} </span>
              <span className="text-primary">{index + 1}</span>
              <span className="text-muted-foreground">/{topics.length}</span>
            </p>
            <button
              type="button"
              className={arrow}
              aria-label={copy.previous}
              disabled={index === 0}
              onClick={() => api?.scrollPrev()}
            >
              <ArrowLeft size={20} aria-hidden="true" />
            </button>
            <button
              type="button"
              className={arrow}
              aria-label={copy.next}
              disabled={index === topics.length - 1}
              onClick={() => api?.scrollNext()}
            >
              <ArrowRight size={20} aria-hidden="true" />
            </button>
          </div>
        </div>
        <div
          ref={viewport}
          tabIndex={0}
          role="group"
          aria-label={copy.title}
          className="-mr-5 cursor-grab overflow-hidden focus-visible:outline-2 focus-visible:outline-primary active:cursor-grabbing md:mr-0"
        >
          <div className="-ml-3 flex touch-pan-y touch-pinch-zoom md:-ml-6">
            {topics.map((topic, i) => {
              const story = stories[language][topic];
              const Icon = icons[topic];
              return (
                <div
                  key={topic}
                  aria-hidden={i !== index}
                  className="min-w-0 flex-[0_0_92%] pl-3 max-md:last:basis-[calc(92%+1.25rem)] max-md:last:pr-5 md:basis-full md:pl-6"
                >
                  <article className="grid h-full grid-rows-[auto_1fr] overflow-hidden rounded-lg border border-border bg-black md:grid-cols-[55%_45%] md:grid-rows-1 md:items-center">
                    <div className="px-5 pt-6 sm:px-8 md:py-10 lg:px-16">
                      <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[.14em] text-primary md:text-sm">
                        <Icon size={22} strokeWidth={1.7} aria-hidden="true" />
                        {story.label}
                      </p>
                      <h3 className="mt-4 max-w-xl text-balance text-2xl font-extrabold leading-[1.08] tracking-tight sm:text-3xl md:mt-6 md:text-[clamp(2rem,3.8vw,3.5rem)]">
                        {story.question} <span className="text-primary">{story.highlight}</span>
                      </h3>
                      <p className="mt-3 max-w-lg text-pretty text-sm leading-relaxed text-neutral-300 sm:text-base md:mt-5 lg:text-lg">
                        {story.answer}
                      </p>
                    </div>
                    <div className="relative isolate grid place-items-center overflow-hidden py-5 md:py-7">
                      <div
                        aria-hidden="true"
                        className="absolute -z-10 aspect-square w-full rounded-full bg-[radial-gradient(circle,rgba(251,201,23,.19),transparent_69%)]"
                      />
                      <button
                        type="button"
                        tabIndex={i === index ? 0 : -1}
                        aria-label={`${copy.enlarge} — ${story.label}`}
                        className="group relative w-[clamp(9.5rem,22svh,12rem)] cursor-zoom-in rounded-[1.8rem] border-2 border-neutral-600 bg-neutral-900 p-1 shadow-xl focus-visible:outline-2 focus-visible:outline-primary md:w-[clamp(13rem,29svh,16rem)] md:rounded-[2.4rem] md:p-1.5"
                        onClick={() => dialog.current?.showModal()}
                      >
                        <img
                          src={featureScreen(topic, language)}
                          width={720}
                          height={1500}
                          alt={story.alt}
                          loading="lazy"
                          draggable={false}
                          className="block h-auto w-full rounded-[1.45rem] md:rounded-[2rem]"
                        />
                        <span className="absolute -right-4 bottom-5 grid size-10 place-items-center rounded-full border border-primary/70 bg-black text-primary group-hover:bg-primary group-hover:text-black">
                          <ZoomIn size={19} aria-hidden="true" />
                        </span>
                      </button>
                    </div>
                  </article>
                </div>
              );
            })}
          </div>
        </div>
        <div className="mt-4 flex gap-1.5" data-clear-contact aria-hidden="true">
          {topics.map((topic) => (
            <span
              key={topic}
              className={`h-1 flex-1 rounded-full ${topic === current ? "bg-primary" : "bg-border"}`}
            />
          ))}
        </div>
        {showLaunchCta && (
          <div className="mt-6 flex flex-col items-center justify-between gap-4 text-center md:flex-row md:text-left">
            <p className="text-base font-semibold md:text-xl">{copy.action}</p>
            <a className="btn-primary w-full text-center sm:w-auto" href="#aviso-lancamento">
              <T>Avisem-me no lançamento</T>
              <ArrowRight size={16} aria-hidden="true" />
            </a>
          </div>
        )}
      </div>
      <dialog
        ref={dialog}
        aria-label={stories[language][current].label}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
        className="fixed inset-0 m-auto max-h-dvh max-w-full bg-transparent p-0 text-white backdrop:bg-black/95"
      >
        <button
          type="button"
          className="mb-1 ml-auto grid size-11 cursor-pointer place-items-center text-primary"
          aria-label={copy.close}
          onClick={() => dialog.current?.close()}
        >
          <X aria-hidden="true" />
        </button>
        <img
          loading="lazy"
          className="max-h-[calc(100dvh-4rem)] max-w-[96vw] rounded-2xl object-contain"
          alt={stories[language][current].alt}
          src={featureScreen(current, language)}
        />
      </dialog>
    </section>
  );
}
