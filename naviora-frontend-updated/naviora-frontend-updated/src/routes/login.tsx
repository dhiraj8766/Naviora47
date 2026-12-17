import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Compass, Mail, Lock } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api";
import { notifyAuthChange } from "@/lib/auth";
import heroImg from "@/assets/hero-mountains.jpg.asset.json";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Log in — Naviora" },
      {
        name: "description",
        content: "Sign in to Naviora to plan trips, save destinations and track your journeys.",
      },
      { property: "og:title", content: "Log in — Naviora" },
      {
        property: "og:description",
        content: "Sign in to Naviora to plan trips, save destinations and track your journeys.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:image", content: heroImg.url },
      { name: "twitter:image", content: heroImg.url },
    ],
  }),
  component: Login,
});

function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await apiRequest("/api/auth/login", { method: "POST", body: { email, password } });
      notifyAuthChange();
      toast.success("Welcome back!");
      navigate({ to: "/dashboard" });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to sign in");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-7xl gap-0 lg:grid-cols-2">
      <div className="relative hidden overflow-hidden rounded-3xl lg:m-6 lg:block">
        <img src={heroImg.url} alt="" className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-[image:var(--gradient-hero)] opacity-90" />
        <div className="absolute inset-0 flex flex-col justify-between p-10 text-hero-foreground">
          <div className="flex items-center gap-2">
            <div className="grid h-9 w-9 place-items-center rounded-xl bg-hero-foreground/20 backdrop-blur">
              <Compass className="h-5 w-5" />
            </div>
            <span className="font-display text-xl font-extrabold">Naviora</span>
          </div>
          <div>
            <h2 className="font-display text-4xl font-extrabold">Welcome back, explorer.</h2>
            <p className="mt-3 max-w-md text-hero-foreground/85">
              Your next journey is waiting. Sign in to pick up right where you left off.
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={onSubmit} className="flex items-center justify-center px-6 py-14">
        <div className="w-full max-w-md">
          <h1 className="font-display text-3xl font-extrabold">Log in</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Welcome back — let's plan something amazing.
          </p>

          <div className="mt-8 space-y-4">
            <FormField
              icon={<Mail className="h-4 w-4" />}
              label="Email"
              placeholder="you@naviora.com"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <FormField
              icon={<Lock className="h-4 w-4" />}
              label="Password"
              placeholder="••••••••"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <Button
              type="submit"
              disabled={loading}
              className="h-11 w-full rounded-full bg-[image:var(--gradient-brand)] shadow-glow hover:opacity-95"
            >
              {loading ? "Signing in…" : "Log in"}
            </Button>
          </div>

          <p className="mt-8 text-center text-sm text-muted-foreground">
            Don't have an account?{" "}
            <Link to="/register" className="font-semibold text-primary hover:underline">
              Create one
            </Link>
          </p>
        </div>
      </form>
    </div>
  );
}

function FormField({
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
