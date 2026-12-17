import { createFileRoute } from "@tanstack/react-router";
import { Catalog } from "@/components/naviora/Catalog";
export const Route = createFileRoute("/restaurants")({
  head: () => ({
    meta: [
      { title: "Restaurants — Naviora" },
      { name: "description", content: "Browse restaurants added by Naviora." },
      { property: "og:title", content: "Restaurants — Naviora" },
      { property: "og:description", content: "Browse restaurants added by Naviora." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <Catalog kind="restaurants" />,
});
