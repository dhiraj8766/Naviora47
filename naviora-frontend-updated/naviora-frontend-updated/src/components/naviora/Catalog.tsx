import { useEffect, useState } from "react";
import { Hotel, UtensilsCrossed, Search, MapPin, ArrowUpRight } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { apiRequest } from "@/lib/api";

export type Listing = {
  id: string;
  name: string;
  location: string;
  category: string | null;
  description: string | null;
  imageUrl: string | null;
  bookingUrl: string | null;
  price: number;
};
export function Catalog({ kind }: { kind: "hotels" | "restaurants" }) {
  const [items, setItems] = useState<Listing[]>([]);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState("name");
  const [max, setMax] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Listing | null>(null);
  const Icon = kind === "hotels" ? Hotel : UtensilsCrossed;
  useEffect(() => {
    let active = true;
    void apiRequest<Listing[]>(`/api/${kind}`)
      .then((x) => {
        if (active) setItems(x);
      })
      .catch((e) => {
        if (active) setError(e instanceof Error ? e.message : "Unable to load listings");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [kind]);
  const shown = items
    .filter(
      (x) =>
        `${x.name} ${x.location} ${x.category ?? ""}`.toLowerCase().includes(query.toLowerCase()) &&
        (!category || x.category === category) &&
        (!max || x.price <= Number(max)),
    )
    .sort((a, b) => (sort === "price" ? a.price - b.price : a.name.localeCompare(b.name)));
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <header>
        <p className="text-sm font-bold uppercase tracking-widest text-primary">
          {kind === "hotels" ? "Stay a little longer" : "Taste the journey"}
        </p>
        <h1 className="mt-3 font-display text-4xl font-extrabold">
          {kind === "hotels" ? "Find your stay" : "Where to eat"}
        </h1>
        <p className="mt-3 text-muted-foreground">
          Browse places added by Naviora. Prices are estimates, not live availability.
        </p>
      </header>
      <div className="my-8 grid gap-3 sm:grid-cols-4">
        <div className="flex items-center gap-2 rounded-lg border px-3 sm:col-span-2">
          <Search className="h-4 w-4 text-muted-foreground" />
          <Input
            aria-label="Search places"
            placeholder="Search by name or location"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="border-0 shadow-none"
          />
        </div>
        <select
          aria-label="Category"
          className="rounded-lg border bg-background px-3"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="">All categories</option>
          {[...new Set(items.map((x) => x.category).filter((x): x is string => !!x))].map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
        <select
          aria-label="Sort places"
          className="rounded-lg border bg-background px-3"
          value={sort}
          onChange={(e) => setSort(e.target.value)}
        >
          <option value="name">Name</option>
          <option value="price">Price: low to high</option>
        </select>
        <Input
          type="number"
          min="0"
          aria-label="Maximum price"
          placeholder="Max price (INR)"
          value={max}
          onChange={(e) => setMax(e.target.value)}
        />
      </div>
      {error && (
        <p
          role="alert"
          className="mb-6 rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm"
        >
          {error}
        </p>
      )}
      {loading ? (
        <p>Loading places…</p>
      ) : shown.length === 0 ? (
        <div className="py-20 text-center">
          <Icon className="mx-auto h-10 w-10 text-primary" />
          <h2 className="mt-4 text-xl font-bold">
            {items.length ? "No matching places" : "No places added yet"}
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            {items.length
              ? "Try another search or filter."
              : "New places will appear here when added by an administrator."}
          </p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((x) => (
            <article key={x.id} className="overflow-hidden rounded-lg border bg-card">
              {x.imageUrl && (
                <img src={x.imageUrl} alt={x.name} className="aspect-[4/3] w-full object-cover" />
              )}
              <div className="p-5">
                <p className="flex items-center gap-1 text-xs text-muted-foreground">
                  <MapPin className="h-3 w-3" />
                  {x.location}
                </p>
                <h2 className="mt-2 text-xl font-bold">{x.name}</h2>
                <p className="mt-2 text-sm text-muted-foreground">{x.category}</p>
                <div className="mt-5 flex items-center justify-between gap-3">
                  <p className="font-bold">
                    INR {Number(x.price).toLocaleString()}
                    <span className="block text-xs font-normal text-muted-foreground">
                      Estimated {kind === "hotels" ? "per night" : "per person"}
                    </span>
                  </p>
                  <Button variant="outline" onClick={() => setSelected(x)}>
                    Details
                  </Button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Place details"
          className="fixed inset-0 z-50 grid place-items-center bg-foreground/40 p-4"
        >
          <div className="w-full max-w-lg rounded-lg bg-card p-6">
            <h2 className="text-2xl font-bold">{selected.name}</h2>
            <p className="mt-2 text-muted-foreground">{selected.location}</p>
            <p className="my-5 whitespace-pre-wrap text-sm">
              {selected.description || "No further details have been added."}
            </p>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setSelected(null)}>
                Close
              </Button>
              {selected.bookingUrl?.startsWith("https://") && (
                <Button asChild>
                  <a href={selected.bookingUrl} target="_blank" rel="noopener noreferrer">
                    Visit website <ArrowUpRight />
                  </a>
                </Button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
