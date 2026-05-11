import { corsHeaders } from "https://esm.sh/@supabase/supabase-js@2.95.0/cors";
import { z } from "https://esm.sh/zod@3.23.8";
import { type StripeEnv, createStripeClient } from "../_shared/stripe.ts";

const BodySchema = z.object({
  mode: z.enum(["one_time", "monthly"]),
  amountInCents: z.number().int().min(500).max(10000000).optional(),
  priceId: z.string().regex(/^[a-zA-Z0-9_-]+$/).optional(),
  currency: z.enum(["ils", "usd"]),
  donorEmail: z.string().email().max(255).optional(),
  donorName: z.string().trim().min(1).max(100).optional(),
  returnUrl: z.string().url(),
  environment: z.enum(["sandbox", "live"]),
});

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  try {
    const json = await req.json();
    const parsed = BodySchema.safeParse(json);
    if (!parsed.success) {
      return new Response(JSON.stringify({ error: parsed.error.flatten().fieldErrors }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const { mode, amountInCents, priceId, currency, donorEmail, donorName, returnUrl, environment } = parsed.data;
    const env = environment as StripeEnv;
    const stripe = createStripeClient(env);

    let sessionPayload: any = {
      mode: mode === "monthly" ? "subscription" : "payment",
      ui_mode: "embedded_page",
      return_url: returnUrl,
      ...(donorEmail && { customer_email: donorEmail }),
      metadata: {
        type: "donation",
        ...(donorEmail && { donor_email: donorEmail }),
        ...(donorName && { donor_name: donorName }),
      },
    };

    if (mode === "monthly") {
      if (!priceId) throw new Error("priceId required for monthly donations");
      const prices = await stripe.prices.list({ lookup_keys: [priceId] });
      if (!prices.data.length) throw new Error("Price not found");
      sessionPayload.line_items = [{ price: prices.data[0].id, quantity: 1 }];
      sessionPayload.subscription_data = {
        metadata: {
          type: "donation",
          ...(donorEmail && { donor_email: donorEmail }),
          ...(donorName && { donor_name: donorName }),
        },
      };
    } else {
      if (!amountInCents) throw new Error("amountInCents required for one-time donations");
      sessionPayload.line_items = [{
        price_data: {
          currency,
          product_data: { name: currency === "ils" ? "תרומה" : "Donation" },
          unit_amount: amountInCents,
        },
        quantity: 1,
      }];
    }

    const session = await stripe.checkout.sessions.create(sessionPayload);

    return new Response(JSON.stringify({ clientSecret: session.client_secret }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (e) {
    console.error("create-donation-checkout error:", e);
    return new Response(JSON.stringify({ error: (e as Error).message }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
