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

export function selectMemberHighlights(profiles: Pick<MemberProfile, "id" | "kind" | "name" | "image">[]) {
  const pictured = profiles.flatMap(({ id, kind, name, image }) =>
    image ? [{ id, kind, name, src: image.src }] : [],
  );
  // Keep the directory order, reserving a place for each kind when possible.
  const highlights = pictured.slice(0, 3);
  const otherKind = pictured.find((profile) => profile.kind !== pictured[0]?.kind);
  if (otherKind && !highlights.includes(otherKind)) highlights[2] = otherKind;
  return highlights.map(({ id, name, src }) => ({ id, name, src }));
}

export type MemberHighlights = ReturnType<typeof selectMemberHighlights>;
