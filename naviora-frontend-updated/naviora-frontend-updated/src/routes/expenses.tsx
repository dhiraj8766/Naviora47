import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Plus, Wallet, Trash2, TrendingUp, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { expenseTotals } from "@/lib/travel-validation";
import { apiRequest } from "@/lib/api";
import { useUser } from "@/lib/auth";

export const Route = createFileRoute("/expenses")({
  head: () => ({
    meta: [
      { title: "Expense Tracker — Naviora" },
      {
        name: "description",
        content:
          "Track your travel expenses by category, trip, and day. Stay on budget wherever you go.",
      },
      { property: "og:title", content: "Expense Tracker — Naviora" },
      {
        property: "og:description",
        content:
          "Track your travel expenses by category, trip, and day. Stay on budget wherever you go.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Expenses,
});

type Expense = {
  id: string;
  tripName: string | null;
  category: string;
  description: string | null;
  amount: number;
  currency: string;
  spentAt: string;
};

const CATEGORIES = ["Food", "Transport", "Stay", "Activities", "Shopping", "Other"];

function Expenses() {
  const { user, loading } = useUser();
  const [editing, setEditing] = useState<string | null>(null);
  const [items, setItems] = useState<Expense[]>([]);
  const [form, setForm] = useState({
    tripName: "",
    category: "Food",
    description: "",
    amount: "",
    currency: "INR",
    spentAt: new Date().toISOString().slice(0, 10),
  });

  const load = async () => {
    try {
      setItems(await apiRequest<Expense[]>("/api/expenses"));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to load expenses");
    }
  };

  useEffect(() => {
    if (user) void load();
  }, [user]);

  const addExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const amount = Number.parseFloat(form.amount);
    if (!Number.isFinite(amount) || amount <= 0) {
      toast.error("Enter a valid amount");
      return;
    }
    try {
      await apiRequest<Expense>(editing ? `/api/expenses/${editing}` : "/api/expenses", {
        method: editing ? "PUT" : "POST",
        body: {
          tripName: form.tripName || null,
          category: form.category,
          description: form.description || null,
          amount,
          currency: form.currency,
          spentAt: form.spentAt,
        },
      });
      toast.success(editing ? "Expense updated" : "Expense added");
      setEditing(null);
      setForm({ ...form, amount: "", description: "" });
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to add expense");
    }
  };

  const remove = async (id: string) => {
    try {
      await apiRequest<void>(`/api/expenses/${id}`, { method: "DELETE" });
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to remove expense");
    }
  };

  if (loading) return <div className="p-10 text-center text-muted-foreground">Loading…</div>;
  if (!user)
    return (
      <div className="mx-auto max-w-md p-10 text-center">
        <Wallet className="mx-auto h-10 w-10 text-primary" />
        <h1 className="mt-3 font-display text-2xl font-bold">Sign in to track expenses</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Your expenses are saved to your local Naviora account.
        </p>
      </div>
    );

  const total = expenseTotals(items, "INR");
  const byCategory = CATEGORIES.map((category) => ({
    category,
    total: items
      .filter((item) => item.category === category && item.currency === "INR")
      .reduce((sum, item) => sum + Number(item.amount), 0),
  })).filter((item) => item.total > 0);
  const maxCategory = Math.max(1, ...byCategory.map((item) => item.total));

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <header className="mb-8">
        <h1 className="font-display text-4xl font-extrabold">Expense Tracker</h1>
        <p className="mt-2 text-muted-foreground">Log every rupee, stay on budget.</p>
      </header>
      <div className="grid gap-6 lg:grid-cols-[400px_1fr]">
        <form
          onSubmit={addExpense}
          className="space-y-4 rounded-3xl border bg-card p-6 shadow-card"
        >
          <h2 className="font-display text-lg font-bold">
            {editing ? "Edit expense" : "Add expense"}
          </h2>
          <FF label="Trip">
            <Input
              value={form.tripName}
              onChange={(event) => setForm({ ...form, tripName: event.target.value })}
              placeholder="Bali 2026"
            />
          </FF>
          <FF label="Category">
            <select
              value={form.category}
              onChange={(event) => setForm({ ...form, category: event.target.value })}
              className="h-10 w-full rounded-xl border bg-background px-3 text-sm"
            >
              {CATEGORIES.map((category) => (
                <option key={category}>{category}</option>
              ))}
            </select>
          </FF>
          <FF label="Description">
            <Input
              value={form.description}
              onChange={(event) => setForm({ ...form, description: event.target.value })}
              placeholder="Beachfront dinner"
            />
          </FF>
          <div className="grid grid-cols-2 gap-3">
            <FF label="Amount">
              <Input
                type="number"
                step="0.01"
                value={form.amount}
                onChange={(event) => setForm({ ...form, amount: event.target.value })}
                placeholder="1800"
                required
              />
            </FF>
            <FF label="Currency">
              <Input
                value={form.currency}
                onChange={(event) =>
                  setForm({ ...form, currency: event.target.value.toUpperCase().slice(0, 3) })
                }
                maxLength={3}
              />
            </FF>
          </div>
          <FF label="Date">
            <Input
              type="date"
              value={form.spentAt}
              onChange={(event) => setForm({ ...form, spentAt: event.target.value })}
            />
          </FF>
          <Button
            type="submit"
            className="h-11 w-full rounded-full bg-[image:var(--gradient-brand)] shadow-glow"
          >
            <Plus className="mr-1.5 h-4 w-4" /> {editing ? "Save changes" : "Add"}
          </Button>
        </form>

        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <StatCard
              icon={<Wallet className="h-5 w-5" />}
              label="Total spent (INR only)"
              value={`₹ ${total.toLocaleString()}`}
            />
            <StatCard
              icon={<TrendingUp className="h-5 w-5" />}
              label="Entries"
              value={items.length.toString()}
            />
          </div>
          <div className="rounded-3xl border bg-card p-6 shadow-card">
            <h2 className="font-display text-lg font-bold">By category</h2>
            <div className="mt-4 space-y-3">
              {byCategory.length === 0 && (
                <p className="text-sm text-muted-foreground">No data yet.</p>
              )}
              {byCategory.map((item) => (
                <div key={item.category}>
                  <div className="mb-1 flex justify-between text-sm">
                    <span>{item.category}</span>
                    <span className="font-semibold">₹ {item.total.toLocaleString()}</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-[image:var(--gradient-brand)]"
                      style={{ width: `${(item.total / maxCategory) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-3xl border bg-card p-6 shadow-card">
            <h2 className="mb-4 font-display text-lg font-bold">Recent expenses</h2>
            <div className="divide-y">
              {items.length === 0 && (
                <p className="text-sm text-muted-foreground">
                  Nothing yet — add your first expense.
                </p>
              )}
              {items.map((item) => (
                <div key={item.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="font-medium">{item.description || item.category}</p>
                    <p className="text-xs text-muted-foreground">
                      {item.tripName || "—"} · {item.category} · {item.spentAt}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    <span className="font-semibold">
                      {item.currency} {Number(item.amount).toLocaleString()}
                    </span>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="Edit expense"
                      onClick={() => {
                        setEditing(item.id);
                        setForm({
                          tripName: item.tripName ?? "",
                          category: item.category,
                          description: item.description ?? "",
                          amount: String(item.amount),
                          currency: item.currency,
                          spentAt: item.spentAt,
                        });
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="Delete expense"
                      onClick={() => void remove(item.id)}
                      className="text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function FF({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <Label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        {label}
      </Label>
      {children}
    </div>
  );
}

function StatCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-4 rounded-3xl border bg-card p-5 shadow-card">
      <div className="grid h-11 w-11 place-items-center rounded-xl bg-primary/10 text-primary">
        {icon}
      </div>
      <div>
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="font-display text-2xl font-extrabold">{value}</p>
      </div>
    </div>
  );
}
