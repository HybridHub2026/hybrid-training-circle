import { createFileRoute } from "@tanstack/react-router";
import { GiveawayPage } from "@/components/site/Giveaway";
import { giveawayHead } from "@/i18n/giveaway-head";

export const Route = createFileRoute("/es/giveaway")({
  head: () => giveawayHead("es"),
  component: GiveawayPage,
});
