import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { FloatingContact } from "@/components/site/FloatingContact";
import { localizedPath } from "@/i18n/language";

const settings = vi.hoisted(() => ({ language: "pt" as "pt" | "es" | "en" }));
vi.mock("@/i18n", async (importOriginal) => {
  const original = await importOriginal<typeof import("@/i18n")>();
  return {
    useLanguage: () => settings.language,
    translateText: original.translateText,
    T: ({ children }: { children: string }) => original.translateText(children, settings.language),
    Link: ({
      to,
      hash,
      children,
      ...props
    }: {
      to: string;
      hash: string;
      children: React.ReactNode;
    }) => (
      <a href={`${localizedPath(to, settings.language)}#${hash}`} {...props}>
        {children}
      </a>
    ),
  };
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  settings.language = "pt";
});

it.each([
  ["pt", "Fala connosco", "Enviar mensagem", "Fechar contacto", "/contactos"],
  ["es", "Habla con nosotros", "Enviar mensaje", "Cerrar contacto", "/es/contactos"],
  ["en", "Talk to us", "Send a message", "Close contact panel", "/en/contactos"],
] as const)(
  "opens the contact form shortcut in %s and supports closing by keyboard",
  async (language, label, message, close, route) => {
    settings.language = language;
    render(<FloatingContact />);
    const trigger = await screen.findByRole("button", { name: label });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    fireEvent.click(trigger);
    expect(await screen.findByRole("dialog")).toBeVisible();
    expect(screen.getByRole("link", { name: message })).toHaveAttribute(
      "href",
      `${route}#formulario-contacto`,
    );
    fireEvent.keyDown(screen.getByRole("button", { name: close }), { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    await waitFor(() => expect(trigger).toHaveFocus());
    fireEvent.click(trigger);
    fireEvent.click(screen.getByRole("button", { name: close }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  },
);

it("clears the signup form and footer, then reappears when both leave view", async () => {
  let notify!: (entries: Array<{ target: Element; isIntersecting: boolean }>) => void;
  const observe = vi.fn(),
    disconnect = vi.fn();
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(callback: typeof notify) {
        notify = callback;
      }
      observe = observe;
      disconnect = disconnect;
    },
  );
  render(
    <>
      <main>
        <form aria-label="Inscrição" />
      </main>
      <footer>Legal</footer>
      <FloatingContact />
    </>,
  );
  const form = screen.getByRole("form"),
    footer = screen.getByRole("contentinfo");
  expect(observe).toHaveBeenCalledWith(form);
  expect(observe).toHaveBeenCalledWith(footer);
  act(() =>
    notify([
      { target: form, isIntersecting: false },
      { target: footer, isIntersecting: false },
    ]),
  );
  fireEvent.click(await screen.findByRole("button", { name: "Fala connosco" }));
  act(() => notify([{ target: form, isIntersecting: true }]));
  expect(screen.queryByRole("button", { name: "Fala connosco" })).not.toBeInTheDocument();
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  act(() =>
    notify([
      { target: footer, isIntersecting: true },
      { target: form, isIntersecting: false },
    ]),
  );
  expect(screen.queryByRole("button", { name: "Fala connosco" })).not.toBeInTheDocument();
  act(() => notify([{ target: footer, isIntersecting: false }]));
  expect(await screen.findByRole("button", { name: "Fala connosco" })).toHaveAttribute(
    "aria-expanded",
    "false",
  );
  cleanup();
  expect(disconnect).toHaveBeenCalledOnce();
});
