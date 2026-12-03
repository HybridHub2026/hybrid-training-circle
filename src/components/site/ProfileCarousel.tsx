import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useLanguage } from "@/i18n";
import { ProfileCard } from "./ProfileCard";
import type { MemberProfile } from "./member-profiles";

const copy = {
  pt: {
    coach: "Coaches",
    community: "Comunidades",
    hint: "Desliza ou usa as setas para ver os perfis.",
    previous: "Perfis anteriores",
    next: "Perfis seguintes",
    profiles: "Perfis",
  },
  es: {
    coach: "Entrenadores",
    community: "Comunidades",
    hint: "Desliza o usa las flechas para ver los perfiles.",
    previous: "Perfiles anteriores",
    next: "Perfiles siguientes",
    profiles: "Perfiles",
  },
  en: {
    coach: "Coaches",
    community: "Communities",
    hint: "Swipe or use the arrows to explore the profiles.",
    previous: "Previous profiles",
    next: "Next profiles",
    profiles: "Profiles",
  },
};

export function ProfileCarousel({
  profiles,
  kind,
}: {
  profiles: MemberProfile[];
  kind: MemberProfile["kind"];
}) {
  const c = copy[useLanguage()];
  const track = useRef<HTMLUListElement>(null);
  const [position, setPosition] = useState({
    first: 0,
    last: Math.min(1, profiles.length),
    previous: false,
    next: false,
  });
  function measure() {
    const element = track.current;
    if (!element || !element.clientWidth) return;
    const bounds = element.getBoundingClientRect();
    const children = Array.from(element.children);
    if (!children.length) return;
    const cards = children.map((child, index) => ({
      index,
      bounds: child.getBoundingClientRect(),
    }));
    const complete = cards.filter(
      ({ bounds: child }) => child.left >= bounds.left - 1 && child.right <= bounds.right + 1,
    );
    const nearest = cards.reduce(
      (closest, card) =>
        Math.abs(card.bounds.left - bounds.left) < Math.abs(closest.bounds.left - bounds.left)
          ? card
          : closest,
      cards[0]!,
    ).index;
    const first = complete[0]?.index ?? nearest;
    const last = (complete.at(-1)?.index ?? nearest) + 1;
    const previous = element.scrollLeft > 1;
    const next = element.scrollLeft + element.clientWidth < element.scrollWidth - 1;
    setPosition((current) =>
      current.first === first &&
      current.last === last &&
      current.previous === previous &&
      current.next === next
        ? current
        : { first, last, previous, next },
    );
  }
  useEffect(() => {
    measure();
    const element = track.current;
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
    if (element) observer?.observe(element);
    window.addEventListener("resize", measure);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [profiles.length]);

  function move(direction: "previous" | "next" | "first" | "last") {
    const element = track.current;
    if (!element) return;
    const children = Array.from(element.children) as HTMLElement[];
    const origin = children[0]?.offsetLeft ?? 0;
    const max = Math.max(0, element.scrollWidth - element.clientWidth);
    const stops = [...new Set(children.map((child) => Math.min(max, child.offsetLeft - origin)))];
    const target =
      direction === "first"
        ? 0
        : direction === "last"
          ? max
          : direction === "next"
            ? (stops.find((stop) => stop > element.scrollLeft + 1) ?? max)
            : (stops.filter((stop) => stop < element.scrollLeft - 1).at(-1) ?? 0);
    element.scrollTo({
      left: target,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }
  function keyboard(event: KeyboardEvent<HTMLUListElement>) {
    if (event.target !== event.currentTarget || event.altKey || event.ctrlKey || event.metaKey)
      return;
    const directions: Record<string, "previous" | "next" | "first" | "last"> = {
      ArrowLeft: "previous",
      ArrowRight: "next",
      Home: "first",
      End: "last",
    };
    const direction = directions[event.key];
    if (!direction) return;
    event.preventDefault();
    move(direction);
  }
  if (!profiles.length) return null;
  const range =
    position.last > position.first + 1
      ? `${position.first + 1}–${position.last}`
      : `${position.first + 1}`;
  const button =
    "flex h-11 w-11 items-center justify-center rounded-sm border border-primary text-primary transition-colors hover:bg-primary hover:text-background focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-default disabled:border-border disabled:text-muted-foreground disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-muted-foreground";
  return (
    <div className="mt-7 min-w-0">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-muted-foreground">{c.hint}</p>
        <div className="flex items-center gap-3">
          <p
            role="status"
            aria-live="polite"
            aria-atomic="true"
            className="min-w-16 text-center text-sm tabular-nums"
          >
            <span className="sr-only">
              {c[kind]} — {c.profiles}{" "}
            </span>
            {range} / {profiles.length}
          </p>
          <button
            type="button"
            className={button}
            aria-label={`${c.previous} — ${c[kind]}`}
            aria-controls={`profiles-${kind}`}
            disabled={!position.previous}
            onClick={() => move("previous")}
          >
            <ArrowLeft size={18} aria-hidden="true" />
          </button>
          <button
            type="button"
            className={button}
            aria-label={`${c.next} — ${c[kind]}`}
            aria-controls={`profiles-${kind}`}
            disabled={!position.next}
            onClick={() => move("next")}
          >
            <ArrowRight size={18} aria-hidden="true" />
          </button>
        </div>
      </div>
      <ul
        ref={track}
        id={`profiles-${kind}`}
        tabIndex={0}
        aria-label={c[kind]}
        onScroll={measure}
        onKeyDown={keyboard}
        className="relative flex snap-x snap-mandatory items-stretch gap-6 overflow-x-auto overscroll-x-contain pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
      >
        {profiles.map((profile) => (
          <li
            key={profile.id}
            className="w-[86%] min-w-0 shrink-0 snap-start sm:w-[calc((100%-1.5rem)/2)] lg:w-[calc((100%-3rem)/3)]"
          >
            <ProfileCard profile={profile} />
          </li>
        ))}
      </ul>
      <div className="mt-2 h-1 overflow-hidden rounded-full bg-border" aria-hidden="true">
        <div
          className="h-full rounded-full bg-primary motion-safe:transition-[width,margin-left]"
          style={{
            width: `${((position.last - position.first) / profiles.length) * 100}%`,
            marginLeft: `${(position.first / profiles.length) * 100}%`,
          }}
        />
      </div>
    </div>
  );
}
