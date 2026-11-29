import { Link, Localized, T } from "@/i18n";

import { Instagram } from "lucide-react";
import { Logo } from "./Logo";
import wordmark from "@/assets/hybrid-hub-wordmark.webp";

// Bootstrap Icons, MIT: https://github.com/twbs/icons/blob/main/icons/whatsapp.svg
function WhatsAppIcon({ size = 18 }: { size?: number }) {
  return <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} fill="currentColor" viewBox="0 0 16 16" aria-hidden="true">
    <path d="M13.601 2.326A7.85 7.85 0 0 0 7.994 0C3.627 0 .068 3.558.064 7.926c0 1.399.366 2.76 1.057 3.965L0 16l4.204-1.102a7.9 7.9 0 0 0 3.79.965h.004c4.368 0 7.926-3.558 7.93-7.93A7.9 7.9 0 0 0 13.6 2.326zM7.994 14.521a6.6 6.6 0 0 1-3.356-.92l-.24-.144-2.494.654.666-2.433-.156-.251a6.56 6.56 0 0 1-1.007-3.505c0-3.626 2.957-6.584 6.591-6.584a6.56 6.56 0 0 1 4.66 1.931 6.56 6.56 0 0 1 1.928 4.66c-.004 3.639-2.961 6.592-6.592 6.592m3.615-4.934c-.197-.099-1.17-.578-1.353-.646-.182-.065-.315-.099-.445.099-.133.197-.513.646-.627.775-.114.133-.232.148-.43.05-.197-.1-.836-.308-1.592-.985-.59-.525-.985-1.175-1.103-1.372-.114-.198-.011-.304.088-.403.087-.088.197-.232.296-.346.1-.114.133-.198.198-.33.065-.134.034-.248-.015-.347-.05-.099-.445-1.076-.612-1.47-.16-.389-.323-.335-.445-.34-.114-.007-.247-.007-.38-.007a.73.73 0 0 0-.529.247c-.182.198-.691.677-.691 1.654s.71 1.916.81 2.049c.098.133 1.394 2.132 3.383 2.992.47.205.84.326 1.129.418.475.152.904.129 1.246.08.38-.058 1.171-.48 1.338-.943.164-.464.164-.86.114-.943-.049-.084-.182-.133-.38-.232" />
  </svg>;
}

// Redes sociais: o ícone só fica clicável quando `href` está preenchido.
const socials = [
  {
    label: "Instagram",
    icon: Instagram,
    href: "https://www.instagram.com/hybridhub.app?utm_source=qr&exln=MWI5MTZwZTRjeTZtbA==",
  },
  {
    label: "WhatsApp",
    icon: WhatsAppIcon,
    href: "https://wa.me/351933002870",
  },
];

export function Footer() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)_auto] gap-x-5 gap-y-9 px-5 py-10 md:grid-cols-3 md:gap-12 md:px-10 md:py-16">
        <div className="col-span-2 flex flex-col items-center md:col-span-1 md:items-start">
          <div className="flex items-center gap-3">
            <Logo />
            <Localized as="img" src={wordmark} alt="Hybrid Hub" className="h-7 w-auto" />
          </div>
          <p className="mt-3 text-center text-xs tracking-[0.16em] text-foreground sm:text-sm sm:tracking-[0.3em] md:mt-4"><T>{"TRAIN • CONNECT • COMPETE"}</T></p>
        </div>
        <div className="flex min-w-0 flex-col gap-2.5 text-sm text-muted-foreground md:gap-3">
          <span className="eyebrow mb-1 md:mb-2"><T>{"Legal"}</T></span>
          <Link to="/privacidade" className="hover:text-foreground"><T>{"Política de Privacidade"}</T></Link>
          <Link to="/termos" className="hover:text-foreground"><T>{"Termos e Condições"}</T></Link>
          <Link to="/cookies" className="hover:text-foreground"><T>{"Cookies"}</T></Link>
          <Link to="/faq" className="hover:text-foreground"><T>{"FAQ"}</T></Link>
          <Link to="/contactos" className="hover:text-foreground"><T>{"Contacto"}</T></Link>
          <Link to="/coaches-comunidades" className="hover:text-foreground"><T>{"Coaches e comunidades"}</T></Link>
          <Link to="/quem-ja-faz-parte" className="hover:text-foreground"><T>{"Quem já faz parte"}</T></Link>
        </div>
        <div className="justify-self-end md:justify-self-start">
          <span className="eyebrow block max-w-40"><T>{"Segue-nos e conversa"}</T></span>
          <div className="mt-3 flex gap-3 md:mt-4">
            <T>{socials.map(({ label, icon: Icon, href }) =>
              href ? (
                <Localized as="a" key={label} href={href} aria-label={label} title={label === "WhatsApp" ? "WhatsApp: +351 933 002 870" : label} target="_blank" rel="noopener noreferrer" className="flex h-11 w-11 items-center justify-center rounded-full border border-border hover:border-primary hover:text-primary">
                  <Icon size={18} />
                </Localized>
              ) : (
                <Localized as="span" key={label} aria-label={`${label} (em breve)`} title="Em breve" className="flex h-11 w-11 items-center justify-center rounded-full border border-border text-muted-foreground">
                  <Icon size={18} />
                </Localized>
              ),
            )}</T>
          </div>
        </div>
      </div>
      <div className="border-t border-border px-5 py-4 text-center text-xs text-muted-foreground md:py-6"><T>{"© "}</T><T>{new Date().getFullYear()}</T><T>{" Hybrid Hub. Todos os direitos reservados."}</T></div>
    </footer>
  );
}
