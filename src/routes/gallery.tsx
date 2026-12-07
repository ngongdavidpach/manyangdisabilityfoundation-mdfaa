import { createFileRoute } from "@tanstack/react-router";
import { GalleryView } from "../ported/components/views/GalleryView";
import { getPageSeo, type PageSeo } from "../lib/pageSeo.functions";
import { buildRouteHead } from "../lib/routeHead";
import { listPublicGalleryPhotos } from "../lib/publicContent.functions";

export const Route = createFileRoute("/gallery")({
  loader: async () => {
    const [seo, photos] = await Promise.all([
      getPageSeo({ data: { pageKey: "gallery" } }).catch((): PageSeo => ({})),
      listPublicGalleryPhotos(),
    ]);
    return { seo, photos };
  },
  head: ({ loaderData }) =>
    buildRouteHead({
      path: "/gallery",
      defaultTitle: "Gallery — Manyang Disability Foundation",
      defaultDescription:
        "Photos from outreach missions, wheelchair distributions, and community events.",
      seo: loaderData?.seo,
    }),
  component: GalleryRoute,
});

function GalleryRoute() {
  const { photos } = Route.useLoaderData();
  return <GalleryView initialImages={photos.map(photo => ({
    id: photo.id,
    url: photo.url,
    title: photo.alt || "Field photo",
    description: photo.alt || "",
    location: "",
    category: (["mobility", "medical", "education", "livelihood"] as const).find(category => photo.tags?.includes(category)) ?? "mobility",
    date: photo.created_at ? new Date(photo.created_at).toLocaleDateString("en-AU", { month: "short", year: "numeric" }) : "",
  }))} />;
}
