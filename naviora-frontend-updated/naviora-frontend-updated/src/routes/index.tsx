import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Bot,
  Hotel,
  Map,
  MessageCircle,
  Sparkles,
  UtensilsCrossed,
  Wallet,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import hero from "@/assets/hero-mountains.jpg.asset.json";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Naviora — Plan Smarter Trips with AI" },
      {
        name: "description",
        content:
          "Create AI travel plans, save itineraries, track expenses and organize journeys in Naviora.",
      },
      { property: "og:title", content: "Naviora — Plan Smarter Trips with AI" },
      {
        property: "og:description",
        content: "Create AI travel plans, save itineraries, track expenses and organize journeys.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:image", content: hero.url },
      { name: "twitter:image", content: hero.url },
    ],
  }),
  component: Home,
});

const tools = [
  { Icon: Bot, title: "AI trip planner", text: "Build a saved day-by-day plan.", to: "/planner" },
  {
    Icon: MessageCircle,
    title: "Travel assistant",
    text: "Ask focused travel questions.",
    to: "/assistant",
  },
  { Icon: Wallet, title: "Expenses", text: "Track spending against plans.", to: "/expenses" },
  { Icon: Map, title: "Maps", text: "Search and view real locations.", to: "/map" },
  { Icon: Hotel, title: "Stays", text: "Explore stays added by Naviora.", to: "/hotels" },
  {
    Icon: UtensilsCrossed,
    title: "Restaurants",
    text: "Find dining options you add.",
    to: "/restaurants",
  },
] as const;

function Home() {
  return (
    <>
      <section className="relative -mt-16 min-h-[86vh] overflow-hidden">
        <img
          src={hero.url}
          alt="Sunrise over snow-covered mountains"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-hero-overlay" />
        <div className="relative mx-auto flex min-h-[86vh] max-w-7xl items-center px-4 pt-20 sm:px-6 lg:px-8">
          <div className="max-w-3xl text-hero-foreground">
            <p className="inline-flex items-center gap-2 rounded-full border border-hero-foreground/30 bg-hero-foreground/10 px-4 py-2 text-sm backdrop-blur">
              <Sparkles className="h-4 w-4" /> Your journey, organized
            </p>
            <h1 className="mt-6 font-display text-5xl font-extrabold leading-[1.02] sm:text-6xl lg:text-7xl">
              Naviora.
              <br />
              Your next journey.
            </h1>
            <p className="mt-6 max-w-xl text-lg text-hero-foreground/85">
              Create AI travel plans, keep them safely saved, and bring budgets, places and notes
              together.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/planner">
                <Button variant="hero" size="lg">
                  Start planning <ArrowRight />
                </Button>
              </Link>
              <Link to="/destinations">
                <Button variant="heroOutline" size="lg">
                  Explore destinations
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-primary">
            Travel workspace
          </p>
          <h2 className="mt-3 font-display text-4xl font-extrabold">Everything stays connected.</h2>
        </div>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {tools.map(({ Icon, title, text, to }) => (
            <Link
              key={title}
              to={to}
              className="group rounded-3xl border bg-card p-6 shadow-card transition hover:-translate-y-1 hover:border-primary/40"
            >
              <div className="grid h-12 w-12 place-items-center rounded-2xl bg-primary/10 text-primary">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="mt-5 font-display text-xl font-bold">{title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{text}</p>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
