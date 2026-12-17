import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Sparkles, MapPin, Calendar, Wallet, Users, Download, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { tripDatesValid } from "@/lib/travel-validation";
import { apiRequest } from "@/lib/api";

export const Route = createFileRoute("/planner")({
  head: () => ({
    meta: [
      { title: "AI Trip Planner — Naviora" },
      {
        name: "description",
        content: "Generate a personalized day-by-day travel itinerary with AI in under 30 seconds.",
      },
      { property: "og:title", content: "AI Trip Planner — Naviora" },
      {
        property: "og:description",
        content: "Generate a personalized day-by-day travel itinerary with AI in under 30 seconds.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Planner,
});

const interests = [
  "Adventure",
  "Nature",
  "Food",
  "Shopping",
  "History",
  "Nightlife",
  "Luxury",
  "Culture",
  "Beaches",
  "Photography",
  "Spirituality",
  "Wildlife",
];

function Planner() {
  const [picked, setPicked] = useState<string[]>(["Adventure", "Food"]);
  const [destination, setDestination] = useState("");
  const [days, setDays] = useState("5");
  const [budget, setBudget] = useState("");
  const [travelers, setTravelers] = useState("2");
  const [loading, setLoading] = useState(false);
  const [preferences, setPreferences] = useState({
    start: "",
    departure: "",
    returnDate: "",
    children: "0",
    transport: "Any",
    style: "Balanced",
    accommodation: "Any",
    food: "",
    requirements: "",
  });
  const [result, setResult] = useState<string | null>(null);

  const toggle = (i: string) =>
    setPicked((p) => (p.includes(i) ? p.filter((x) => x !== i) : [...p, i]));

  const onGenerate = async () => {
    if (!tripDatesValid(preferences.departure, preferences.returnDate)) {
      toast.error("Return date must be after departure");
      return;
    }
    if (!destination) {
      toast.error("Enter a destination");
      return;
    }
    setLoading(true);
    setResult(null);
    try {
      const saved = await apiRequest<{ itinerary: string }>("/api/itineraries", {
        method: "POST",
        body: {
          destination,
          days: Number.parseInt(days, 10) || 5,
          budget,
          travelers: Number.parseInt(travelers, 10) || 2,
          interests: picked,
          preferences: JSON.stringify(preferences),
        },
      });
      setResult(saved.itinerary);
      toast.success("Plan saved. Check the result for AI or fallback status.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to generate");
    } finally {
      setLoading(false);
    }
  };

  const download = () => {
    if (!result) return;
    const blob = new Blob([`# ${destination} - ${days} day trip\n\n${result}`], {
      type: "text/markdown",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `naviora-${destination.replace(/\s+/g, "-")}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <header className="mb-10 max-w-2xl">
        <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-xs font-semibold text-primary">
          <Sparkles className="h-3.5 w-3.5" /> AI Powered
        </span>
        <h1 className="mt-4 font-display text-4xl font-extrabold sm:text-5xl">AI Trip Planner</h1>
        <p className="mt-3 text-muted-foreground">
          Tell Naviora your dream trip — get a full day-by-day itinerary in seconds.
        </p>
      </header>

      <div className="grid gap-8 lg:grid-cols-[420px_1fr]">
        <aside className="rounded-3xl border bg-card p-6 shadow-card">
          <div className="space-y-4">
            <Field
              icon={<MapPin className="h-4 w-4" />}
              label="Destination"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              placeholder="Bali, Indonesia"
            />
            <div className="grid grid-cols-2 gap-3">
              <Field
                icon={<Calendar className="h-4 w-4" />}
                label="Days"
                type="number"
                value={days}
                onChange={(e) => setDays(e.target.value)}
              />
              <Field
                icon={<Users className="h-4 w-4" />}
                label="Travelers"
                type="number"
                value={travelers}
                onChange={(e) => setTravelers(e.target.value)}
              />
            </div>
            <Field
              icon={<Wallet className="h-4 w-4" />}
              label="Budget"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              placeholder="₹ 30,000"
            />
            <details className="border-t pt-4">
              <summary className="cursor-pointer text-sm font-semibold">
                More trip preferences
              </summary>
              <div className="mt-4 space-y-3">
                <Field
                  icon={<MapPin className="h-4 w-4" />}
                  label="Starting location"
                  value={preferences.start}
                  onChange={(e) => setPreferences((x) => ({ ...x, start: e.target.value }))}
                />
                <div className="grid grid-cols-2 gap-3">
                  <Field
                    icon={<Calendar className="h-4 w-4" />}
                    label="Departure"
                    type="date"
                    value={preferences.departure}
                    onChange={(e) => setPreferences((x) => ({ ...x, departure: e.target.value }))}
                  />
                  <Field
                    icon={<Calendar className="h-4 w-4" />}
                    label="Return"
                    type="date"
                    value={preferences.returnDate}
                    onChange={(e) => setPreferences((x) => ({ ...x, returnDate: e.target.value }))}
                  />
                </div>
                <Field
                  icon={<Users className="h-4 w-4" />}
                  label="Children (included in travelers)"
                  type="number"
                  min="0"
                  max={travelers}
                  value={preferences.children}
                  onChange={(e) => setPreferences((x) => ({ ...x, children: e.target.value }))}
                />
                {[
                  {
                    key: "transport",
                    label: "Transport",
                    options: [
                      "Any",
                      "Walking",
                      "Public transport",
                      "Train",
                      "Taxi",
                      "Rental car",
                      "Flight",
                    ],
                  },
                  {
                    key: "style",
                    label: "Travel style",
                    options: ["Balanced", "Budget", "Adventure", "Luxury", "Relaxed"],
                  },
                  {
                    key: "accommodation",
                    label: "Accommodation",
                    options: ["Any", "Hotel", "Hostel", "Resort", "Homestay"],
                  },
                ].map(({ key, label, options }) => (
                  <label
                    key={key}
                    className="block text-xs font-semibold uppercase text-muted-foreground"
                  >
                    {label}
                    <select
                      className="mt-2 h-10 w-full rounded-lg border bg-background px-3 text-foreground"
                      value={preferences[key as "transport" | "style" | "accommodation"]}
                      onChange={(e) => setPreferences((x) => ({ ...x, [key]: e.target.value }))}
                    >
                      {options.map((o) => (
                        <option key={o}>{o}</option>
                      ))}
                    </select>
                  </label>
                ))}
                <Field
                  icon={<Wallet className="h-4 w-4" />}
                  label="Food preferences"
                  value={preferences.food}
                  onChange={(e) => setPreferences((x) => ({ ...x, food: e.target.value }))}
                />
                <Field
                  icon={<Users className="h-4 w-4" />}
                  label="Special requirements"
                  value={preferences.requirements}
                  onChange={(e) => setPreferences((x) => ({ ...x, requirements: e.target.value }))}
                />
              </div>
            </details>
            <div>
              <Label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Interests
              </Label>
              <div className="flex flex-wrap gap-2">
                {interests.map((i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => toggle(i)}
                    className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${picked.includes(i) ? "border-primary bg-primary text-primary-foreground" : "border-border hover:border-primary/40"}`}
                  >
                    {i}
                  </button>
                ))}
              </div>
            </div>
            <Button
              onClick={onGenerate}
              disabled={loading}
              className="mt-2 h-12 w-full rounded-full bg-[image:var(--gradient-brand)] shadow-glow hover:opacity-95"
            >
              <Sparkles className="mr-2 h-4 w-4" /> {loading ? "Generating…" : "Generate AI Plan"}
            </Button>
          </div>
        </aside>

        <div className="space-y-4">
          {!result && !loading && (
            <div className="grid min-h-[400px] place-items-center rounded-3xl border-2 border-dashed p-10 text-center">
              <div>
                <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-primary/10 text-primary">
                  <Sparkles className="h-7 w-7" />
                </div>
                <p className="mt-4 font-semibold">Your itinerary will appear here</p>
                <p className="mt-1 max-w-xs text-sm text-muted-foreground">
                  Fill in the details and hit generate — we'll craft a plan tailored to you.
                </p>
              </div>
            </div>
          )}
          {loading && (
            <div className="grid min-h-[400px] place-items-center rounded-3xl border bg-card p-10 text-center">
              <div>
                <div className="mx-auto h-10 w-10 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                <p className="mt-4 font-semibold">Crafting your perfect trip…</p>
              </div>
            </div>
          )}
          {result && (
            <>
              <article className="prose prose-sm max-w-none rounded-3xl border bg-card p-6 shadow-card dark:prose-invert">
                {result.split("\n").map((line, i) => {
                  if (line.startsWith("## "))
                    return (
                      <h2
                        key={i}
                        className="mt-6 font-display text-xl font-bold text-primary first:mt-0"
                      >
                        {line.slice(3)}
                      </h2>
                    );
                  if (line.startsWith("**") && line.includes(":**")) {
                    const [k, ...rest] = line.split(":**");
                    return (
                      <p key={i} className="my-1.5 text-sm">
                        <strong className="text-foreground">{(k ?? "").replace(/\*/g, "")}:</strong>
                        {rest.join(":**")}
                      </p>
                    );
                  }
                  if (!line.trim()) return null;
                  return (
                    <p key={i} className="my-1.5 text-sm">
                      {line}
                    </p>
                  );
                })}
              </article>
              <div className="flex flex-wrap gap-3">
                <Button
                  onClick={download}
                  className="rounded-full bg-[image:var(--gradient-brand)]"
                >
                  <Save className="mr-2 h-4 w-4" />
                  Save as Markdown
                </Button>
                <Button onClick={download} variant="outline" className="rounded-full">
                  <Download className="mr-2 h-4 w-4" />
                  Download
                </Button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function Field({
  icon,
  label,
  ...rest
}: { icon: React.ReactNode; label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <Label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        {label}
      </Label>
      <div className="flex items-center gap-2 rounded-xl border bg-background px-3 py-2 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20">
        <span className="text-primary">{icon}</span>
        <Input {...rest} className="h-8 border-0 p-0 shadow-none focus-visible:ring-0" />
      </div>
    </div>
  );
}
