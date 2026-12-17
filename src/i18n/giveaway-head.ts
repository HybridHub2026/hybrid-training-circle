import { translateText } from "@/i18n";
import { languageAlternates, localizedPath, type Language } from "@/i18n/language";
import photo from "@/assets/train-together.jpg";

export function giveawayHead(language: Language) {
  const url = "https://hybridhub.pt" + localizedPath("/giveaway", language);
  const title = translateText("Giveaway | Hybrid Hub · Prova HX365", language);
  const description = translateText(
    "Entras a solo. Competes em dupla. Consulta o estado das inscrições para o giveaway da Hybrid Hub.",
    language,
  );
  return {
    meta: [
      { title },
      { name: "description", content: description },
      { name: "robots", content: "noindex,follow" },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:url", content: url },
      { property: "og:image", content: new URL(photo, url).href },
      { property: "og:locale", content: { pt: "pt_PT", en: "en_GB", es: "es_ES" }[language] },
    ],
    links: [{ rel: "canonical", href: url }, ...languageAlternates("/giveaway")],
  };
}
