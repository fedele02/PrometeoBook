import type Stripe from "stripe";
import { repo } from "@/lib/data";
import { logError } from "@/lib/errors";
import { confirmPaid, expireUnpaid, isStripeEnabled, markRefunded, stripe } from "@/lib/payments";

/**
 * Stripe webhook: the caparra of the event bookings (README → "Caparra degli eventi con Stripe").
 * Events: checkout.session.completed (paid → booking confirmed), checkout.session.expired (never paid →
 * seats let go), charge.refunded (refund made from the Stripe Dashboard). Every request must carry a
 * valid Stripe-Signature; handling the same event twice changes nothing.
 */
export async function POST(req: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret || !isStripeEnabled()) return Response.json({ error: "webhook not configured" }, { status: 503 });

  // the signature covers the exact bytes received: read the raw text, parse after
  const raw = await req.text();
  let event: Stripe.Event;
  try {
    event = stripe().webhooks.constructEvent(raw, req.headers.get("stripe-signature") ?? "", secret);
  } catch {
    return Response.json({ error: "invalid signature" }, { status: 400 });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed":
      case "checkout.session.async_payment_succeeded":
        await confirmPaid(event.data.object);
        break;
      case "checkout.session.expired": {
        const id = event.data.object.metadata?.booking_id || event.data.object.client_reference_id;
        const b = id ? await repo().getBooking(id) : null;
        if (b) await expireUnpaid(b);
        break;
      }
      case "charge.refunded": {
        const charge = event.data.object;
        const pi = typeof charge.payment_intent === "string" ? charge.payment_intent : charge.payment_intent?.id;
        // only a full refund: the caparra is given back whole or not at all
        if (pi && charge.refunded) await markRefunded(pi);
        break;
      }
    }
  } catch (e) {
    // a non-2xx answer makes Stripe retry later
    await logError("Webhook Stripe non elaborato", e, { event: event.type, id: event.id });
    return Response.json({ error: "temporary failure" }, { status: 500 });
  }
  return Response.json({ received: true });
}

/** Lets you open the URL in a browser to check it is online. */
export function GET() {
  return new Response("Prometeo · webhook Stripe attivo", { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
