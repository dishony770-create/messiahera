import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { createClient } from "npm:@supabase/supabase-js@2";
import {
  generateEmbeddings,
  GatewayError,
} from "npm:@lovable.dev/ai-gateway@0.1.14";
import { z } from "npm:zod@3";
import { sendFeatureEmail } from "../_shared/send-feature-email.ts";
import { acceptableMatch, COMMENT_STATUS, mayManage, maySaveAnswer, publicAnswer, questionLanguage } from "./rules.ts";
import starter from "./starter.json" with { type: "json" };
const question = z.string().trim().min(5).max(500);
const input = z.discriminatedUnion("action", [
  z.object({ action: z.literal("search"), question, source: z.enum(["geula_ai", "popular_chip"]).default("geula_ai"), lang: z.enum(["en", "he", "fr"]).optional() }),
  z.object({
    action: z.literal("submit"),
    question,
    lang: z.enum(["en", "he", "fr"]).optional(),
    name: z.string().trim().min(1).max(100),
    email: z.string().email().max(254),
    website: z.string().max(100).default(""),
  }),
  z.object({
    action: z.literal("comment"),
    item_id: z.string().uuid(),
    parent_id: z.string().uuid().nullable().default(null),
    name: z.string().trim().min(1).max(100),
    body: z.string().trim().min(1).max(2000),
    website: z.string().max(100).default(""),
  }),
  z.object({
    action: z.literal("answer"),
    id: z.string().uuid(),
    answer: z.string().trim().min(1).max(30000),
    publish: z.boolean(),
    source: z.string().max(2000).default(""),
  }),
  z.object({
    action: z.literal("moderate"),
    id: z.string().uuid(),
    status: z.enum(["approved", "rejected"]),
  }),
  z.object({
    action: z.literal("save"),
    id: z.string().uuid().optional(),
    question,
    answer: z.string().trim().max(30000),
    source: z.string().max(2000).default(""),
    published: z.boolean(),
    seo_title: z.string().max(1000).nullable().optional(),
    short_title: z.string().max(1000).nullable().optional(),
    meta_description: z.string().max(3000).nullable().optional(),
    og_image: z.string().url().max(3000).nullable().optional(),
    group_id: z.string().uuid().optional(),
    analytics_topic: z.enum(["moshiach","laws","rebbe","science","purpose","prayer","770","other"]).nullable().optional(),
    analytics_format: z.enum(["story","essay","qa","video"]).nullable().optional(),
    analytics_tone: z.enum(["practical","inspirational","scholarly"]).nullable().optional(),
  }),
  z.object({ action: z.literal("metadata"), id: z.string().uuid(), seo_title: z.string().max(1000).nullable(), short_title: z.string().max(1000).nullable(), meta_description: z.string().max(3000).nullable(), og_image: z.string().url().max(3000).nullable() }),
  z.object({ action: z.literal("seed") }),
  z.object({ action: z.literal("delete_submission"), id: z.string().uuid() }),
  z.object({
    action: z.literal("private"),
    id: z.string().uuid(),
    token: z.string().uuid(),
  }),
]);
const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
async function embed(text: string) {
  const result = await generateEmbeddings({
    model: "google/gemini-embedding-2",
    input: text,
  });
  const v = result.data[0]?.embedding;
  if (!Array.isArray(v) || !v.length || !v.every(Number.isFinite))
    throw new Error("Invalid embedding");
  return v;
}
Deno.serve(async (req) => {
  if (req.method === "OPTIONS")
    return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  try {
    const parsed = input.safeParse(await req.json().catch(() => null));
    if (!parsed.success)
      return json({ error: "Please check the fields and try again." }, 400);
    const d = parsed.data;
    const url = Deno.env.get("SUPABASE_URL"),
      key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!url || !key) return json({ error: "Service unavailable" }, 503);
    const db = createClient(url, key, { auth: { persistSession: false } });
    const check = (error: unknown) => {
      if (error) { console.error("Q&A database failure", typeof error === "object" && error && "code" in error ? String(error.code) : "unknown"); throw new Error("Database request failed"); }
    };
    const manage = ["answer", "moderate", "save", "metadata", "seed", "delete_submission"].includes(d.action);
    if (manage) {
      const token = req.headers
        .get("Authorization")
        ?.replace(/^Bearer\s+/i, "");
      if (!token) return json({ error: "Sign in required" }, 401);
      const {
        data: { user },
        error,
      } = await db.auth.getUser(token);
      if (error || !user) return json({ error: "Sign in required" }, 401);
      const caller = createClient(url, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: `Bearer ${token}` } }, auth: { persistSession: false } });
      const perm = await caller.rpc("has_permission", {
        _user_id: user.id,
        _key: "inbox",
      });
      if (
        perm.error ||
        !mayManage(!!user.email_confirmed_at, perm.data === true)
      )
        return json({ error: "Q&A administrator access required" }, 403);
    } else {
      const ip =
        req.headers.get("cf-connecting-ip")?.trim() ||
        req.headers.get("x-forwarded-for")?.split(",").pop()?.trim() || "unknown";
      const hash = await crypto.subtle.digest(
        "SHA-256",
        new TextEncoder().encode(ip),
      );
      const identity = Array.from(new Uint8Array(hash))
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");
      const rate = await db.rpc("qa_allow_request", {
        _key: `${d.action}:${identity}`,
        _limit: d.action === "search" ? 40 : 10,
      });
      check(rate.error);
      if (!rate.data)
        return json(
          { error: "Too many requests. Please try again later." },
          429,
        );
    }
    if (d.action === "private") {
      const r = await db
        .from("qa_submissions")
        .select("question,answer,status")
        .eq("id", d.id)
        .eq("access_token", d.token)
        .maybeSingle();
      check(r.error);
      return r.data ? json(r.data) : json({ error: "Answer not found" }, 404);
    }
    if (d.action === "search") {
      const logged = await db
        .from("qa_searches")
        .insert({ question: d.question, source: d.source, lang: d.lang ?? questionLanguage(d.question) })
        .select("id")
        .single();
      check(logged.error);
      const exact = await db
        .from("qa_items")
        .select("id,slug,question,answer,source,source_path,seo_title,short_title,meta_description,og_image")
        .eq("published", true)
        .ilike("question", d.question.replace(/[%_]/g, ""))
        .limit(1);
      check(exact.error);
      let match = exact.data?.[0];
      if (!match) {
        const available = await db
          .from("qa_items")
          .select("id")
          .eq("published", true)
          .not("embedding", "is", null)
          .limit(1);
        check(available.error);
        if (available.data?.length) {
          const v = await embed(d.question);
          const ranked = await db.rpc("qa_match", { _vector: v });
          check(ranked.error);
          const best = ranked.data?.[0];
          if (
            best &&
            acceptableMatch(best.score, ranked.data?.[1]?.score ?? 0)
          ) {
            const item = await db
              .from("qa_items")
              .select("id,slug,question,answer,source,source_path,seo_title,short_title,meta_description,og_image")
              .eq("id", best.id)
              .eq("published", true)
              .single();
            check(item.error);
            match = item.data;
          }
        }
      }
      if (match) {
        const counted = await db.rpc("qa_count_search", { _id: match.id });
        check(counted.error);
        const updated = await db
          .from("qa_searches")
          .update({ matched_id: match.id })
          .eq("id", logged.data.id);
        check(updated.error);
      }
      return json({ item: match ?? null });
    }
    if (d.action === "submit") {
      if (d.website) return json({ error: "Invalid submission" }, 400);
      const r = await db
        .from("qa_submissions")
        .insert({ question: d.question, name: d.name, email: d.email, lang: d.lang ?? questionLanguage(d.question) })
        .select("id")
        .single();
      check(r.error);
      // No email here: the address is unverified, so sending would let anyone mail strangers.
      return json({ saved: true });
    }
    if (d.action === "comment") {
      if (d.website) return json({ error: "Invalid comment" }, 400);
      const item = await db
        .from("qa_items")
        .select("id")
        .eq("id", d.item_id)
        .eq("published", true)
        .maybeSingle();
      check(item.error);
      if (!item.data) return json({ error: "Question not found" }, 404);
      if (d.parent_id) {
        const parent = await db
          .from("qa_comments")
          .select("id")
          .eq("id", d.parent_id)
          .eq("item_id", d.item_id)
          .eq("status", "approved")
          .maybeSingle();
        check(parent.error);
        if (!parent.data) return json({ error: "Reply not available" }, 400);
      }
      const r = await db
        .from("qa_comments")
        .insert({
          item_id: d.item_id,
          parent_id: d.parent_id,
          name: d.name,
          body: d.body,
          status: COMMENT_STATUS,
        });
      check(r.error);
      return json({ saved: true, status: COMMENT_STATUS });
    }
    if (d.action === "moderate") {
      const r = await db
        .from("qa_comments")
        .update({ status: d.status })
        .eq("id", d.id);
      check(r.error);
      return json({ saved: true });
    }
    if (d.action === "seed") {
      for (const s of starter) {
        const found = await db
          .from("qa_items")
          .select("id")
          .eq("question", s.question)
          .limit(1);
        check(found.error);
        if (!found.data?.length) {
          const embedding = await embed(`${s.question}\n${s.answer}`);
          const r = await db
            .from("qa_items")
            .insert({ ...s, published: true, embedding });
          check(r.error);
        }
      }
      return json({ saved: true });
    }
    if (d.action === "metadata") {
      const {error} = await db.from("qa_items").update({seo_title:d.seo_title,short_title:d.short_title,meta_description:d.meta_description,og_image:d.og_image}).eq("id",d.id).select("id").single();
      check(error);return json({saved:true});
    }
    if (d.action === "save") {
      if (!maySaveAnswer(d.published, d.answer)) return json({ error: "A published answer cannot be empty." }, 400);
      if (d.group_id && !d.id) {
        const draft = await db.rpc("question_log_create_draft", { _group: d.group_id });
        check(draft.error);
        return json({ saved: true, id: draft.data });
      }
      const embedding = d.answer ? await embed(`${d.question}\n${d.answer}`) : null;
      const data = {
        ...Object.fromEntries(["seo_title","short_title","meta_description","og_image"].filter(k=>d[k]!==undefined).map(k=>[k,d[k]])),
        question: d.question, answer: d.answer, source: d.source, published: d.published, embedding,
        ...(d.analytics_topic !== undefined ? { analytics_topic: d.analytics_topic } : {}),
        ...(d.analytics_format !== undefined ? { analytics_format: d.analytics_format } : {}),
        ...(d.analytics_tone !== undefined ? { analytics_tone: d.analytics_tone } : {}),
      };
      const r = d.id
        ? await db.from("qa_items").update(data).eq("id", d.id).select("id").single()
        : await db.from("qa_items").insert(data).select("id").single();
      check(r.error);
      if (d.group_id) {
        const linked = await db.rpc("question_log_link_draft", { _group: d.group_id, _item: r.data.id });
        check(linked.error);
      }
      return json({ saved: true, id: r.data.id });
    }
    if (d.action === "delete_submission") {
      const r = await db.from("qa_submissions").delete().eq("id", d.id);
      check(r.error);
      return json({ deleted: true });
    }
    if (d.action === "answer") {
      const r = await db
        .from("qa_submissions")
        .select("*")
        .eq("id", d.id)
        .single();
      check(r.error);
      const submission = r.data;
      if (!submission) return json({ error: "Question not found" }, 404);
      if (submission.status === "pending") {
        const publicItem = publicAnswer(d.publish, submission.question, d.answer);
        const embedding = publicItem ? await embed(`${publicItem.question}\n${publicItem.answer}`) : [];
        const saved = await db.rpc("qa_record_answer", {
          _id: d.id, _answer: d.answer, _publish: d.publish,
          _source: d.source, _embedding: embedding,
        });
        check(saved.error);
      }
      const answered = await db
        .from("qa_submissions")
        .select("*")
        .eq("id", d.id)
        .single();
      check(answered.error);
      const a = answered.data;
      if (!a?.answer) throw new Error("Answer not saved");
      const linked = a.item_id
        ? await db.from("qa_items").select("slug").eq("id", a.item_id).maybeSingle()
        : null;
      const link = linked?.data?.slug
        ? `https://messiahera.com/qa/${linked.data.slug}`
        : `https://messiahera.com/qa?submission=${a.id}&token=${a.access_token}`;
      const sent = await sendFeatureEmail("qa-answer", a.email, {
        templateData: {
          name: a.name,
          question: a.question,
          answer: a.answer,
          link,
        },
        idempotencyKey: `qa-answer-${a.id}`,
      });
      return json({ saved: true, email: sent.sent ? "sent" : "suppressed" });
    }
    return json({ error: "Invalid request" }, 400);
  } catch (error) {
    if (error instanceof GatewayError) {
      console.error("Q&A gateway failure", error.code);
      return json(
        {
          error:
            "Smart search is temporarily unavailable. Please try again later or ask the rabbi.",
        },
        503,
      );
    }
    console.error("Q&A request failed");
    return json(
      {
        error:
          "Could not complete the request. Your answer may already be saved; please refresh before trying again.",
      },
      500,
    );
  }
});
