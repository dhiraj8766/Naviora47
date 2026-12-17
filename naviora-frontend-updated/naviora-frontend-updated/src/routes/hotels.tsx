import { createFileRoute } from "@tanstack/react-router";
import { Catalog } from "@/components/naviora/Catalog";
export const Route = createFileRoute("/hotels")({
  head: () => ({
    meta: [
      { title: "Hotels — Naviora" },
      { name: "description", content: "Browse hotels added by Naviora." },
      { property: "og:title", content: "Hotels — Naviora" },
      { property: "og:description", content: "Browse hotels added by Naviora." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <Catalog kind="hotels" />,
});
