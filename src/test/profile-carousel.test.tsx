import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { ProfileCarousel } from "@/components/site/ProfileCarousel";
import type { MemberProfile } from "@/components/site/member-profiles";

vi.mock("@/i18n", () => ({ useLanguage: () => "pt" }));
vi.mock("@/components/site/ProfileCard", () => ({
  ProfileCard: ({ profile }: { profile: MemberProfile }) => (
    <article>
      <a href="https://example.com">{profile.name}</a>
    </article>
  ),
}));
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});
function profiles(kind: MemberProfile["kind"], count: number): MemberProfile[] {
  return Array.from({ length: count }, (_, index) => ({
    id: `${kind}-${index}`,
    kind,
    name: `${kind} ${index + 1}`,
    city: "Porto",
    country: { pt: "Portugal", es: "Portugal", en: "Portugal" },
    description: { pt: "Texto", es: "Texto", en: "Text" },
    sports: { pt: [], es: [], en: [] },
  }));
}
function layout(list: HTMLElement, width: number, cardWidth: number, count: number) {
  Object.defineProperties(list, {
    clientWidth: { configurable: true, value: width },
    scrollWidth: { configurable: true, value: count * cardWidth + (count - 1) * 24 },
  });
  vi.spyOn(list, "getBoundingClientRect").mockImplementation(
    () => ({ left: 0, right: width, width }) as DOMRect,
  );
  Array.from(list.children).forEach((child, index) => {
    const left = index * (cardWidth + 24);
    Object.defineProperty(child, "offsetLeft", { configurable: true, value: left });
    vi.spyOn(child, "getBoundingClientRect").mockImplementation(
      () =>
        ({
          left: left - list.scrollLeft,
          right: left - list.scrollLeft + cardWidth,
          width: cardWidth,
        }) as DOMRect,
    );
  });
  const scroll = vi.fn(({ left }: { left: number }) => {
    list.scrollLeft = left;
    fireEvent.scroll(list);
  });
  Object.defineProperty(list, "scrollTo", { configurable: true, value: scroll });
  fireEvent.resize(window);
  return scroll;
}
it("keeps coach and community tracks independent and updates swipe, arrows and keyboard navigation", () => {
  render(
    <>
      <ProfileCarousel profiles={profiles("coach", 4)} kind="coach" />
      <ProfileCarousel profiles={profiles("community", 4)} kind="community" />
    </>,
  );
  const coaches = screen.getByRole("list", { name: "Coaches" }),
    communities = screen.getByRole("list", { name: "Comunidades" });
  const scroll = layout(coaches, 360, 310, 4);
  layout(communities, 360, 310, 4);
  expect(screen.getByRole("button", { name: "Perfis anteriores — Coaches" })).toBeDisabled();
  fireEvent.click(screen.getByRole("button", { name: "Perfis seguintes — Coaches" }));
  expect(scroll).toHaveBeenLastCalledWith({ left: 334, behavior: "smooth" });
  expect(screen.getAllByRole("status")[0]).toHaveTextContent("2 / 4");
  expect(screen.getAllByRole("status")[1]).toHaveTextContent("1 / 4");
  fireEvent.keyDown(coaches, { key: "End" });
  expect(screen.getAllByRole("status")[0]).toHaveTextContent("4 / 4");
  expect(screen.getByRole("button", { name: "Perfis seguintes — Coaches" })).toBeDisabled();
  fireEvent.click(screen.getByRole("button", { name: "Perfis anteriores — Coaches" }));
  expect(screen.getAllByRole("status")[0]).toHaveTextContent("3 / 4");
  coaches.scrollLeft = 334;
  fireEvent.scroll(coaches);
  expect(screen.getAllByRole("status")[0]).toHaveTextContent("2 / 4");
  fireEvent.keyDown(coaches, { key: "Home" });
  const calls = scroll.mock.calls.length;
  fireEvent.keyDown(within(coaches).getAllByRole("link")[0]!, { key: "ArrowRight" });
  expect(scroll).toHaveBeenCalledTimes(calls);
  expect(within(coaches).getAllByRole("link")).toHaveLength(4);
});
it("shows the visible range on desktop and disables arrows when all profiles fit", () => {
  const { unmount } = render(<ProfileCarousel profiles={profiles("coach", 5)} kind="coach" />);
  const list = screen.getByRole("list", { name: "Coaches" });
  layout(list, 1056, 336, 5);
  expect(screen.getByRole("status")).toHaveTextContent("1–3 / 5");
  fireEvent.click(screen.getByRole("button", { name: "Perfis seguintes — Coaches" }));
  expect(screen.getByRole("status")).toHaveTextContent("2–4 / 5");
  fireEvent.keyDown(list, { key: "End" });
  expect(screen.getByRole("status")).toHaveTextContent("3–5 / 5");
  expect(screen.getByRole("button", { name: "Perfis seguintes — Coaches" })).toBeDisabled();
  unmount();
  render(<ProfileCarousel profiles={profiles("community", 2)} kind="community" />);
  layout(screen.getByRole("list", { name: "Comunidades" }), 1056, 336, 2);
  expect(screen.getByRole("status")).toHaveTextContent("1–2 / 2");
  expect(
    screen.getAllByRole("button").every((button) => (button as HTMLButtonElement).disabled),
  ).toBe(true);
});
it("honours reduced motion and handles a single profile", () => {
  vi.spyOn(window, "matchMedia").mockReturnValue({ matches: true } as MediaQueryList);
  render(<ProfileCarousel profiles={profiles("coach", 1)} kind="coach" />);
  const list = screen.getByRole("list", { name: "Coaches" }),
    scroll = layout(list, 360, 310, 1);
  expect(screen.getByRole("status")).toHaveTextContent("1 / 1");
  fireEvent.keyDown(list, { key: "Home" });
  expect(scroll).toHaveBeenCalledWith({ left: 0, behavior: "instant" });
  expect(
    screen.getAllByRole("button").every((button) => (button as HTMLButtonElement).disabled),
  ).toBe(true);
});
