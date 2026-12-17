import { Link } from "@tanstack/react-router";
import { Compass } from "lucide-react";
export function Footer() {
  return (
    <footer className="border-t bg-muted/30">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-6 px-4 py-8 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2 font-display text-xl font-bold">
          <Compass className="text-primary" />
          Naviora
        </Link>
        <nav className="flex flex-wrap gap-5 text-sm text-muted-foreground">
          <Link to="/planner">Plan a trip</Link>
          <Link to="/community">Community</Link>
          <Link to="/dashboard">My dashboard</Link>
        </nav>
        <p className="text-xs text-muted-foreground">© 2026 Naviora</p>
      </div>
    </footer>
  );
}
