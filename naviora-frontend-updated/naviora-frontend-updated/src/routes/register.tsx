import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { User, Mail, Lock } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api";
import { passwordsMatch } from "@/lib/travel-validation";
import { notifyAuthChange } from "@/lib/auth";

export const Route = createFileRoute("/register")({
  head: () => ({
    meta: [
      { title: "Create account — Naviora" },
      { name: "description", content: "Join Naviora to start planning smarter, AI-powered trips." },
      { property: "og:title", content: "Create account — Naviora" },
      {
        property: "og:description",
        content: "Join Naviora to start planning smarter, AI-powered trips.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Register,
});

function Register() {
  const navigate = useNavigate();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passwordsMatch(password, confirmPassword)) {
      toast.error("Passwords do not match");
      return;
    }
    setLoading(true);
    try {
      await apiRequest("/api/auth/register", {
        method: "POST",
        body: { fullName, email, password },
      });
      notifyAuthChange();
      toast.success("Account created!");
      navigate({ to: "/dashboard" });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to create account");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={onSubmit} className="mx-auto max-w-lg px-4 py-14 sm:px-6">
      <h1 className="font-display text-3xl font-extrabold">Create your account</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Start planning your dream trip in seconds.
      </p>

      <div className="mt-8 space-y-4">
        <Field
          icon={<User className="h-4 w-4" />}
          label="Full name"
          placeholder="Aria Kapoor"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          required
        />
        <Field
          icon={<Mail className="h-4 w-4" />}
          label="Email"
          type="email"
          placeholder="you@naviora.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <Field
          icon={<Lock className="h-4 w-4" />}
          label="Password"
          type="password"
          placeholder="At least 8 characters"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          minLength={8}
          required
        />

        <Field
          icon={<Lock className="h-4 w-4" />}
          label="Confirm password"
          type="password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          required
        />
        <Button
          type="submit"
          disabled={loading}
          className="h-11 w-full rounded-full bg-[image:var(--gradient-brand)] shadow-glow hover:opacity-95"
        >
          {loading ? "Creating…" : "Create account"}
        </Button>
      </div>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link to="/login" className="font-semibold text-primary hover:underline">
          Log in
        </Link>
      </p>
    </form>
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
