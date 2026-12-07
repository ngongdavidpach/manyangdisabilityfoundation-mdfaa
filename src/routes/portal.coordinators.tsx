import { createFileRoute } from "@tanstack/react-router";
import { CoordinatorPortalView } from "../ported/components/views/CoordinatorPortalView";

export const Route = createFileRoute("/portal/coordinators")({
  head: () => ({
    meta: [
      { title: "Coordinator Registration — Manyang Disability Foundation" },
      {
        name: "description",
        content:
          "Secure registration portal for local aid coordinators across East Africa to request mobility-aid support.",
      },
      { name: "robots", content: "index,follow" },
      { property: "og:description", content: "Register as an East Africa aid coordinator to request mobility-aid support." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      {
        property: "og:title",
        content: "Coordinator Registration — Manyang Disability Foundation",
      },
      {
        property: "og:url",
        content: "https://manyangdisabilityfoundation.org/portal/coordinators",
      },
    ],
    links: [{ rel: "canonical", href: "https://manyangdisabilityfoundation.org/portal/coordinators" }],
  }),
  component: CoordinatorPortalView,
});
