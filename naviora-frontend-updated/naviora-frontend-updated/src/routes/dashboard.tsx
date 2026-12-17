import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Plane, Wallet, TrendingUp, UserCheck, ArrowUpRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api";
import { useUser } from "@/lib/auth";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — Naviora" },
      { name: "description", content: "Your saved trips, expenses and guide bookings." },
      { property: "og:title", content: "Dashboard — Naviora" },
      { property: "og:description", content: "Your saved trips, expenses and guide bookings." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Dashboard,
});

type Itinerary = {
  id: string;
  destination: string;
  days: number;
  budget: string | null;
  itinerary: string;
  createdAt: string;
};
type Expense = { id: string; amount: number; currency: string };
type GuideBooking = { id: string };

function Dashboard() {
  const { user, loading: userLoading } = useUser();
  const [trips, setTrips] = useState<Itinerary[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [bookings, setBookings] = useState<GuideBooking[]>([]);
  const [selected, setSelected] = useState<Itinerary | null>(null);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    let active = true;
    void Promise.all([
      apiRequest<Itinerary[]>("/api/itineraries"),
      apiRequest<Expense[]>("/api/expenses"),
      apiRequest<GuideBooking[]>("/api/guides/bookings"),
    ])
      .then(([savedTrips, savedExpenses, savedBookings]) => {
        if (!active) return;
        setTrips(savedTrips);
        setExpenses(savedExpenses);
        setBookings(savedBookings);
      })
      .catch((error) =>
        toast.error(error instanceof Error ? error.message : "Unable to load your dashboard"),
      )
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user]);

  if (userLoading || loading)
    return <div className="p-10 text-center text-muted-foreground">Loading your dashboard…</div>;
  if (!user)
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <Plane className="mx-auto h-10 w-10 text-primary" />
        <h1 className="mt-3 font-display text-2xl font-bold">Sign in to see your trips</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Your saved plans and expenses will appear here.
        </p>
        <Link to="/login">
          <Button className="mt-5 rounded-full">Log in</Button>
        </Link>
      </div>
    );

  const removeTrip = async (id: string) => {
    if (!window.confirm("Delete this saved trip?")) return;
    try {
      await apiRequest(`/api/itineraries/${id}`, { method: "DELETE" });
      setTrips((x) => x.filter((t) => t.id !== id));
      toast.success("Trip deleted");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Unable to delete trip");
    }
  };
  const saveTrip = async () => {
    if (!selected) return;
    try {
      const updated = await apiRequest<Itinerary>(`/api/itineraries/${selected.id}`, {
        method: "PUT",
        body: { itinerary: text },
      });
      setTrips((x) => x.map((t) => (t.id === updated.id ? updated : t)));
      setSelected(updated);
      toast.success("Trip updated");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Unable to save trip");
    }
  };
  const totalInr = expenses
    .filter((item) => item.currency === "INR")
    .reduce((sum, item) => sum + Number(item.amount), 0);
  const days = trips.reduce((sum, trip) => sum + trip.days, 0);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-muted-foreground">Welcome back,</p>
          <h1 className="font-display text-4xl font-extrabold">{user.fullName}</h1>
        </div>
        <Link to="/planner">
          <Button className="rounded-full bg-[image:var(--gradient-brand)]">
            <Sparkles className="mr-2 h-4 w-4" /> Plan a trip
          </Button>
        </Link>
      </header>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <Stat
          title="Saved trips"
          value={trips.length.toString()}
          icon={<Plane className="h-5 w-5" />}
        />
        <Stat
          title="Travel days"
          value={days.toString()}
          icon={<TrendingUp className="h-5 w-5" />}
        />
        <Stat
          title="Spent in INR"
          value={`₹${totalInr.toLocaleString()}`}
          icon={<Wallet className="h-5 w-5" />}
        />
        <Stat
          title="Guide bookings"
          value={bookings.length.toString()}
          icon={<UserCheck className="h-5 w-5" />}
        />
      </div>
      <section className="mt-10 rounded-3xl border bg-card p-6 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-xl font-bold">Your saved trips</h2>
          <Link to="/expenses" className="text-sm font-semibold text-primary">
            View expenses <ArrowUpRight className="ml-1 inline h-4 w-4" />
          </Link>
        </div>
        {trips.length === 0 ? (
          <div className="py-12 text-center">
            <p className="font-semibold">No saved trips yet</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Create an itinerary and it will appear here.
            </p>
            <Link to="/planner">
              <Button variant="outline" className="mt-4 rounded-full">
                Open trip planner
              </Button>
            </Link>
          </div>
        ) : (
          <div className="mt-4 divide-y">
            {trips.map((trip) => (
              <article
                key={trip.id}
                className="flex flex-wrap items-center justify-between gap-3 py-4"
              >
                <div>
                  <p className="font-semibold">{trip.destination}</p>
                  <p className="text-xs text-muted-foreground">
                    {trip.days} days · saved {new Date(trip.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold">{trip.budget || "Flexible budget"}</p>
                  <div className="mt-2 flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setSelected(trip);
                        setText(trip.itinerary);
                      }}
                    >
                      View / edit
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => void removeTrip(trip.id)}>
                      Delete
                    </Button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Saved itinerary"
          className="fixed inset-0 z-50 grid place-items-center bg-foreground/40 p-4"
        >
          <div className="max-h-[90dvh] w-full max-w-3xl overflow-y-auto rounded-lg bg-card p-6">
            <h2 className="text-2xl font-bold">{selected.destination}</h2>
            <textarea
              aria-label="Itinerary text"
              maxLength={20000}
              className="my-4 h-96 w-full rounded-lg border bg-background p-4 text-sm"
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
            <div className="flex flex-wrap gap-2">
              <Button onClick={() => void saveTrip()}>Save changes</Button>
              <Button
                variant="outline"
                onClick={() => {
                  const blob = new Blob([text], { type: "text/plain" });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement("a");
                  a.href = url;
                  a.download = `naviora-${selected.destination}.txt`;
                  a.click();
                  URL.revokeObjectURL(url);
                }}
              >
                Download text
              </Button>
              <Button variant="outline" onClick={() => setSelected(null)}>
                Close
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Stat({ title, value, icon }: { title: string; value: string; icon: React.ReactNode }) {
  return (
    <div className="rounded-3xl border bg-card p-6 shadow-card">
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          {title}
        </p>
        <div className="grid h-9 w-9 place-items-center rounded-xl bg-primary/10 text-primary">
          {icon}
        </div>
      </div>
      <p className="mt-4 font-display text-3xl font-extrabold">{value}</p>
    </div>
  );
}
