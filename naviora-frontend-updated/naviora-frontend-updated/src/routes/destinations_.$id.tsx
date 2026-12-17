import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { apiRequest } from "@/lib/api";
export const Route = createFileRoute("/destinations_/$id")({
  head: ({ params }) => ({
    meta: [
      { title: `Destination ${params.id} — Naviora` },
      {
        name: "description",
        content: "Destination information, estimated budget and best visiting season in Naviora.",
      },
      { property: "og:title", content: `Destination ${params.id} — Naviora` },
      {
        property: "og:description",
        content: "Destination information and estimated travel budget.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Destination,
});
type Place = {
  name: string;
  country: string;
  budgetFrom: number;
  currency: string;
  bestTime: string;
  tag: string;
  imageUrl: string | null;
};
function Destination() {
  const { id } = Route.useParams();
  const [place, setPlace] = useState<Place | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    void apiRequest<Place>(`/api/destinations/${id}`)
      .then((x) => {
        if (active) setPlace(x);
      })
      .catch((e) => {
        if (active) setError(e instanceof Error ? e.message : "Unable to load destination");
      });
    return () => {
      active = false;
    };
  }, [id]);
  return (
    <div className="mx-auto max-w-5xl px-4 py-12">
      <Link to="/destinations" className="text-sm text-primary">
        Back to destinations
      </Link>
      {error ? (
        <p className="my-8" role="alert">
          {error}
        </p>
      ) : !place ? (
        <p className="my-8">Loading destination…</p>
      ) : (
        <>
          <h1 className="mt-6 font-display text-4xl font-bold">{place.name}</h1>
          <p className="mt-3 text-muted-foreground">
            {place.country} · {place.tag}
          </p>
          {place.imageUrl && (
            <img
              src={place.imageUrl}
              alt={place.name}
              className="mt-8 aspect-[16/9] w-full rounded-lg object-cover"
            />
          )}
          <dl className="my-8 grid gap-5 sm:grid-cols-2">
            <div>
              <dt className="text-sm text-muted-foreground">Estimated budget from</dt>
              <dd className="mt-2 text-2xl font-bold">
                {place.currency} {Number(place.budgetFrom).toLocaleString()}
              </dd>
            </div>
            <div>
              <dt className="text-sm text-muted-foreground">Best time to visit</dt>
              <dd className="mt-2 text-xl font-bold">{place.bestTime}</dd>
            </div>
          </dl>
          <Button asChild>
            <Link to="/planner">Plan a trip</Link>
          </Button>
        </>
      )}
    </div>
  );
}
