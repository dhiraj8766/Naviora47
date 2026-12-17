import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Star, ArrowRight, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api";

export const Route = createFileRoute("/destinations")({
  head: () => ({
    meta: [
      { title: "Destinations — Naviora" },
      {
        name: "description",
        content:
          "Explore trending destinations with real budgets, ratings and the best time to visit.",
      },
      { property: "og:title", content: "Destinations — Naviora" },
      {
        property: "og:description",
        content:
          "Explore trending destinations with real budgets, ratings and the best time to visit.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DestinationsPage,
});

type Destination = {
  id: string;
  name: string;
  country: string;
  rating: number;
  budgetFrom: number;
  currency: string;
  bestTime: string;
  tag: string;
  imageUrl: string | null;
};

function DestinationsPage() {
  const [query, setQuery] = useState("");
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(() => {
      setLoading(true);
      const search = query.trim() ? `?search=${encodeURIComponent(query.trim())}` : "";
      void apiRequest<Destination[]>(`/api/destinations${search}`)
        .then((rows) => {
          if (active) setDestinations(rows);
        })
        .catch((error) => {
          if (active)
            toast.error(error instanceof Error ? error.message : "Unable to load destinations");
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }, 200);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [query]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <header className="mb-10">
        <h1 className="font-display text-4xl font-extrabold sm:text-5xl">Popular destinations</h1>
        <p className="mt-3 max-w-xl text-muted-foreground">
          Browse places added by Naviora. Budgets are estimates; no live prices or availability.
        </p>
        <div className="mt-6 flex max-w-md items-center gap-2 rounded-full border bg-card px-4 py-2 shadow-soft">
          <Search className="h-4 w-4 text-muted-foreground" />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search destinations..."
            className="h-9 border-0 shadow-none focus-visible:ring-0"
          />
        </div>
      </header>
      {loading ? (
        <p className="py-10 text-center text-muted-foreground">Loading destinations…</p>
      ) : destinations.length === 0 ? (
        <p className="py-10 text-center text-muted-foreground">
          No destinations found. Places added by an administrator will appear here.
        </p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {destinations.map((destination) => (
            <article
              key={destination.id}
              className="group overflow-hidden rounded-3xl border bg-card shadow-card transition hover:-translate-y-1 hover:shadow-glow"
            >
              <div className="relative aspect-[4/3] overflow-hidden">
                {destination.imageUrl ? (
                  <img
                    src={destination.imageUrl}
                    alt={destination.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
                  />
                ) : (
                  <div className="h-full w-full bg-muted" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-primary">
                  {destination.tag}
                </span>
                <div className="absolute right-4 top-4 flex items-center gap-1 rounded-full bg-black/50 px-3 py-1 text-xs font-semibold text-white backdrop-blur">
                  <Star className="h-3 w-3 fill-accent text-accent" /> {destination.rating}
                </div>
                <h3 className="absolute bottom-4 left-4 font-display text-2xl font-bold text-white">
                  {destination.name}
                </h3>
              </div>
              <div className="flex items-center justify-between gap-3 p-5">
                <div>
                  <p className="text-xs text-muted-foreground">Est. from</p>
                  <p className="text-lg font-bold">
                    {destination.currency} {Number(destination.budgetFrom).toLocaleString()}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Best: {destination.bestTime}
                  </p>
                </div>
                <Button asChild size="sm">
                  <Link to="/destinations/$id" params={{ id: destination.id }}>
                    Explore <ArrowRight className="ml-1 h-3.5 w-3.5" />
                  </Link>
                </Button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
