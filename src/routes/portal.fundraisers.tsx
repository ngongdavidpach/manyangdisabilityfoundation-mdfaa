import { createFileRoute } from "@tanstack/react-router";
import { FundraiserPortalView } from "../ported/components/views/FundraiserPortalView";

export const Route = createFileRoute("/portal/fundraisers")({
  head: () => ({
    meta: [
      { title: "Fundraiser Sign-up — Manyang Disability Foundation" },
      {
        name: "description",
        content:
          "Secure registration portal for Australian volunteer fundraisers to organise events supporting mobility-aid shipments.",
      },
      { name: "robots", content: "index,follow" },
      { property: "og:description", content: "Register as an Australian volunteer fundraiser supporting mobility-aid shipments." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      {
        property: "og:title",
        content: "Fundraiser Sign-up — Manyang Disability Foundation",
      },
      {
        property: "og:url",
        content: "https://manyangdisabilityfoundation.org/portal/fundraisers",
      },
    ],
    links: [{ rel: "canonical", href: "https://manyangdisabilityfoundation.org/portal/fundraisers" }],
  }),
  component: FundraiserPortalView,
});
