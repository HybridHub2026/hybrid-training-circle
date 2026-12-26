import { useEffect, useState } from "react";
import { ArrowRight, MessageCircle, X } from "lucide-react";
import { Link, T, translateText, useLanguage } from "@/i18n";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

export function FloatingContact() {
  const language = useLanguage();
  const [open, setOpen] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // Keep signup/contact forms and footer links clear of the floating control.
    if (typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }
    const blocking = new Set<Element>();
    const update: IntersectionObserverCallback = (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) blocking.add(entry.target);
        else blocking.delete(entry.target);
      }
      const clear = blocking.size === 0;
      setVisible(clear);
      if (!clear) setOpen(false);
    };
    const observer = new IntersectionObserver(update, { rootMargin: "-64px 0px 0px 0px" });
    const targets = document.querySelectorAll("main form, #funcionalidades a[href='#aviso-lancamento'], #app a[href='#aviso-lancamento'], footer");
    targets.forEach((target) => observer.observe(target));
    if (!targets.length) setVisible(true);
    // Only hide near the floating button, so longer sections still offer contact.
    const obstacles = Array.from(document.querySelectorAll(
      document.querySelector("[data-home-hero]")
        ? "main [data-clear-contact], main section p, main section a"
        : "main [data-clear-contact]",
    )).filter((element) => !Array.from(targets).includes(element));
    let corner: IntersectionObserver | undefined;
    function watchCorner() {
      corner?.disconnect();
      obstacles.forEach((element) => blocking.delete(element));
      const width = window.innerWidth >= 768 ? 230 : 80;
      const top = Math.max(0, window.innerHeight - 92);
      const left = Math.max(0, document.documentElement.clientWidth - width);
      corner = new IntersectionObserver(update, { rootMargin: `-${top}px 0px 0px -${left}px` });
      for (const element of obstacles) corner.observe(element);
    }
    if (obstacles.length) {
      watchCorner();
      window.addEventListener("resize", watchCorner);
    }
    return () => {
      observer.disconnect();
      corner?.disconnect();
      window.removeEventListener("resize", watchCorner);
    };
  }, []);

  if (!visible) return null;
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label={translateText("Fala connosco", language)}
          title={translateText("Fala connosco", language)}
          className="fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 inline-flex h-12 min-w-12 items-center justify-center gap-2 rounded-full border border-primary bg-primary px-3 text-primary-foreground shadow-lg transition-colors hover:bg-primary/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary md:right-6 md:px-5"
        >
          <MessageCircle size={22} aria-hidden="true" />
          <span className="hidden text-sm font-semibold md:inline">
            <T>Fala connosco</T>
          </span>
        </button>
      </PopoverTrigger>
      <PopoverContent
        side="top"
        align="end"
        sideOffset={12}
        collisionPadding={16}
        aria-labelledby="floating-contact-title"
        aria-describedby="floating-contact-description"
        className="w-80 max-w-[calc(100vw-2rem)] rounded-sm border-primary/50 bg-background p-5 text-foreground shadow-xl"
      >
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label={translateText("Fechar contacto", language)}
          className="absolute top-2 right-2 flex h-10 w-10 items-center justify-center rounded-sm text-muted-foreground hover:text-foreground focus-visible:outline focus-visible:outline-primary"
        >
          <X size={18} aria-hidden="true" />
        </button>
        <h2 id="floating-contact-title" className="pr-8 text-lg leading-snug normal-case">
          <T>Tens alguma dúvida sobre a Hybrid Hub?</T>
        </h2>
        <p
          id="floating-contact-description"
          className="mt-3 text-sm leading-relaxed text-muted-foreground"
        >
          <T>Envia-nos uma mensagem através do formulário de contacto.</T>
        </p>
        <Link
          to="/contactos"
          hash="formulario-contacto"
          onClick={() => setOpen(false)}
          className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-sm bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground focus-visible:outline focus-visible:outline-offset-4 focus-visible:outline-primary"
        >
          <T>Enviar mensagem</T>
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </PopoverContent>
    </Popover>
  );
}
