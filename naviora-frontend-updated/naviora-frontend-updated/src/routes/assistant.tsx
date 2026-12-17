import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Send, Sparkles, Trash2, Bot, User as UserIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api";
import { useUser } from "@/lib/auth";

export const Route = createFileRoute("/assistant")({
  head: () => ({
    meta: [
      { title: "AI Travel Assistant — Naviora" },
      {
        name: "description",
        content:
          "Chat with Naviora's AI travel assistant for trip help, tips, and recommendations.",
      },
      { property: "og:title", content: "AI Travel Assistant — Naviora" },
      {
        property: "og:description",
        content:
          "Chat with Naviora's AI travel assistant for trip help, tips, and recommendations.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Assistant,
});

type Message = { id?: string; role: "user" | "assistant"; content: string };

function Assistant() {
  const { user, loading } = useUser();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const messagesContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!user) {
      setMessages([]);
      setLoadingHistory(false);
      return;
    }
    let active = true;
    setLoadingHistory(true);
    void apiRequest<Message[]>("/api/chat/history")
      .then((history) => {
        if (active) setMessages(history);
      })
      .catch((error) =>
        toast.error(error instanceof Error ? error.message : "Unable to load chat history"),
      )
      .finally(() => {
        if (active) setLoadingHistory(false);
      });
    return () => {
      active = false;
    };
  }, [user]);

  useEffect(() => {
    const container = messagesContainerRef.current;
    if (container) container.scrollTop = container.scrollHeight;
  }, [messages]);

  const onSend = async (event: React.FormEvent) => {
    event.preventDefault();
    const text = input.trim();
    if (!text || sending || loadingHistory) return;
    setMessages((current) => [...current, { role: "user", content: text }]);
    setInput("");
    setSending(true);
    try {
      const response = await apiRequest<{ reply: string }>("/api/chat/message", {
        method: "POST",
        body: { message: text },
      });
      setMessages((current) => [...current, { role: "assistant", content: response.reply }]);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Assistant unavailable");
    } finally {
      setSending(false);
    }
  };

  const onClear = async () => {
    try {
      await apiRequest<void>("/api/chat/history", { method: "DELETE" });
      setMessages([]);
      toast.success("Chat cleared");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to clear chat");
    }
  };

  if (loading) return <div className="p-10 text-center text-muted-foreground">Loading…</div>;
  if (!user)
    return (
      <div className="mx-auto max-w-md p-10 text-center">
        <Bot className="mx-auto h-10 w-10 text-primary" />
        <h1 className="mt-3 font-display text-2xl font-bold">Sign in to chat</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Create an account or log in to talk to your AI travel assistant.
        </p>
      </div>
    );

  return (
    <div className="mx-auto flex h-[calc(100dvh-27rem)] min-h-[320px] max-h-[720px] max-w-4xl flex-col px-4 py-6 sm:px-6">
      <header className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-[image:var(--gradient-brand)] text-primary-foreground shadow-glow">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-display text-xl font-extrabold">Naviora Assistant</h1>
            <p className="text-xs text-muted-foreground">Always-on AI travel help</p>
          </div>
        </div>
        <Button variant="ghost" size="sm" onClick={() => void onClear()} className="rounded-full">
          <Trash2 className="mr-1.5 h-4 w-4" /> Clear
        </Button>
      </header>
      <div
        ref={messagesContainerRef}
        className="flex-1 space-y-4 overflow-y-auto rounded-3xl border bg-card p-4 shadow-card"
      >
        {messages.length === 0 && (
          <div className="grid h-full place-items-center text-center text-sm text-muted-foreground">
            <div>
              <p className="font-medium text-foreground">Ask me anything about your next trip</p>
              <p className="mt-1">"Plan 5 days in Kyoto for a foodie" · "Best time for Iceland?"</p>
            </div>
          </div>
        )}
        {messages.map((message, index) => (
          <div
            key={message.id ?? `${message.role}-${index}`}
            className={`flex gap-3 ${message.role === "user" ? "flex-row-reverse" : ""}`}
          >
            <div
              className={`grid h-8 w-8 shrink-0 place-items-center rounded-full ${message.role === "user" ? "bg-primary text-primary-foreground" : "bg-muted"}`}
            >
              {message.role === "user" ? (
                <UserIcon className="h-4 w-4" />
              ) : (
                <Bot className="h-4 w-4" />
              )}
            </div>
            <div
              className={`max-w-[80%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-sm ${message.role === "user" ? "bg-primary text-primary-foreground" : "bg-muted"}`}
            >
              {message.content}
            </div>
          </div>
        ))}
        {sending && (
          <div className="flex gap-3">
            <div className="grid h-8 w-8 place-items-center rounded-full bg-muted">
              <Bot className="h-4 w-4" />
            </div>
            <div className="rounded-2xl bg-muted px-4 py-2.5 text-sm text-muted-foreground">
              Thinking…
            </div>
          </div>
        )}
      </div>
      <form onSubmit={onSend} className="mt-4 flex gap-2">
        <Input
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="Ask about destinations, itineraries, budgets…"
          className="h-12 flex-1 rounded-full px-5"
          disabled={sending || loadingHistory}
        />
        <Button
          type="submit"
          disabled={sending || loadingHistory || !input.trim()}
          aria-label="Send message"
          className="h-12 w-12 rounded-full bg-[image:var(--gradient-brand)] p-0 shadow-glow"
        >
          <Send className="h-4 w-4" />
        </Button>
      </form>
    </div>
  );
}
