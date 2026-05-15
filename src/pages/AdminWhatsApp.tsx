import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { Seo } from "@/components/Seo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { toast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

type Conversation = {
  id: string;
  wa_phone: string;
  display_name: string | null;
  status: string;
  unread_count: number;
  last_message_at: string;
};

type Message = {
  id: string;
  conversation_id: string;
  direction: "in" | "out";
  sender: string;
  body: string;
  created_at: string;
};

const AdminWhatsApp = () => {
  const navigate = useNavigate();
  const { user, isAdmin, loading } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const active = useMemo(() => conversations.find((c) => c.id === activeId) ?? null, [conversations, activeId]);

  useEffect(() => {
    if (loading) return;
    if (!user) navigate("/auth");
  }, [loading, user, navigate]);

  // Load conversations + subscribe
  useEffect(() => {
    if (!isAdmin) return;
    let mounted = true;
    (async () => {
      const { data, error } = await supabase
        .from("wa_conversations")
        .select("*")
        .order("last_message_at", { ascending: false });
      if (error) {
        toast({ title: "Failed to load conversations", description: error.message, variant: "destructive" });
        return;
      }
      if (mounted) setConversations((data as Conversation[]) ?? []);
    })();

    const channel = supabase
      .channel("wa_conversations_admin")
      .on("postgres_changes", { event: "*", schema: "public", table: "wa_conversations" }, (payload) => {
        setConversations((prev) => {
          if (payload.eventType === "DELETE") return prev.filter((c) => c.id !== (payload.old as Conversation).id);
          const row = payload.new as Conversation;
          const others = prev.filter((c) => c.id !== row.id);
          return [row, ...others].sort(
            (a, b) => new Date(b.last_message_at).getTime() - new Date(a.last_message_at).getTime(),
          );
        });
      })
      .subscribe();

    return () => {
      mounted = false;
      supabase.removeChannel(channel);
    };
  }, [isAdmin]);

  // Load messages for active + subscribe
  useEffect(() => {
    if (!activeId) {
      setMessages([]);
      return;
    }
    let mounted = true;
    (async () => {
      const { data, error } = await supabase
        .from("wa_messages")
        .select("*")
        .eq("conversation_id", activeId)
        .order("created_at", { ascending: true });
      if (error) {
        toast({ title: "Failed to load messages", description: error.message, variant: "destructive" });
        return;
      }
      if (mounted) setMessages((data as Message[]) ?? []);
      // Reset unread
      await supabase.from("wa_conversations").update({ unread_count: 0 }).eq("id", activeId);
    })();

    const channel = supabase
      .channel(`wa_messages_${activeId}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "wa_messages", filter: `conversation_id=eq.${activeId}` },
        (payload) => {
          setMessages((prev) => [...prev, payload.new as Message]);
        },
      )
      .subscribe();

    return () => {
      mounted = false;
      supabase.removeChannel(channel);
    };
  }, [activeId]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  const send = async () => {
    if (!active || !draft.trim() || sending) return;
    setSending(true);
    const { error } = await supabase.functions.invoke("whatsapp-send", {
      body: { conversation_id: active.id, body: draft.trim() },
    });
    setSending(false);
    if (error) {
      toast({ title: "Send failed", description: error.message, variant: "destructive" });
      return;
    }
    setDraft("");
  };

  const toggleMode = async (checked: boolean) => {
    if (!active) return;
    const status = checked ? "human" : "bot";
    const { error } = await supabase.from("wa_conversations").update({ status }).eq("id", active.id);
    if (error) toast({ title: "Update failed", description: error.message, variant: "destructive" });
  };

  if (loading) {
    return (
      <Layout>
        <section className="container py-32 text-center font-sans text-sm text-muted-foreground">Loading…</section>
      </Layout>
    );
  }

  if (!user) return null;

  if (!isAdmin) {
    return (
      <Layout>
        <Seo title="Admin — WhatsApp" description="Admin WhatsApp" noindex />
        <section className="container py-24 text-center">
          <h1 className="font-serif text-4xl">Access denied</h1>
        </section>
      </Layout>
    );
  }

  return (
    <Layout>
      <Seo title="Admin — WhatsApp" description="WhatsApp conversations" noindex />
      <section className="container py-10">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <p className="text-xs uppercase tracking-[0.4em] text-accent">Admin</p>
            <h1 className="mt-2 font-serif text-3xl md:text-4xl">WhatsApp</h1>
          </div>
          <Button asChild variant="outline" size="sm">
            <Link to="/admin">← Admin home</Link>
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-[320px_1fr] gap-4 h-[70vh] border border-border rounded-md overflow-hidden">
          {/* Conversation list */}
          <aside className="border-r border-border overflow-y-auto bg-muted/30">
            {conversations.length === 0 ? (
              <p className="p-6 text-sm text-muted-foreground font-sans">No conversations yet.</p>
            ) : (
              <ul>
                {conversations.map((c) => (
                  <li key={c.id}>
                    <button
                      onClick={() => setActiveId(c.id)}
                      className={cn(
                        "w-full text-left px-4 py-3 border-b border-border hover:bg-muted transition",
                        activeId === c.id && "bg-muted",
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-sans font-medium truncate">
                          {c.display_name || c.wa_phone}
                        </span>
                        {c.unread_count > 0 && (
                          <Badge variant="default" className="text-xs">{c.unread_count}</Badge>
                        )}
                      </div>
                      <div className="flex items-center justify-between mt-1">
                        <span className="text-xs text-muted-foreground font-mono">{c.wa_phone}</span>
                        <Badge variant={c.status === "human" ? "default" : "secondary"} className="text-[10px]">
                          {c.status}
                        </Badge>
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </aside>

          {/* Chat window */}
          <div className="flex flex-col">
            {!active ? (
              <div className="flex-1 flex items-center justify-center text-muted-foreground font-sans text-sm">
                Select a conversation
              </div>
            ) : (
              <>
                <header className="px-4 py-3 border-b border-border flex items-center justify-between gap-4">
                  <div>
                    <p className="font-sans font-medium">{active.display_name || active.wa_phone}</p>
                    <p className="text-xs text-muted-foreground font-mono">{active.wa_phone}</p>
                  </div>
                  <label className="flex items-center gap-2 text-sm font-sans">
                    <span className={cn(active.status === "bot" && "font-medium")}>Bot</span>
                    <Switch checked={active.status === "human"} onCheckedChange={toggleMode} />
                    <span className={cn(active.status === "human" && "font-medium")}>Human</span>
                  </label>
                </header>

                <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-2 bg-background">
                  {messages.map((m) => (
                    <div
                      key={m.id}
                      className={cn(
                        "max-w-[75%] rounded-lg px-3 py-2 text-sm font-sans whitespace-pre-wrap break-words",
                        m.direction === "in"
                          ? "bg-muted mr-auto"
                          : m.sender === "bot"
                            ? "bg-accent/20 ml-auto border border-accent/30"
                            : "bg-primary text-primary-foreground ml-auto",
                      )}
                    >
                      <p>{m.body}</p>
                      <p className="text-[10px] opacity-60 mt-1">
                        {m.sender} · {new Date(m.created_at).toLocaleString()}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="p-3 border-t border-border flex gap-2 bg-muted/20">
                  <Input
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        send();
                      }
                    }}
                    placeholder="Type a reply…"
                    disabled={sending}
                  />
                  <Button onClick={send} disabled={sending || !draft.trim()}>
                    Send
                  </Button>
                </div>
              </>
            )}
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default AdminWhatsApp;
