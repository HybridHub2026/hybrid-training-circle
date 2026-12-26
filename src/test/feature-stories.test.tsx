import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";
import { AppSummary, Features } from "@/components/site/Sections";

const locale = vi.hoisted(() => ({ pathname: "/" }));
vi.mock("@tanstack/react-router", () => ({
  useRouterState: ({ select }: { select: (state: { location: typeof locale }) => unknown }) =>
    select({ location: locale }),
}));

it.each([
  ["/", "O TEU PRÓXIMO DESAFIO COMEÇA AQUI.", "Em breve", "Avisem-me no lançamento"],
  ["/es", "TU PRÓXIMO RETO EMPIEZA AQUÍ.", "Próximamente", "Avísame del lanzamiento"],
  ["/en", "YOUR NEXT CHALLENGE STARTS HERE.", "Coming soon", "Notify me at launch"],
])("keeps the launch link in the compact app summary only at %s", (path, title, status, action) => {
  locale.pathname = path;
  const html = renderToStaticMarkup(<><Features showLaunchCta={false} /><AppSummary /></>);
  const page = new DOMParser().parseFromString(html, "text/html");
  expect(page.querySelectorAll("#funcionalidades article")).toHaveLength(6);
  expect(page.querySelector("#funcionalidades article img")?.getAttribute("src")).toContain("training-");
  expect(page.querySelector("#funcionalidades [role=status]")?.textContent).toContain("1/6");
  expect(page.querySelector("#funcionalidades a")).toBeNull();
  const summary = page.querySelector("#app")!;
  expect(summary.querySelector("h2")?.textContent).toBe(title);
  expect(summary.querySelector("img")).toBeNull();
  expect(summary.textContent).toContain("App Store");
  expect(summary.textContent).toContain("Google Play");
  expect(summary.textContent?.split(status)).toHaveLength(3);
  expect(summary.querySelector('a[href="#aviso-lancamento"]')?.textContent).toBe(action);
});

it.each([
  ["pt", "Já te aconteceu?", "sem comissões", "Avisem-me no lançamento"],
  ["es", "¿Te ha pasado?", "sin comisiones", "Avísame del lanzamiento"],
  ["en", "Sound familiar?", "no commission", "Notify me at launch"],
])("renders six different problems and app screenshots in %s", (lang, heading, terms, action) => {
  locale.pathname = lang === "pt" ? "/app" : `/${lang}/app`;
  const page = new DOMParser().parseFromString(renderToStaticMarkup(<Features />), "text/html");
  expect(page.querySelector("h2")?.textContent).toBe(heading);
  const items = page.querySelectorAll("article");
  expect(items).toHaveLength(6);
  const topics = ["partners", "training", "tickets", "races", "communities", "coaches"];
  items.forEach((item, index) => {
    expect(item.querySelector("h3")?.textContent).toMatch(/\?$/);
    expect(item.querySelector("img")?.getAttribute("src")).toContain(
      `${topics[index]}-${lang}.png`,
    );
    expect(item.querySelector("img")?.alt).toBeTruthy();
    expect(item.parentElement?.getAttribute("aria-hidden")).toBe(String(index !== 0));
  });
  expect(items[2]?.textContent).toContain(terms);
  expect(page.querySelector('a[href="#aviso-lancamento"]')?.textContent).toBe(action);
});
