import { languageAlternates } from "@/i18n/language";
import { createFileRoute, useLoaderData } from "@tanstack/react-router";
import { loadPublicProfiles } from "@/lib/public-profiles";
import { selectMemberHighlights, type MemberHighlights } from "@/components/site/member-profiles";
import { Hero, About, Features, HowItWorksSummary, Community, AppSummary, Shop, FinalCta } from "@/components/site/Sections";
import logo from "@/assets/hybrid-hub-logo.png";

const siteUrl = "https://hybridhub.pt/";
const structuredData = JSON.stringify({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${siteUrl}#website`,
      name: "Hybrid Hub",
      url: siteUrl,
      inLanguage: "pt-PT",
      publisher: { "@id": `${siteUrl}#organization` },
    },
    {
      "@type": "Organization",
      "@id": `${siteUrl}#organization`,
      name: "Hybrid Hub",
      url: siteUrl,
      logo: new URL(logo, siteUrl).toString(),
      sameAs: ["https://www.instagram.com/hybridhub.app/"],
    },
  ],
});

export async function homeLoader() {
  // The homepage must still work when the directory is offline or not configured.
  try {
    return selectMemberHighlights(await loadPublicProfiles());
  } catch {
    return [];
  }
}

export const Route = createFileRoute("/")({
  loader: homeLoader,
  head: () => ({
    meta: [
      { title: "Hybrid Hub | Corrida, HYROX e treino híbrido em Portugal" },
      { name: "description", content: "Encontra pessoas para correr, fazer treino híbrido e preparar provas como HYROX. Descobre parceiros, treinos e comunidades desportivas em Portugal." },
      { property: "og:title", content: "Hybrid Hub | Corrida, HYROX e treino híbrido em Portugal" },
      { property: "og:description", content: "O desporto aproxima pessoas. A Hybrid Hub ajuda-as a encontrar-se." },
    ],
    links: [...languageAlternates("/"), { rel: "canonical", href: "https://hybridhub.pt/" }],
    scripts: [{ type: "application/ld+json", children: structuredData }],
  }),
  component: HomePage,
});

function HomePage() {
  const highlights = useLoaderData({ strict: false }) as MemberHighlights;
  return (
    <>
      <Hero />
      <About />
      <Features showLaunchCta={false} />
      <HowItWorksSummary />
      <Community highlights={highlights} />
      <AppSummary />
      <Shop />
      <FinalCta />
    </>
  );
}
