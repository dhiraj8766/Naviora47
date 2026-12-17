import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Shield, Users, Hotel, BarChart3, Plus, Trash2 } from "lucide-react";
import { apiRequest } from "@/lib/api";
import { useUser } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import type { Listing } from "@/components/naviora/Catalog";
export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Admin Dashboard — Naviora" },
      { name: "description", content: "Secure administration for Naviora." },
      { property: "og:title", content: "Admin Dashboard — Naviora" },
      { property: "og:description", content: "Secure administration for Naviora." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Admin,
});
type User = { id: string; email: string; fullName: string; role: string; active: boolean };
function Admin() {
  const { user, loading } = useUser();
  const [tab, setTab] = useState("overview");
  const [stats, setStats] = useState<Record<string, number>>({});
  const [users, setUsers] = useState<User[]>([]);
  const [items, setItems] = useState<Listing[]>([]);
  const [kind, setKind] = useState("hotels");
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    name: "",
    location: "",
    description: "",
    category: "",
    price: "",
    imageUrl: "",
    bookingUrl: "",
  });
  const load = async () => {
    try {
      const [s, u, i] = await Promise.all([
        apiRequest<Record<string, number>>("/api/admin/stats"),
        apiRequest<User[]>("/api/admin/users"),
        apiRequest<Listing[]>(`/api/${kind}`),
      ]);
      setStats(s);
      setUsers(u);
      setItems(i);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to load administration");
    }
  };
  useEffect(() => {
    if (user?.role === "ADMIN") void load();
  }, [user?.id, kind]);
  if (loading) return <p className="p-12">Loading…</p>;
  if (user?.role !== "ADMIN")
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center">
        <Shield className="mx-auto h-10 w-10 text-primary" />
        <h1 className="mt-4 text-2xl font-bold">Administrator access required</h1>
        <p className="my-3 text-sm text-muted-foreground">
          Only authorized administrators can access this page.
        </p>
        <Link to="/login">
          <Button>Log in</Button>
        </Link>
      </div>
    );
  const mutate = async (fn: () => Promise<unknown>) => {
    try {
      await fn();
      await load();
      toast.success("Changes saved");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Update failed");
    }
  };
  return (
    <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 md:grid-cols-[210px_1fr]">
      <aside className="border-r pr-5">
        <h1 className="mb-6 font-display text-xl font-bold">Naviora Admin</h1>
        {[
          { id: "overview", label: "Overview", Icon: BarChart3 },
          { id: "users", label: "Users", Icon: Users },
          { id: "places", label: "Places", Icon: Hotel },
        ].map(({ id, label, Icon }) => (
          <Button
            key={id}
            variant={tab === id ? "secondary" : "ghost"}
            className="mb-2 w-full justify-start"
            onClick={() => setTab(id)}
          >
            <Icon />
            {label}
          </Button>
        ))}
      </aside>
      <section>
        <h2 className="font-display text-3xl font-bold">
          {tab === "overview" ? "Overview" : tab === "users" ? "Users" : "Hotels & restaurants"}
        </h2>
        {error && (
          <p role="alert" className="my-4 text-sm">
            {error}
          </p>
        )}
        {tab === "overview" && (
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {Object.entries(stats).map(([key, value]) => (
              <div key={key} className="rounded-lg border p-5">
                <p className="text-sm capitalize text-muted-foreground">{key}</p>
                <p className="mt-3 text-3xl font-bold">{value}</p>
              </div>
            ))}
          </div>
        )}
        {tab === "users" && (
          <div className="mt-6 divide-y">
            {users.map((u) => (
              <div key={u.id} className="flex flex-wrap items-center justify-between gap-4 py-5">
                <div>
                  <p className="font-bold">{u.fullName}</p>
                  <p className="text-xs text-muted-foreground">{u.email}</p>
                </div>
                <div className="flex gap-2">
                  <select
                    aria-label={`Role for ${u.fullName}`}
                    className="rounded-lg border bg-background px-3"
                    value={u.role}
                    onChange={(e) =>
                      void mutate(() =>
                        apiRequest(`/api/admin/users/${u.id}`, {
                          method: "PUT",
                          body: { role: e.target.value, active: u.active },
                        }),
                      )
                    }
                  >
                    {["USER", "GUIDE", "ADMIN"].map((r) => (
                      <option key={r}>{r}</option>
                    ))}
                  </select>
                  <Button
                    variant="outline"
                    disabled={u.id === user.id}
                    onClick={() =>
                      void mutate(() =>
                        apiRequest(`/api/admin/users/${u.id}`, {
                          method: "PUT",
                          body: { role: u.role, active: !u.active },
                        }),
                      )
                    }
                  >
                    {u.active ? "Deactivate" : "Activate"}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
        {tab === "places" && (
          <>
            <select
              aria-label="Listing type"
              className="my-5 h-10 rounded-lg border bg-background px-3"
              value={kind}
              onChange={(e) => setKind(e.target.value)}
            >
              <option value="hotels">Hotels</option>
              <option value="restaurants">Restaurants</option>
            </select>
            <form
              className="grid gap-3 sm:grid-cols-2"
              onSubmit={(e) => {
                e.preventDefault();
                void mutate(async () => {
                  await apiRequest("/api/admin/listings", {
                    method: "POST",
                    body: { ...form, kind, price: Number(form.price) },
                  });
                  setForm({
                    name: "",
                    location: "",
                    description: "",
                    category: "",
                    price: "",
                    imageUrl: "",
                    bookingUrl: "",
                  });
                });
              }}
            >
              {Object.entries(form).map(([key, value]) => (
                <Input
                  key={key}
                  aria-label={key}
                  placeholder={key}
                  type={key === "price" ? "number" : key.endsWith("Url") ? "url" : "text"}
                  value={value}
                  required={["name", "location", "price"].includes(key)}
                  onChange={(e) => setForm((x) => ({ ...x, [key]: e.target.value }))}
                />
              ))}
              <Button type="submit">
                <Plus />
                Add place
              </Button>
            </form>
            <div className="mt-6 divide-y">
              {items.map((x) => (
                <div key={x.id} className="flex items-center justify-between py-4">
                  <div>
                    <p className="font-bold">{x.name}</p>
                    <p className="text-sm text-muted-foreground">{x.location}</p>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Delete place"
                    onClick={() => {
                      if (window.confirm("Delete this place?"))
                        void mutate(() =>
                          apiRequest(`/api/admin/listings/${x.id}`, { method: "DELETE" }),
                        );
                    }}
                  >
                    <Trash2 />
                  </Button>
                </div>
              ))}
            </div>
          </>
        )}
      </section>
    </div>
  );
}
