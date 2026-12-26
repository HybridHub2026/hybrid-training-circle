import type { Language } from "@/i18n/language";

export type MemberProfile = {
  id: string;
  kind: "coach" | "community";
  name: string;
  city: string;
  country: Record<Language, string>;
  description: Record<Language, string>;
  sports: Record<Language, string[]>;
  image?: { src: string; alt: Record<Language, string> };
  instagram?: `https://${string}`;
  website?: `https://${string}`;
};

type Candidate = Pick<MemberProfile, "id" | "kind" | "name" | "image">;

export function selectMemberHighlights(profiles: Candidate[], random = Math.random) {
  // Shuffle a copy in the route loader so rendering never reshuffles the cards.
  const pool = profiles.slice();
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [pool[i], pool[j]] = [pool[j]!, pool[i]!];
  }

  const coaches = pool.filter((profile) => profile.kind === "coach").length;
  let selected = pool.slice(0, 3);
  if (pool.length > 3 && coaches > 0 && coaches < pool.length) {
    // Reserve one spot per kind, then allocate the third proportionally.
    const expectedCoaches = (3 * coaches) / pool.length;
    const coachSlots = random() < expectedCoaches - 1 ? 2 : 1;
    const slots = { coach: coachSlots, community: 3 - coachSlots };
    selected = pool.filter(({ kind }) => {
      if (!slots[kind]) return false;
      slots[kind]--;
      return true;
    });
  }
  return selected.map(({ id, kind, name, image }) => ({ id, kind, name, src: image?.src }));
}

export type MemberHighlights = ReturnType<typeof selectMemberHighlights>;
