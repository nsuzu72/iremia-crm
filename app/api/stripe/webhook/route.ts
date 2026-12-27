import Stripe from "stripe";
import { revalidatePath } from "next/cache";
import { supabaseAdmin } from "@/lib/supabase/admin";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

export async function POST(req: Request) {
  const sig = req.headers.get("stripe-signature")!;
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(
      await req.text(), sig, process.env.STRIPE_WEBHOOK_SECRET!,
    );
  } catch {
    return new Response("bad signature", { status: 400 });
  }

  if (event.type === "invoice.paid" ||
      event.type === "customer.subscription.updated") {
    const obj = event.data.object as any;
    const sub = event.type === "customer.subscription.updated"
      ? obj
      : obj.subscription
        ? await stripe.subscriptions.retrieve(obj.subscription)
        : null;

    if (sub) {
      const periodEnd = new Date(sub.current_period_end * 1000);
      await supabaseAdmin.from("stripe_customers")
        .update({
          current_period_end: periodEnd,
          stripe_subscription_id: sub.id,
        })
        .eq("stripe_customer_id", sub.customer);
      revalidatePath("/app/settings"); // client's Next Billing Date card
    }
  }

  return Response.json({ received: true });
}