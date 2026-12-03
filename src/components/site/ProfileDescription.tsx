import { useEffect, useId, useRef, useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { translateText } from "@/i18n";
import type { Language } from "@/i18n/language";

export function ProfileDescription({
  text,
  name,
  language,
}: {
  text: string;
  name: string;
  language: Language;
}) {
  const paragraph = useRef<HTMLParagraphElement>(null);
  const id = useId();
  const [canExpand, setCanExpand] = useState(false);
  const [expandedText, setExpandedText] = useState<string | null>(null);
  const key = `${language}:${text}`;
  const expanded = expandedText === key;
  useEffect(() => {
    function measure() {
      const element = paragraph.current;
      if (!element) return;
      const lineHeight = Number.parseFloat(window.getComputedStyle(element).lineHeight);
      setCanExpand(Number.isFinite(lineHeight) && element.scrollHeight > lineHeight * 4 + 1);
    }
    measure();
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
    if (paragraph.current) observer?.observe(paragraph.current);
    window.addEventListener("resize", measure);
    void document.fonts?.ready.then(measure);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [text, language]);
  const Icon = expanded ? ChevronUp : ChevronDown;
  return (
    <div className="mt-4 flex-1">
      <p
        ref={paragraph}
        id={id}
        className={`text-[14px] leading-relaxed text-muted-foreground lg:text-[15px] ${expanded ? "" : "line-clamp-4"}`}
      >
        {text}
      </p>
      {canExpand && (
        <button
          type="button"
          aria-expanded={expanded}
          aria-controls={id}
          onClick={() => setExpandedText(expanded ? null : key)}
          className="mt-1 inline-flex min-h-11 items-center gap-1.5 rounded-sm text-sm font-medium text-primary underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          {translateText(expanded ? "Ver menos" : "Ver mais", language)}
          <span className="sr-only"> — {name}</span>
          <Icon size={16} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
