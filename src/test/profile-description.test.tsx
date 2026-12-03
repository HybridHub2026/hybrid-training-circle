import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { ProfileDescription } from "@/components/site/ProfileDescription";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});
function layout(height: number) {
  const original = window.getComputedStyle.bind(window);
  vi.spyOn(window, "getComputedStyle").mockImplementation((element, pseudo) => {
    const style = original(element, pseudo);
    style.setProperty("line-height", "22.75px");
    return style;
  });
  return vi.spyOn(HTMLElement.prototype, "scrollHeight", "get").mockReturnValue(height);
}
it.each([
  ["pt", "Ver mais", "Ver menos"],
  ["es", "Ver más", "Ver menos"],
  ["en", "Read more", "Read less"],
] as const)(
  "expands and collapses the full description accessibly in %s",
  (language, more, less) => {
    layout(300);
    const text = "Uma descrição longa. ".repeat(30);
    render(<ProfileDescription text={text} name="Coach" language={language} />);
    const button = screen.getByRole("button", { name: `${more} — Coach` });
    expect(button).toHaveAttribute("aria-expanded", "false");
    const paragraph = document.getElementById(button.getAttribute("aria-controls")!)!;
    expect(paragraph.textContent).toBe(text);
    expect(paragraph).toHaveClass("line-clamp-4");
    fireEvent.click(button);
    expect(screen.getByRole("button", { name: `${less} — Coach` })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
    expect(paragraph).not.toHaveClass("line-clamp-4");
    fireEvent.click(button);
    expect(button).toHaveAttribute("aria-expanded", "false");
    expect(paragraph).toHaveClass("line-clamp-4");
  },
);
it("only offers expansion when text exceeds four lines and rechecks on resize", () => {
  const height = layout(40);
  render(<ProfileDescription text="Texto curto." name="Comunidade" language="pt" />);
  expect(screen.queryByRole("button")).not.toBeInTheDocument();
  height.mockReturnValue(160);
  fireEvent.resize(window);
  expect(screen.getByRole("button", { name: "Ver mais — Comunidade" })).toBeVisible();
  height.mockReturnValue(40);
  fireEvent.resize(window);
  expect(screen.queryByRole("button")).not.toBeInTheDocument();
});
it("keeps cards independent and starts a different language collapsed", () => {
  layout(200);
  const { rerender } = render(
    <>
      <ProfileDescription text="Primeiro texto" name="Um" language="pt" />
      <ProfileDescription text="Outro texto" name="Dois" language="pt" />
    </>,
  );
  fireEvent.click(screen.getByRole("button", { name: "Ver mais — Um" }));
  expect(screen.getByRole("button", { name: "Ver menos — Um" })).toHaveAttribute(
    "aria-expanded",
    "true",
  );
  expect(screen.getByRole("button", { name: "Ver mais — Dois" })).toHaveAttribute(
    "aria-expanded",
    "false",
  );
  rerender(
    <>
      <ProfileDescription text="English description" name="Um" language="en" />
      <ProfileDescription text="Outro texto" name="Dois" language="pt" />
    </>,
  );
  expect(screen.getByRole("button", { name: "Read more — Um" })).toHaveAttribute(
    "aria-expanded",
    "false",
  );
});
