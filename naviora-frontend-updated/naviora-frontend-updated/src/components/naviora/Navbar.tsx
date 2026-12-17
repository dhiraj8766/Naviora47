import { Link, useRouterState, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Menu, X, Compass, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { apiRequest } from "@/lib/api";
import { notifyAuthChange, useUser } from "@/lib/auth";
import { toast } from "sonner";

const links = [
  { to: "/", label: "Home" },
  { to: "/destinations", label: "Destinations" },
  { to: "/planner", label: "AI Planner" },
  { to: "/assistant", label: "Assistant" },
  { to: "/map", label: "Maps" },
  { to: "/hotels", label: "Hotels" },
  { to: "/restaurants", label: "Restaurants" },
  { to: "/expenses", label: "Expenses" },
  { to: "/guides", label: "Guides" },
  { to: "/community", label: "Community" },
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { user } = useUser();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const signOut = async () => {
    try {
      await apiRequest<void>("/api/auth/logout", { method: "POST" });
      notifyAuthChange();
      setOpen(false);
      navigate({ to: "/" });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to sign out");
    }
  };

  return (
    <header
      className={cn(
        "sticky top-0 z-50 w-full transition-shadow duration-300",
        scrolled || open || pathname !== "/"
          ? "glass-strong shadow-card text-foreground"
          : "bg-transparent text-hero-foreground",
      )}
    >
      <div className="mx-auto grid h-16 max-w-7xl grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 sm:flex sm:justify-between sm:gap-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex min-w-0 shrink-0 items-center gap-2">
          <div className="grid h-9 w-9 place-items-center rounded-xl bg-[image:var(--gradient-brand)] text-primary-foreground shadow-glow">
            <Compass className="h-5 w-5" />
          </div>
          <span className="font-display text-xl font-extrabold tracking-tight">Naviora</span>
        </Link>

        <nav className="hidden min-w-0 flex-1 items-center justify-center gap-0 xl:flex">
          {links.map((l) => {
            const active = pathname === l.to;
            return (
              <Link
                key={l.to}
                to={l.to}
                className={cn(
                  "whitespace-nowrap rounded-full px-2.5 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-primary/10 text-primary"
                    : pathname === "/" && !scrolled && !open
                      ? "text-hero-foreground/90 hover:bg-hero-foreground/10"
                      : "text-foreground/70 hover:bg-muted hover:text-foreground",
                )}
              >
                {l.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          {user ? (
            <>
              {user.role === "ADMIN" && (
                <Link to="/admin">
                  <Button variant="ghost" size="sm">
                    Admin
                  </Button>
                </Link>
              )}
              <Link to="/dashboard" className="hidden xl:block">
                <Button variant="ghost" size="sm" className="rounded-full">
                  Dashboard
                </Button>
              </Link>
              <Button
                type="button"
                onClick={signOut}
                aria-label="Sign out"
                title="Sign out"
                variant="ghost"
                size="sm"
                className="hidden h-9 w-9 rounded-full p-0 text-foreground/70 xl:inline-flex"
              >
                <LogOut className="h-4 w-4" />
              </Button>
            </>
          ) : (
            <>
              <Link to="/login" className="hidden xl:block">
                <Button variant="ghost" size="sm" className="rounded-full">
                  Log in
                </Button>
              </Link>
              <Link to="/register" className="hidden xl:block">
                <Button
                  size="sm"
                  className="rounded-full bg-[image:var(--gradient-brand)] px-5 shadow-glow hover:opacity-95"
                >
                  Sign up
                </Button>
              </Link>
            </>
          )}
          <Button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-navigation"
            title={open ? "Close menu" : "Open menu"}
            variant="ghost"
            size="sm"
            className="h-9 w-9 rounded-full p-0 xl:hidden"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      {open && (
        <div
          id="mobile-navigation"
          className="border-t bg-background/95 shadow-card backdrop-blur-xl xl:hidden"
        >
          <nav className="mx-auto flex max-h-[70dvh] max-w-7xl flex-col gap-1 overflow-y-auto overscroll-contain px-4 py-3 sm:px-6 lg:px-8">
            {links.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                className={cn(
                  "min-h-11 rounded-lg px-4 py-3 text-sm font-medium",
                  pathname === l.to ? "bg-primary/10 text-primary" : "hover:bg-muted",
                )}
              >
                {l.label}
              </Link>
            ))}
            <div className="mt-2 flex flex-col gap-2 border-t pt-3 sm:flex-row">
              {user ? (
                <>
                  <Link to="/dashboard" className="flex-1">
                    <Button variant="outline" className="w-full">
                      Dashboard
                    </Button>
                  </Link>
                  <Button type="button" variant="outline" className="flex-1" onClick={signOut}>
                    <LogOut className="mr-2 h-4 w-4" /> Sign out
                  </Button>
                </>
              ) : (
                <>
                  <Link to="/login" className="flex-1">
                    <Button variant="outline" className="w-full">
                      Log in
                    </Button>
                  </Link>
                  <Link to="/register" className="flex-1">
                    <Button className="w-full bg-[image:var(--gradient-brand)]">Sign up</Button>
                  </Link>
                </>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
