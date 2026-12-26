import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { AppShowcase, HowItWorks, HowItWorksSummary } from "@/components/site/Sections";

const locale = vi.hoisted(() => ({ pathname: "/en" }));
vi.mock("@tanstack/react-router", () => ({
  useRouterState: ({ select }: { select: (state: { location: { pathname: string } }) => unknown }) => select({ location: { pathname: locale.pathname } }),
  Link: ({ to, children, ...props }: { to: string; children: React.ReactNode }) => <a href={to} {...props}>{children}</a>,
}));
afterEach(cleanup);

it.each([
  ["", "TRÊS PASSOS. UM OBJETIVO.", "Descobre como funciona", "Descobre treinos e provas na tua zona."],
  ["/es", "TRES PASOS. UN OBJETIVO.", "Descubre cómo funciona", "Descubre entrenamientos y competiciones en tu zona."],
  ["/en", "THREE STEPS. ONE GOAL.", "See how it works", "Discover training sessions and races in your area."],
])("keeps the home summary separate from the illustrated guide for %s", (prefix, title, action, detail) => {
  locale.pathname = prefix || "/";
  const view = render(<HowItWorksSummary />);
  expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent(title);
  expect(screen.getAllByRole("listitem")).toHaveLength(3);
  expect(screen.queryByRole("img")).not.toBeInTheDocument();
  expect(screen.getByRole("link", { name: action })).toHaveAttribute("href", prefix + "/como-funciona");

  locale.pathname = prefix + "/como-funciona";
  view.rerender(<HowItWorks headingLevel={1} />);
  expect(screen.getByText(detail)).toBeInTheDocument();
  expect(screen.getAllByRole("img")).toHaveLength(3);
  expect(screen.getByRole("heading", { level: 1 })).toBeInTheDocument();
});

it("switches all six screenshots with the route language and restores Portuguese originals", () => {
  const view = render(<><HowItWorks /><AppShowcase /></>);
  const sources = () => screen.getAllByRole("img").map(image => image.getAttribute("src"));
  for (const language of ["en", "es"]) {
    locale.pathname = `/${language}/app`;
    view.rerender(<><HowItWorks /><AppShowcase /></>);
    expect(sources()).toHaveLength(6);
    for (const source of sources()) expect(source).toContain(`-${language}.png`);
    expect(new Set(sources()).size).toBe(6);
  }
  locale.pathname = "/app";
  view.rerender(<><HowItWorks /><AppShowcase /></>);
  expect(sources().map(source => source?.split("/").at(-1))).toEqual([
    "app-explorar-foz.png", "app-ligate.png", "treino-lisboa-03.png",
    "app-ecra-1.jpg", "app-ecra-2.png", "app-ecra-3.png",
  ]);
});
