import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Heart, MessageCircle, MapPin, Pencil, Trash2, Send, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { apiRequest } from "@/lib/api";
import { useUser } from "@/lib/auth";
import { toast } from "sonner";
export const Route = createFileRoute("/community")({
  head: () => ({
    meta: [
      { title: "Travel Community — Naviora" },
      { name: "description", content: "Travel experiences from Naviora members." },
      { property: "og:title", content: "Travel Community — Naviora" },
      { property: "og:description", content: "Travel experiences from Naviora members." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Community,
});
type Post = {
  id: string;
  userId: string;
  author: string;
  content: string;
  location: string | null;
  imageUrl: string | null;
  createdAt: string;
  likeCount: number;
  liked: boolean;
  comments: { id: string; author: string; content: string }[];
};
function Community() {
  const { user } = useUser();
  const [posts, setPosts] = useState<Post[]>([]);
  const [content, setContent] = useState("");
  const [location, setLocation] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [comments, setComments] = useState<Record<string, string>>({});
  const load = async () => {
    try {
      setPosts(await apiRequest<Post[]>(`/api/community?page=${page}`));
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to load posts");
    }
  };
  useEffect(() => {
    void load();
  }, [page, user?.id]);
  const run = async (action: () => Promise<unknown>) => {
    try {
      setBusy(true);
      await action();
      await load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Action failed");
    } finally {
      setBusy(false);
    }
  };
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    await run(async () => {
      await apiRequest(editing ? `/api/community/${editing}` : "/api/community", {
        method: editing ? "PUT" : "POST",
        body: { content, location },
      });
      setContent("");
      setLocation("");
      setEditing(null);
      toast.success(editing ? "Post updated" : "Post shared");
    });
  };
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <header>
        <p className="text-sm font-bold uppercase tracking-widest text-primary">
          Stories from the road
        </p>
        <h1 className="mt-3 font-display text-4xl font-extrabold">Travel community</h1>
        <p className="mt-3 text-muted-foreground">Your journeys. Your experiences.</p>
      </header>
      {user ? (
        <form onSubmit={submit} className="my-8 space-y-3 rounded-lg border bg-card p-5">
          <h2 className="font-bold">
            {editing ? "Edit your story" : `Share a story, ${user.fullName}`}
          </h2>
          <Textarea
            aria-label="Travel story"
            required
            maxLength={5000}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="What made your trip memorable?"
          />
          <Input
            aria-label="Post location"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Location (optional)"
          />
          <div className="flex gap-2">
            <Button disabled={busy} type="submit">
              <Send /> {editing ? "Save changes" : "Share story"}
            </Button>
            {editing && (
              <Button
                variant="outline"
                type="button"
                onClick={() => {
                  setEditing(null);
                  setContent("");
                }}
              >
                Cancel
              </Button>
            )}
          </div>
        </form>
      ) : (
        <p className="my-6 text-sm text-muted-foreground">
          <Link to="/login" className="font-bold text-primary">
            Log in
          </Link>{" "}
          to share stories, like and comment.
        </p>
      )}
      <div className="mb-6 flex items-center gap-2 rounded-lg border px-3">
        <Search className="h-4 w-4 text-muted-foreground" />
        <Input
          aria-label="Search stories"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search stories or locations"
          className="border-0 shadow-none"
        />
      </div>
      {error && (
        <p role="alert" className="mb-6 rounded-lg border p-4 text-sm">
          {error}
        </p>
      )}
      {posts.length === 0 ? (
        <div className="py-16 text-center">
          <MessageCircle className="mx-auto h-10 w-10 text-primary" />
          <h2 className="mt-4 text-xl font-bold">No stories yet</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Be the first to share a travel experience.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {posts
            .filter((p) =>
              `${p.content} ${p.location ?? ""}`.toLowerCase().includes(query.toLowerCase()),
            )
            .map((p) => (
              <article key={p.id} className="rounded-lg border bg-card p-5">
                <header className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-bold">{p.author}</h2>
                    <p className="text-xs text-muted-foreground">
                      {new Date(p.createdAt).toLocaleString()}
                    </p>
                  </div>
                  {user?.id === p.userId && (
                    <div className="flex">
                      <Button
                        size="icon"
                        variant="ghost"
                        aria-label="Edit post"
                        onClick={() => {
                          setEditing(p.id);
                          setContent(p.content);
                          setLocation(p.location ?? "");
                          window.scrollTo({ top: 0, behavior: "smooth" });
                        }}
                      >
                        <Pencil />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        aria-label="Delete post"
                        onClick={() => {
                          if (window.confirm("Delete this story?"))
                            void run(() =>
                              apiRequest(`/api/community/${p.id}`, { method: "DELETE" }),
                            );
                        }}
                      >
                        <Trash2 />
                      </Button>
                    </div>
                  )}
                </header>
                {p.imageUrl && (
                  <img
                    src={p.imageUrl}
                    alt="Travel photograph"
                    className="mt-4 aspect-[4/3] w-full rounded-lg object-cover"
                  />
                )}
                <p className="my-5 whitespace-pre-wrap">{p.content}</p>
                {p.location && (
                  <p className="mb-3 flex items-center gap-1 text-xs text-muted-foreground">
                    <MapPin className="h-3 w-3" />
                    {p.location}
                  </p>
                )}
                <Button
                  variant="ghost"
                  disabled={!user || busy}
                  aria-label="Like post"
                  onClick={() =>
                    void run(() => apiRequest(`/api/community/${p.id}/like`, { method: "POST" }))
                  }
                >
                  <Heart className={p.liked ? "fill-primary text-primary" : ""} />
                  {p.likeCount}
                </Button>
                <span className="ml-3 text-sm text-muted-foreground">
                  {p.comments.length} comments
                </span>
                {p.comments.map((c) => (
                  <p key={c.id} className="mt-3 text-sm">
                    <strong>{c.author}</strong> {c.content}
                  </p>
                ))}
                {user && (
                  <form
                    className="mt-4 flex gap-2"
                    onSubmit={(e) => {
                      e.preventDefault();
                      const text = comments[p.id]?.trim();
                      if (!text) return;
                      void run(async () => {
                        await apiRequest(`/api/community/${p.id}/comments`, {
                          method: "POST",
                          body: { content: text },
                        });
                        setComments((x) => ({ ...x, [p.id]: "" }));
                      });
                    }}
                  >
                    <Input
                      aria-label="Comment"
                      value={comments[p.id] ?? ""}
                      onChange={(e) => setComments((x) => ({ ...x, [p.id]: e.target.value }))}
                      placeholder="Write a comment"
                      required
                      maxLength={2000}
                    />
                    <Button size="icon" aria-label="Send comment" disabled={busy}>
                      <Send />
                    </Button>
                  </form>
                )}
              </article>
            ))}
        </div>
      )}
      <div className="mt-8 flex justify-between">
        <Button
          variant="outline"
          disabled={page === 0}
          onClick={() => setPage((x) => Math.max(0, x - 1))}
        >
          Previous
        </Button>
        <Button
          variant="outline"
          disabled={posts.length < 20}
          onClick={() => setPage((x) => x + 1)}
        >
          Next
        </Button>
      </div>
    </div>
  );
}
