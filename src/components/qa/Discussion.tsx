import { useEffect, useState } from "react";
import { MessageCircle, CornerDownRight } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { qaCall, type QaComment } from "@/lib/qa";
export function Discussion({ itemId }: { itemId: string }) {
  const [comments, setComments] = useState<QaComment[]>([]);
  const [reply, setReply] = useState<QaComment | null>(null);
  const [name, setName] = useState("");
  const [body, setBody] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    setReply(null);
    setNotice("");
    setComments([]);
    let active = true;
    supabase
      .from("qa_comments")
      .select("*")
      .eq("item_id", itemId)
      .eq("status", "approved")
      .order("created_at")
      .limit(500)
      .then(({ data, error }) => {
        if (active) {
          setComments(data ?? []);
          setError(error ? "Comments could not be loaded." : "");
        }
      });
    return () => {
      active = false;
    };
  }, [itemId]);
  const roots = comments.filter(
    (c) => !c.parent_id || !comments.some((p) => p.id === c.parent_id),
  );
  function render(c: QaComment, depth = 0): React.ReactNode {
    return (
      <div
        key={c.id}
        className={`border-t border-border py-4 ${depth && depth <= 3 ? "ml-3 border-l pl-3 sm:ml-5" : ""}`}
      >
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <strong>{c.name}</strong>
          <span className="text-xs text-muted-foreground">
            {new Date(c.created_at).toLocaleDateString("en")}
          </span>
        </div>
        <div className="mt-1 whitespace-pre-wrap break-words text-sm leading-relaxed">
          {c.body}
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            setReply(c);
            setNotice("");
          }}
        >
          <CornerDownRight className="mr-2 h-4 w-4" />
          Reply
        </Button>
        {comments
          .filter((p) => p.parent_id === c.id)
          .map((p) => render(p, depth + 1))}
      </div>
    );
  }
  return (
    <section>
      <h2 className="flex items-center gap-2 text-xl">
        <MessageCircle className="h-5 w-5 text-accent" />
        Discussion{" "}
        <span className="text-sm text-muted-foreground">
          ({comments.length})
        </span>
      </h2>
      {error && <p role="alert">{error}</p>}
      {roots.map((c) => render(c))}
      {!comments.length && (
        <p className="text-sm text-muted-foreground">
          Be the first to share your thoughts.
        </p>
      )}
      <form
        className="mt-4 space-y-3"
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          setNotice("");
          try {
            await qaCall({
              action: "comment",
              item_id: itemId,
              parent_id: reply?.id ?? null,
              name,
              body,
            });
            setBody("");
            window.__lovableEvents?.track?.("project.qa_comment_submitted", { is_reply: !!reply });
            setReply(null);
            setNotice(
              "Thank you. Your comment will appear after administrator approval.",
            );
          } catch (err) {
            setNotice(
              err instanceof Error ? err.message : "Could not submit comment.",
            );
          } finally {
            setBusy(false);
          }
        }}
      >
        {reply && (
          <div className="flex items-center justify-between bg-secondary p-2 text-sm">
            Replying to {reply.name}
            <Button variant="ghost" size="sm" onClick={() => setReply(null)}>
              Cancel
            </Button>
          </div>
        )}
        <label className="block text-sm">
          Your name
          <Input
            required
            value={name}
            maxLength={100}
            onChange={(e) => setName(e.target.value)}
            className="mt-1 h-12"
            autoComplete="name"
          />
        </label>
        <label className="block text-sm">
          Your thoughts
          <Textarea
            required
            value={body}
            onChange={(e) => setBody(e.target.value)}
            maxLength={2000}
            className="mt-1 min-h-28"
          />
        </label>
        <p className="text-xs text-muted-foreground">
          Comments are reviewed before publication. Please do not include
          private contact details.
        </p>
        <Button type="submit" disabled={busy}>
          {busy ? "Submitting…" : "Submit comment"}
        </Button>
        <div role="status" className="text-sm">
          {notice}
        </div>
      </form>
    </section>
  );
}
