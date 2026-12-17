import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Star, MapPin, Calendar, Users, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api";
import { useUser } from "@/lib/auth";

export const Route = createFileRoute("/guides")({
  head: () => ({
    meta: [
      { title: "Book Local Guides — Naviora" },
      {
        name: "description",
        content: "Book verified local guides for authentic, safe, and unforgettable experiences.",
      },
      { property: "og:title", content: "Book Local Guides — Naviora" },
      {
        property: "og:description",
        content: "Book verified local guides for authentic, safe, and unforgettable experiences.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Guides,
});

type Guide = {
  id: string;
  name: string;
  location: string;
  rating: number;
  reviewCount: number;
  dailyRate: number;
  currency: string;
  photoUrl: string | null;
  experienceYears: number;
  languages: string[];
  tags: string[];
};

type Booking = {
  id: string;
  guideName: string;
  destination: string;
  tourDate: string;
  travelers: number;
  totalPrice: number;
  currency: string;
};

function Guides() {
  const { user } = useUser();
  const [guides, setGuides] = useState<Guide[]>([]);
  const [booking, setBooking] = useState<Guide | null>(null);
  const [date, setDate] = useState("");
  const [travelers, setTravelers] = useState("2");
  const [mine, setMine] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    void apiRequest<Guide[]>("/api/guides")
      .then((rows) => {
        if (active) setGuides(rows);
      })
      .catch((error) =>
        toast.error(error instanceof Error ? error.message : "Unable to load guides"),
      )
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const loadMine = async () => {
    if (!user) {
      setMine([]);
      return;
    }
    try {
      setMine(await apiRequest<Booking[]>("/api/guides/bookings"));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to load bookings");
    }
  };

  useEffect(() => {
    void loadMine();
  }, [user]);

  const confirm = async () => {
    if (!user) {
      toast.error("Sign in to book");
      return;
    }
    if (!booking || !date) {
      toast.error("Pick a date");
      return;
    }
    const count = Math.max(1, Number.parseInt(travelers, 10) || 1);
    try {
      await apiRequest<Booking>("/api/guides/book", {
        method: "POST",
        body: { guideId: booking.id, tourDate: date, travelers: count },
      });
      toast.success(`Booking request sent to ${booking.name}`);
      setBooking(null);
      setDate("");
      setTravelers("2");
      await loadMine();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to book guide");
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <header className="mb-8 max-w-2xl">
        <h1 className="font-display text-4xl font-extrabold">Book a local guide</h1>
        <p className="mt-2 text-muted-foreground">
          Browse guides added by Naviora. Requests are not confirmed bookings.
        </p>
      </header>

      {loading ? (
        <p className="py-10 text-center text-muted-foreground">Loading guides…</p>
      ) : guides.length === 0 ? (
        <p className="py-10 text-center text-muted-foreground">
          No guides are available right now.
        </p>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {guides.map((guide) => (
            <div
              key={guide.id}
              className="overflow-hidden rounded-3xl border bg-card shadow-card transition hover:-translate-y-1 hover:shadow-lg"
            >
              {guide.photoUrl ? (
                <img src={guide.photoUrl} alt={guide.name} className="h-48 w-full object-cover" />
              ) : (
                <div className="grid h-48 place-items-center bg-muted text-muted-foreground">
                  <Users className="h-9 w-9" />
                </div>
              )}
              <div className="p-5">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-display text-lg font-bold">{guide.name}</h3>
                  <div className="flex shrink-0 items-center gap-1 text-sm">
                    <Star className="h-3.5 w-3.5 fill-accent text-accent" /> {guide.rating}
                  </div>
                </div>
                <p className="mt-1 flex items-center gap-1 text-sm text-muted-foreground">
                  <MapPin className="h-3 w-3" /> {guide.location}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {guide.experienceYears} years · {guide.languages.join(", ")} · {guide.reviewCount}{" "}
                  reviews
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {guide.tags.map((tag) => (
                    <span key={tag} className="rounded-full bg-muted px-2 py-0.5 text-xs">
                      {tag}
                    </span>
                  ))}
                </div>
                <div className="mt-4 flex items-center justify-between gap-2">
                  <p className="text-sm">
                    <span className="font-display text-xl font-extrabold">
                      {guide.currency} {guide.dailyRate.toLocaleString()}
                    </span>
                    <span className="text-muted-foreground">/day</span>
                  </p>
                  <Button
                    size="sm"
                    onClick={() => setBooking(guide)}
                    className="rounded-full bg-[image:var(--gradient-brand)]"
                  >
                    Book
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {user && mine.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-4 font-display text-2xl font-bold">Your bookings</h2>
          <div className="space-y-3">
            {mine.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between rounded-2xl border bg-card p-4 shadow-card"
              >
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="h-5 w-5 text-accent" />
                  <div>
                    <p className="font-semibold">
                      {item.guideName} · {item.destination}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {item.tourDate} · {item.travelers} travelers
                    </p>
                  </div>
                </div>
                <p className="font-semibold">
                  {item.currency} {Number(item.totalPrice).toLocaleString()}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {booking && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4"
          onClick={() => setBooking(null)}
        >
          <div
            className="w-full max-w-md rounded-3xl bg-card p-6 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <h3 className="font-display text-xl font-bold">Book {booking.name}</h3>
            <p className="text-sm text-muted-foreground">{booking.location}</p>
            <div className="mt-5 space-y-4">
              <div>
                <Label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Tour date
                </Label>
                <div className="flex items-center gap-2 rounded-xl border bg-background px-3">
                  <Calendar className="h-4 w-4 text-primary" />
                  <Input
                    type="date"
                    min={new Date().toISOString().slice(0, 10)}
                    value={date}
                    onChange={(event) => setDate(event.target.value)}
                    className="border-0 shadow-none focus-visible:ring-0"
                  />
                </div>
              </div>
              <div>
                <Label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Travelers
                </Label>
                <div className="flex items-center gap-2 rounded-xl border bg-background px-3">
                  <Users className="h-4 w-4 text-primary" />
                  <Input
                    type="number"
                    min="1"
                    max="20"
                    value={travelers}
                    onChange={(event) => setTravelers(event.target.value)}
                    className="border-0 shadow-none focus-visible:ring-0"
                  />
                </div>
              </div>
              <div className="flex justify-between rounded-xl bg-muted p-3 text-sm">
                <span>Estimated total</span>
                <span className="font-bold">
                  {booking.currency}{" "}
                  {(booking.dailyRate * (Number.parseInt(travelers, 10) || 1)).toLocaleString()}
                </span>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  className="flex-1 rounded-full"
                  onClick={() => setBooking(null)}
                >
                  Cancel
                </Button>
                <Button
                  className="flex-1 rounded-full bg-[image:var(--gradient-brand)]"
                  onClick={() => void confirm()}
                >
                  Send request
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
