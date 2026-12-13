import { useEffect, useRef, useState, type FormEvent } from "react";

const MAX_INLINE_IMAGES = 5;
import { Link, useNavigate, useParams } from "react-router-dom";
import { TitleEditor } from "@/components/admin/TitleEditor";
import { metadataFields } from "@/lib/seo-titles";
import { Seo } from "@/components/Seo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { toast } from "@/hooks/use-toast";
import {
  ARTICLE_CATEGORIES,
  CATEGORY_TO_TOPIC_SLUG,
  CONTENT_TYPES,
  STATUS_LABELS,
  
  slugify,
  type CmsArticle,
  type CmsArticleStatus,
} from "@/lib/cms-articles";
import { Markdown } from "@/components/Markdown";
import { ARCHIVE_IMAGES } from "@/lib/archive-images";
import { cn } from "@/lib/utils";
import { completeClassification } from "@/lib/content-taxonomy";
import { ContentClassification } from "@/components/admin/ContentClassification";

const empty: Partial<CmsArticle> = {
  slug: "",
  title: "",
  excerpt: "",
  body: "",
  category: ARTICLE_CATEGORIES[0],
  content_type: "article",
  topic_slug: null,
  image_url: null,
  image_caption: null,
  additional_images: [],
  editor_name: "",
  display_date: "",
  status: "draft",
};

const AdminArticleEdit = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isNew = !id || id === "new";
  const draftKey = `cms-article-draft:${isNew ? "new" : id}`;
  const { user, isAdmin, emailVerified, loading } = useAuth();
  const [form, setForm] = useState<Partial<CmsArticle>>(empty);
  const [slugTouched, setSlugTouched] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [imageMode, setImageMode] = useState<"url" | "upload">("url");
  const [imageCaptions, setImageCaptions] = useState<Record<string, string>>({});
  const [imagePositions, setImagePositions] = useState<Record<string, "left" | "right" | "center">>({});
  const [archiveCaptions, setArchiveCaptions] = useState<Record<string, string>>({});
  const [archivePositions, setArchivePositions] = useState<Record<string, "left" | "right" | "center">>({});
  const [showArchive, setShowArchive] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [autosavedAt, setAutosavedAt] = useState<Date | null>(null);
  const bodyRef = useRef<HTMLTextAreaElement>(null);
  const [cursorPos, setCursorPos] = useState<number | null>(null);

  const insertImageIntoBody = (url: string, caption: string, position: "left" | "right" | "center") => {
    const cleanCaption = caption.replace(/[\[\]|]/g, "").trim();
    const suffix = position === "center" ? "" : `${cleanCaption ? " | " : "| "}${position}`;
    const md = `![${cleanCaption}${suffix}](${url})`;
    const body = form.body ?? "";
    const pos = cursorPos ?? body.length;
    const before = body.slice(0, pos);
    const after = body.slice(pos);
    const needLeadBreak = before.length > 0 && !before.endsWith("\n\n");
    const lead = before.length === 0 ? "" : before.endsWith("\n") ? "\n" : "\n\n";
    const tail = after.length === 0 ? "" : after.startsWith("\n") ? "\n" : "\n\n";
    const insertion = `${lead}${md}${tail}`;
    const newBody = before + insertion + after;
    const newCursor = (before + insertion).length;
    setForm((f) => ({ ...f, body: newBody }));
    setCursorPos(newCursor);
    requestAnimationFrame(() => {
      const el = bodyRef.current;
      if (el) {
        el.focus();
        el.setSelectionRange(newCursor, newCursor);
      }
    });
    toast({ title: "Image inserted at cursor position" });
  };

  useEffect(() => {
    if (loading) return;
    if (!user) {
      navigate("/auth");
      return;
    }
    if (!isAdmin) return;

    const restoreDraft = (base: Partial<CmsArticle>) => {
      try {
        const raw = localStorage.getItem(draftKey);
        if (!raw) return base;
        const draft = JSON.parse(raw) as Partial<CmsArticle>;
        if (draft && typeof draft === "object") {
          toast({ title: "Draft restored", description: "Your unsaved changes were recovered." });
          return { ...base, ...draft };
        }
      } catch {
        /* ignore */
      }
      return base;
    };

    if (isNew) {
      setForm(restoreDraft(empty));
      setHydrated(true);
      return;
    }
    if (id) {
      supabase
        .from("cms_articles")
        .select("*")
        .eq("id", id)
        .maybeSingle()
        .then(({ data, error }) => {
          if (error) {
            toast({ title: "Failed to load", description: error.message, variant: "destructive" });
            setHydrated(true);
            return;
          }
          if (data) {
            setForm(restoreDraft(data as CmsArticle));
            setSlugTouched(true);
          }
          setHydrated(true);
        });
    }
  }, [loading, user, isAdmin, id, isNew, navigate, draftKey]);

  // Autosave form to localStorage on every change (debounced)
  useEffect(() => {
    if (!hydrated) return;
    const t = window.setTimeout(() => {
      try {
        localStorage.setItem(draftKey, JSON.stringify(form));
        setAutosavedAt(new Date());
      } catch {
        /* ignore quota errors */
      }
    }, 500);
    return () => window.clearTimeout(t);
  }, [form, hydrated, draftKey]);

  const update = <K extends keyof CmsArticle>(key: K, value: CmsArticle[K] | null) => {
    setForm((f) => ({ ...f, [key]: value }));
  };


  const onTitleChange = (v: string) => {
    update("title", v);
    if (!slugTouched) update("slug", slugify(v));
  };

  const onUploadImage = async (file: File, target: "cover" | "additional" = "cover") => {
    if (!file) return;
    if (target === "additional" && (form.additional_images ?? []).length >= MAX_INLINE_IMAGES) {
      toast({ title: `Maximum ${MAX_INLINE_IMAGES} images per article`, variant: "destructive" });
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast({ title: "Image too large", description: "Max 5MB.", variant: "destructive" });
      return;
    }
    setUploading(true);
    const ext = file.name.split(".").pop() || "jpg";
    const path = `${user!.id}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const { error } = await supabase.storage.from("article-images").upload(path, file, {
      cacheControl: "3600",
      upsert: false,
      contentType: file.type,
    });
    if (error) {
      setUploading(false);
      toast({ title: "Upload failed", description: error.message, variant: "destructive" });
      return;
    }
    const { data } = supabase.storage.from("article-images").getPublicUrl(path);
    if (target === "cover") {
      update("image_url", data.publicUrl);
    } else {
      setForm((f) => ({ ...f, additional_images: [...(f.additional_images ?? []), data.publicUrl] }));
    }
    setUploading(false);
    toast({ title: "Image uploaded" });
  };

  const removeAdditionalImage = (url: string) => {
    setForm((f) => ({ ...f, additional_images: (f.additional_images ?? []).filter((u) => u !== url) }));
  };


  const save = async (e: FormEvent, nextStatus?: CmsArticleStatus) => {
    e.preventDefault();
    if (!form.title?.trim() || !form.slug?.trim()) {
      toast({ title: "Title and slug are required", variant: "destructive" });
      return;
    }
    if (!completeClassification(form)) {
      toast({title:"Choose an insight topic, format and tone",variant:"destructive"});
      return;
    }
    setSaving(true);
    const status: CmsArticleStatus = nextStatus ?? (form.status as CmsArticleStatus) ?? "draft";
    const payload = {
      ...metadataFields(form),
      slug: form.slug!.trim(),
      title: form.title!.trim(),
      excerpt: form.excerpt?.trim() || "",
      body: form.body || "",
      category: form.category || ARTICLE_CATEGORIES[0],
      content_type: form.content_type || "article",
      analytics_topic: form.analytics_topic || null,
      analytics_format: form.analytics_format || null,
      analytics_tone: form.analytics_tone || null,
      topic_slug: form.topic_slug?.trim() ? form.topic_slug.trim() : null,
      image_url: form.image_url?.trim() ? form.image_url.trim() : null,
      image_caption: form.image_caption?.trim() ? form.image_caption.trim() : null,
      additional_images: form.additional_images ?? [],
      editor_name: form.editor_name?.trim() ? form.editor_name.trim() : null,
      display_date: form.display_date?.trim() || null,
      status,
      ...(isNew ? { author_id: user!.id } : {}),
    };
    const res = isNew
      ? await supabase.from("cms_articles").insert(payload).select("id").maybeSingle()
      : await supabase.from("cms_articles").update(payload).eq("id", id!).select("id").maybeSingle();
    setSaving(false);
    if (res.error) {
      toast({ title: "Save failed", description: res.error.message, variant: "destructive" });
      return;
    }
    try { localStorage.removeItem(draftKey); } catch { /* ignore */ }
    toast({ title: "Saved", description: STATUS_LABELS[status] });
    navigate("/admin/articles");
  };

  if (loading) return <><section className="container py-32 text-center text-sm">Loading…</section></>;
  if (!user) return null;
  if (!isAdmin) {
    return (
      <>
        <section className="container py-24 text-center">
          <h1 className="font-serif text-4xl">Access denied</h1>
        </section>
      </>
    );
  }

  return (
    <>
      <Seo title={isNew ? "New article" : "Edit article"} description="Article editor" noindex />
      <section className="container py-12">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.4em] text-accent">Admin</p>
            <h1 className="mt-2 font-serif text-4xl">{isNew ? "New article" : "Edit article"}</h1>
            {autosavedAt && (
              <p className="mt-1 text-xs text-muted-foreground">
                Autosaved locally at {autosavedAt.toLocaleTimeString()}
              </p>
            )}
          </div>
          <Button asChild variant="outline">
            <Link to="/admin/articles">Back</Link>
          </Button>
        </div>

        <form onSubmit={(e) => save(e)} className="mt-10 grid gap-6 lg:grid-cols-[1fr_320px]">
          <div className="space-y-5">
            <div>
              <Label htmlFor="title">Title</Label>
              <Input id="title" value={form.title ?? ""} onChange={(e) => onTitleChange(e.target.value)} required maxLength={300} />
            </div>
            <div>
              <Label htmlFor="slug">Slug (URL)</Label>
              <Input
                id="slug"
                value={form.slug ?? ""}
                onChange={(e) => {
                  setSlugTouched(true);
                  update("slug", slugify(e.target.value));
                }}
                required
                maxLength={200}
              />
              <p className="mt-1 text-xs text-muted-foreground">/articles/{form.slug || "your-slug"}</p>
            </div>
            <div>
              <Label htmlFor="excerpt">Excerpt</Label>
              <Textarea
                id="excerpt"
                value={form.excerpt ?? ""}
                onChange={(e) => update("excerpt", e.target.value)}
                rows={3}
                maxLength={1000}
              />
            </div>
            <div>
              <div className="flex items-center justify-between">
                <Label htmlFor="body">Body (Markdown)</Label>
                <button
                  type="button"
                  onClick={() => setShowPreview((v) => !v)}
                  className="text-xs uppercase tracking-widest text-accent hover:underline"
                >
                  {showPreview ? "Hide preview" : "Show preview"}
                </button>
              </div>
              <Textarea
                id="body"
                ref={bodyRef}
                value={form.body ?? ""}
                onChange={(e) => {
                  update("body", e.target.value);
                  setCursorPos(e.target.selectionStart);
                }}
                onSelect={(e) => setCursorPos((e.target as HTMLTextAreaElement).selectionStart)}
                onClick={(e) => setCursorPos((e.target as HTMLTextAreaElement).selectionStart)}
                onKeyUp={(e) => setCursorPos((e.target as HTMLTextAreaElement).selectionStart)}
                rows={20}
                className="font-mono text-sm"
                placeholder="Use blank lines between paragraphs.&#10;**bold**, *italic*, # heading, ## subheading"
              />
              <p className="mt-1 text-xs text-muted-foreground">
                Supports paragraphs (blank line between), **bold**, *italic*, # / ## headings, and footnotes.
                <br />
                Footnotes: use <code>[^1]</code> inline, then add a separate paragraph <code>[^1]: your note text</code>. Clicking the number jumps to the note and back.
              </p>
              {showPreview && (
                <div className="mt-4 rounded-md border border-border bg-card p-6">
                  <div className="space-y-4 font-serif text-base leading-relaxed text-foreground/85">
                    <Markdown source={form.body || "_(empty)_"} />
                  </div>
                </div>
              )}
            </div>
          </div>

          <aside className="space-y-5">
            <div className="rounded-md border border-border p-4">
              <p className="text-xs uppercase tracking-widest text-muted-foreground">Status</p>
              <p className="mt-2 font-serif text-lg">{STATUS_LABELS[(form.status as CmsArticleStatus) ?? "draft"]}</p>
              <div className="mt-4 flex flex-col gap-2">
                <Button type="submit" disabled={saving}>
                  {saving ? "Saving…" : "Save draft"}
                </Button>
                <Button type="button" variant="outline" disabled={saving} onClick={(e) => save(e as unknown as FormEvent, "pending")}>
                  Save & submit for approval
                </Button>
                <Button
                  type="button"
                  variant="default"
                  className="bg-burgundy text-burgundy-foreground hover:bg-burgundy/90"
                  disabled={saving}
                  onClick={(e) => save(e as unknown as FormEvent, "published")}
                >
                  Save & publish
                </Button>
              </div>
            </div>

            {/* Group A — Topic (what is it about) */}
            <TitleEditor title={form.title || ""} intro={form.excerpt || form.body || ""} value={form} onChange={v=>setForm(f=>({...f,...v}))} path={`/articles/${form.slug || ""}`} image={form.image_url || undefined} />
            <ContentClassification value={form} onChange={v=>setForm(f=>({...f,...v}))} text={form.body??""} />
            <div className="rounded-md border border-border/60 bg-muted/20 p-4">
              <div className="mb-1 text-sm font-semibold">Topic — נושא</div>
              <p className="mb-3 text-xs text-muted-foreground">
                Which main topic page does this belong to? Choose <strong>Library</strong> if
                it should only live in the main articles library.
              </p>
              <div className="flex flex-wrap gap-2">
                {ARTICLE_CATEGORIES.map((c) => {
                  const current = form.category ?? "Library";
                  const isActive = current === c;
                  return (
                    <button
                      type="button"
                      key={c}
                      onClick={() => {
                        if (isActive) {
                          // Toggle off → fall back to Library (no topic page).
                          update("category", "Library");
                          update("topic_slug", null);
                        } else {
                          update("category", c);
                          update("topic_slug", CATEGORY_TO_TOPIC_SLUG[c] ?? null);
                        }
                      }}
                      className={cn(
                        "rounded-sm border px-3 py-1.5 text-xs uppercase tracking-widest transition-all",
                        isActive
                          ? "btn-royal border-0 text-burgundy-foreground hover:text-burgundy-foreground"
                          : "border-border bg-background text-foreground/70 hover:border-[hsl(var(--gold-rich))] hover:text-[hsl(var(--gold-rich))]",
                      )}
                    >
                      {c}
                    </button>
                  );
                })}
              </div>
            </div>


            {/* Group B — Writing type (how is it written) */}
            <div className="rounded-md border border-[hsl(var(--gold-rich)/0.4)] bg-[hsl(var(--gold-rich)/0.05)] p-4">
              <div className="mb-1 text-sm font-semibold">Writing type — סוג כתיבה</div>
              <p className="mb-3 text-xs text-muted-foreground">
                How is it written? Blog (short), Article (in-depth), or Story.
              </p>
              <div className="flex flex-wrap gap-2">
                {CONTENT_TYPES.map((c) => {
                  const isActive = (form.content_type ?? "article") === c.value;
                  return (
                    <button
                      type="button"
                      key={c.value}
                      onClick={() => update("content_type", c.value)}
                      className={cn(
                        "rounded-full border px-4 py-1.5 text-xs uppercase tracking-widest transition-all",
                        isActive
                          ? "border-[hsl(var(--gold-rich))] bg-[hsl(var(--gold-rich)/0.2)] text-[hsl(var(--gold-deep))]"
                          : "border-border bg-background text-foreground/70 hover:border-[hsl(var(--gold-rich))] hover:text-[hsl(var(--gold-rich))]",
                      )}
                    >
                      {c.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <Label htmlFor="editor_name">Editor name</Label>
              <Input
                id="editor_name"
                value={form.editor_name ?? ""}
                onChange={(e) => update("editor_name", e.target.value)}
                placeholder="e.g. Rabbi Y. Cohen"
                maxLength={150}
              />
              <p className="mt-1 text-xs text-muted-foreground">Shown as the editor byline on the article page.</p>
            </div>

            <div>
              <Label htmlFor="display_date">Display date</Label>
              <Input
                id="display_date"
                value={form.display_date ?? ""}
                onChange={(e) => update("display_date", e.target.value)}
                placeholder="e.g. Essay · Redemption & Messiah"
                maxLength={100}
              />
            </div>


            <div>
              <Label>Cover image</Label>
              <div className="mt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => setImageMode("url")}
                  className={`flex-1 rounded-sm border px-2 py-1 text-xs uppercase tracking-widest ${imageMode === "url" ? "border-accent text-accent" : "border-border text-muted-foreground"}`}
                >
                  URL
                </button>
                <button
                  type="button"
                  onClick={() => setImageMode("upload")}
                  className={`flex-1 rounded-sm border px-2 py-1 text-xs uppercase tracking-widest ${imageMode === "upload" ? "border-accent text-accent" : "border-border text-muted-foreground"}`}
                >
                  Upload
                </button>
              </div>
              {imageMode === "url" ? (
                <Input
                  className="mt-2"
                  value={form.image_url ?? ""}
                  onChange={(e) => update("image_url", e.target.value)}
                  placeholder="https://…"
                />
              ) : (
                <Input
                  type="file"
                  accept="image/*"
                  className="mt-2"
                  disabled={uploading}
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) onUploadImage(f);
                  }}
                />
              )}
              {form.image_url && (
                <img src={form.image_url} alt="Cover preview" className="mt-3 aspect-[4/3] w-full object-cover" />
              )}
              {uploading && <p className="mt-2 text-xs text-muted-foreground">Uploading…</p>}
              <div className="mt-3">
                <Label htmlFor="image_caption" className="text-xs">Caption under cover image</Label>
                <Input
                  id="image_caption"
                  className="mt-1"
                  value={form.image_caption ?? ""}
                  onChange={(e) => update("image_caption", e.target.value)}
                  placeholder="Optional caption shown below the cover image"
                  maxLength={300}
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <Label>Inline images</Label>
                <span className="text-xs text-muted-foreground">
                  {(form.additional_images ?? []).length}/{MAX_INLINE_IMAGES}
                </span>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                Click in the body where you want the image, then press "Insert into body". Up to {MAX_INLINE_IMAGES} images per article.
              </p>
              <Input
                type="file"
                accept="image/*"
                className="mt-2"
                disabled={uploading || (form.additional_images ?? []).length >= MAX_INLINE_IMAGES}
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) onUploadImage(f, "additional");
                  e.target.value = "";
                }}
              />
              {(form.additional_images ?? []).length > 0 && (
                <div className="mt-3 space-y-3">
                  {(form.additional_images ?? []).map((url) => {
                    const cap = imageCaptions[url] ?? "";
                    const pos = imagePositions[url] ?? "center";
                    return (
                      <div key={url} className="rounded-sm border border-border p-2">
                        <div className="flex gap-2">
                          <img src={url} alt="" className="h-20 w-20 flex-shrink-0 object-cover rounded-sm" />
                          <div className="flex-1 space-y-2">
                            <Input
                              value={cap}
                              onChange={(e) =>
                                setImageCaptions((m) => ({ ...m, [url]: e.target.value }))
                              }
                              placeholder="Caption (optional)"
                              maxLength={300}
                              className="text-xs"
                            />
                            <div className="flex gap-1">
                              {(["left", "center", "right"] as const).map((p) => (
                                <button
                                  key={p}
                                  type="button"
                                  onClick={() => setImagePositions((m) => ({ ...m, [url]: p }))}
                                  className={`flex-1 rounded-sm border px-2 py-1 text-[10px] uppercase tracking-widest ${pos === p ? "border-accent text-accent" : "border-border text-muted-foreground"}`}
                                >
                                  {p}
                                </button>
                              ))}
                            </div>
                            <div className="flex gap-2">
                              <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                className="h-7 text-[10px] uppercase tracking-widest"
                                onClick={() => insertImageIntoBody(url, cap, pos)}
                              >
                                Insert into body
                              </Button>
                              <Button
                                type="button"
                                size="sm"
                                variant="ghost"
                                className="h-7 text-[10px] uppercase tracking-widest text-muted-foreground"
                                onClick={() => removeAdditionalImage(url)}
                              >
                                Remove
                              </Button>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div>
              <button
                type="button"
                onClick={() => setShowArchive((v) => !v)}
                className="flex w-full items-center justify-between text-left"
              >
                <Label className="cursor-pointer">Archive images ({ARCHIVE_IMAGES.length})</Label>
                <span className="text-xs uppercase tracking-widest text-accent">
                  {showArchive ? "Hide" : "Show"}
                </span>
              </button>
              <p className="mt-1 text-xs text-muted-foreground">
                Old article images. Click in the body where you want the image, set caption/position, then press Insert.
              </p>
              {showArchive && (
                <div className="mt-3 max-h-96 space-y-3 overflow-y-auto rounded-sm border border-border p-2">
                  {ARCHIVE_IMAGES.map(({ url, label }) => {
                    const cap = archiveCaptions[url] ?? "";
                    const pos = archivePositions[url] ?? "center";
                    return (
                      <div key={url} className="rounded-sm border border-border p-2">
                        <div className="flex gap-2">
                          <img src={url} alt={label} className="h-20 w-20 flex-shrink-0 rounded-sm object-cover" loading="lazy" />
                          <div className="flex-1 space-y-2">
                            <p className="text-[11px] font-medium text-foreground/80">{label}</p>
                            <Input
                              value={cap}
                              onChange={(e) =>
                                setArchiveCaptions((m) => ({ ...m, [url]: e.target.value }))
                              }
                              placeholder="Caption (optional)"
                              maxLength={300}
                              className="text-xs"
                            />
                            <div className="flex gap-1">
                              {(["left", "center", "right"] as const).map((p) => (
                                <button
                                  key={p}
                                  type="button"
                                  onClick={() => setArchivePositions((m) => ({ ...m, [url]: p }))}
                                  className={`flex-1 rounded-sm border px-2 py-1 text-[10px] uppercase tracking-widest ${pos === p ? "border-accent text-accent" : "border-border text-muted-foreground"}`}
                                >
                                  {p}
                                </button>
                              ))}
                            </div>
                            <div className="flex gap-1">
                              <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                className="h-7 flex-1 text-[10px] uppercase tracking-widest"
                                onClick={() => insertImageIntoBody(url, cap, pos)}
                              >
                                Insert in body
                              </Button>
                              <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                className="h-7 flex-1 text-[10px] uppercase tracking-widest"
                                onClick={() => {
                                  update("image_url", url);
                                  if (cap) update("image_caption", cap);
                                  toast({ title: "Set as cover image" });
                                }}
                              >
                                Set as cover
                              </Button>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>




          </aside>
        </form>
      </section>
    </>
  );
};

export default AdminArticleEdit;
