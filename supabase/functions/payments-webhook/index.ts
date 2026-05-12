import { createClient } from "npm:@supabase/supabase-js@2";
import { type StripeEnv, verifyWebhook } from "../_shared/stripe.ts";

const ZERO_DECIMAL_CURRENCIES = new Set([
  "bif", "clp", "djf", "gnf", "jpy", "kmf", "krw", "mga",
  "pyg", "rwf", "ugx", "vnd", "vuv", "xaf", "xof", "xpf",
]);
const THREE_DECIMAL_CURRENCIES = new Set(["bhd", "jod", "kwd", "omr", "tnd"]);

function toMajorUnit(amount: number | null | undefined, currency: string): number {
  const value = amount ?? 0;
  const c = (currency ?? "").toLowerCase();
  if (ZERO_DECIMAL_CURRENCIES.has(c)) return value;
  if (THREE_DECIMAL_CURRENCIES.has(c)) return value / 1000;
  return value / 100;
}

let _supabase: ReturnType<typeof createClient> | null = null;
function getSupabase() {
  if (!_supabase) {
    _supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );
  }
  return _supabase;
}

async function handleCheckoutCompleted(session: any, env: StripeEnv) {
  // We only record one-time donations here; recurring ones are recorded
  // per-invoice via invoice.payment_succeeded so monthly renewals are tracked.
  if (session.mode !== "payment") return;
  if (session.metadata?.type !== "donation") return;
  if (session.payment_status !== "paid") return;

  const currency = session.currency ?? "usd";
  const amount = toMajorUnit(session.amount_total, currency);

  await getSupabase().from("donations").upsert(
    {
      stripe_session_id: session.id,
      stripe_payment_intent_id: session.payment_intent ?? null,
      stripe_customer_id: typeof session.customer === "string" ? session.customer : session.customer?.id ?? null,
      donor_email: session.customer_details?.email ?? session.customer_email ?? null,
      donor_name: session.metadata?.donor_name ?? session.customer_details?.name ?? null,
      amount,
      currency: currency.toLowerCase(),
      mode: "one_time",
      status: "succeeded",
      environment: env,
      metadata: session.metadata ?? {},
    },
    { onConflict: "stripe_session_id" },
  );
}

async function handleInvoicePaid(invoice: any, env: StripeEnv) {
  // Only record subscription invoices that originated from a donation flow.
  const sub = invoice.subscription_details ?? {};
  const subMeta = sub.metadata ?? {};
  if (subMeta.type !== "donation") return;

  const currency = invoice.currency ?? "usd";
  const amount = toMajorUnit(invoice.amount_paid, currency);

  await getSupabase().from("donations").upsert(
    {
      stripe_invoice_id: invoice.id,
      stripe_subscription_id:
        typeof invoice.subscription === "string"
          ? invoice.subscription
          : invoice.subscription?.id ?? null,
      stripe_customer_id:
        typeof invoice.customer === "string" ? invoice.customer : invoice.customer?.id ?? null,
      donor_email: invoice.customer_email ?? null,
      donor_name: subMeta.donor_name ?? invoice.customer_name ?? null,
      amount,
      currency: currency.toLowerCase(),
      mode: "monthly",
      status: "succeeded",
      environment: env,
      metadata: subMeta,
    },
    { onConflict: "stripe_invoice_id" },
  );
}

async function handleInvoiceFailed(invoice: any, env: StripeEnv) {
  const sub = invoice.subscription_details ?? {};
  const subMeta = sub.metadata ?? {};
  if (subMeta.type !== "donation") return;

  const currency = invoice.currency ?? "usd";
  const amount = toMajorUnit(invoice.amount_due, currency);

  await getSupabase().from("donations").upsert(
    {
      stripe_invoice_id: invoice.id,
      stripe_subscription_id:
        typeof invoice.subscription === "string"
          ? invoice.subscription
          : invoice.subscription?.id ?? null,
      stripe_customer_id:
        typeof invoice.customer === "string" ? invoice.customer : invoice.customer?.id ?? null,
      donor_email: invoice.customer_email ?? null,
      donor_name: subMeta.donor_name ?? null,
      amount,
      currency: currency.toLowerCase(),
      mode: "monthly",
      status: "failed",
      environment: env,
      metadata: subMeta,
    },
    { onConflict: "stripe_invoice_id" },
  );
}

async function handleChargeRefunded(charge: any, env: StripeEnv) {
  // Match by payment intent (one-time donations).
  if (!charge.payment_intent) return;
  await getSupabase()
    .from("donations")
    .update({ status: "refunded" })
    .eq("stripe_payment_intent_id", charge.payment_intent)
    .eq("environment", env);
}

async function handleSubscriptionCanceled(subscription: any, env: StripeEnv) {
  const subMeta = subscription.metadata ?? {};
  if (subMeta.type !== "donation") return;
  // Mark all invoices for this subscription as canceled (no future charges).
  await getSupabase()
    .from("donations")
    .update({ status: "canceled", metadata: { ...subMeta, canceled_at: new Date().toISOString() } })
    .eq("stripe_subscription_id", subscription.id)
    .eq("environment", env);
}

async function handleEvent(event: { type: string; data: { object: any } }, env: StripeEnv) {
  switch (event.type) {
    case "checkout.session.completed":
      await handleCheckoutCompleted(event.data.object, env);
      break;
    case "invoice.payment_succeeded":
    case "invoice.paid":
      await handleInvoicePaid(event.data.object, env);
      break;
    case "invoice.payment_failed":
      await handleInvoiceFailed(event.data.object, env);
      break;
    case "charge.refunded":
      await handleChargeRefunded(event.data.object, env);
      break;
    case "customer.subscription.deleted":
      await handleSubscriptionCanceled(event.data.object, env);
      break;
    default:
      console.log("Unhandled event:", event.type);
  }
}

Deno.serve(async (req) => {
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405 });
  }
  const rawEnv = new URL(req.url).searchParams.get("env");
  if (rawEnv !== "sandbox" && rawEnv !== "live") {
    console.error("Invalid env query parameter:", rawEnv);
    return new Response(JSON.stringify({ received: true, ignored: "invalid env" }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  }
  const env: StripeEnv = rawEnv;

  try {
    const event = await verifyWebhook(req, env);
    await handleEvent(event, env);
    return new Response(JSON.stringify({ received: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("Webhook error:", e);
    return new Response("Webhook error", { status: 400 });
  }
});
