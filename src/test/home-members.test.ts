import { expect, it } from "vitest";
import { selectMemberHighlights } from "@/components/site/member-profiles";

function members(coaches: number, communities: number) {
  return Array.from({ length: coaches + communities }, (_, index) => ({
    id: String(index),
    name: `Member ${index}`,
    kind: index < coaches ? "coach" as const : "community" as const,
    image: { src: `/avatar-${index}`, alt: { pt: "Foto", es: "Foto", en: "Photo" } },
  }));
}

it("rotates both kinds and positions without changing the source directory", () => {
  const profiles = members(2, 6);
  const seen = new Set<string>();
  const first = new Set<string>();
  // Move each candidate to the start in turn using a deterministic shuffle.
  for (let i = 0; i < profiles.length; i++) {
    let step = profiles.length;
    const picks = selectMemberHighlights(profiles, () => {
      const size = step--;
      return size === i + 1 ? 0 : 0.999;
    });
    expect(picks).toHaveLength(3);
    expect(new Set(picks.map((p) => p.id)).size).toBe(3);
    expect(picks.filter((p) => p.kind === "coach")).toHaveLength(1);
    first.add(picks[0]!.id);
    picks.forEach((p) => {
      seen.add(p.id);
      expect(p.src).toBe(`/avatar-${p.id}`);
    });
  }
  expect([...seen].sort()).toEqual(profiles.map((p) => p.id));
  expect(first.size).toBe(8);
  expect(profiles).toEqual(members(2, 6));
});

it("allows either kind to get the third spot when the directory is balanced", () => {
  const profiles = members(3, 3);
  const count = (value: number) => selectMemberHighlights(profiles, () => value)
    .filter((p) => p.kind === "coach").length;
  expect(count(0.1)).toBe(2);
  expect(count(0.9)).toBe(1);
});

it("handles small directories, a single kind and members without a picture", () => {
  expect(selectMemberHighlights([])).toEqual([]);
  expect(selectMemberHighlights(members(1, 1))).toHaveLength(2);
  expect(selectMemberHighlights(members(0, 5))).toHaveLength(3);
  expect(selectMemberHighlights(members(5, 0))).toHaveLength(3);
  const entry = { id: "1", kind: "community" as const, name: "Club" };
  expect(selectMemberHighlights([entry])).toEqual([{ ...entry, src: undefined }]);
});
