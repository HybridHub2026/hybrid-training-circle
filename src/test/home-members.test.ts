import { expect, it } from "vitest";
import { selectMemberHighlights } from "@/components/site/member-profiles";

it("shows only pictured members and makes room for both kinds", () => {
  const image = { src: "/avatar", alt: { pt: "Foto", es: "Foto", en: "Photo" } };
  const coach = { kind: "coach" as const, name: "Coach" };
  expect(selectMemberHighlights([{ ...coach, id: "0" }])).toEqual([]);
  const profiles = [
    { ...coach, id: "0" },
    ...["1", "2", "3"].map((id) => ({ ...coach, id, image })),
    { id: "4", name: "Club", kind: "community" as const, image },
  ];
  expect(selectMemberHighlights(profiles).map((profile) => profile.id)).toEqual(["1", "2", "4"]);
  expect(selectMemberHighlights(profiles.slice(0, 3))).toHaveLength(2);
});
