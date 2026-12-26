import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";
import { Features } from "@/components/site/Sections";

const locale = vi.hoisted(() => ({ pathname: "/" }));
vi.mock("@tanstack/react-router", () => ({
  useRouterState: ({ select }: { select: (state: { location: typeof locale }) => unknown }) =>
    select({ location: locale }),
}));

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
