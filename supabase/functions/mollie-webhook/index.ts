import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const body = await req.formData();
    const paymentId = body.get("id");

    if (!paymentId) {
      throw new Error("Payment ID not provided");
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const { data: mollieSettings } = await supabase
      .from("settings")
      .select("value")
      .eq("key", "mollie_api_key")
      .maybeSingle();

    if (!mollieSettings || !mollieSettings.value) {
      throw new Error("Mollie not configured");
    }

    const mollieApiKey = mollieSettings.value;

    const mollieResponse = await fetch(`https://api.mollie.com/v2/payments/${paymentId}`, {
      headers: {
        "Authorization": `Bearer ${mollieApiKey}`,
      },
    });

    if (!mollieResponse.ok) {
      throw new Error("Failed to fetch payment from Mollie");
    }

    const payment = await mollieResponse.json();
    const batchId = payment.metadata?.batchId;

    if (!batchId) {
      console.error("No batch ID in payment metadata");
      return new Response(JSON.stringify({ success: false }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (payment.status === "paid") {
      await supabase
        .from("payment_batches")
        .update({ status: "paid" })
        .eq("id", batchId);

      const { data: permits } = await supabase
        .from("permits")
        .select("id, email")
        .eq("batch_id", batchId);

      if (permits && permits.length > 0) {
        for (const permit of permits) {
          try {
            await fetch(`${supabaseUrl}/functions/v1/send-permit-email`, {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${supabaseKey}`,
              },
              body: JSON.stringify({
                permitId: permit.id,
                sendConfirmation: true,
              }),
            });
          } catch (emailError) {
            console.error(`Failed to send email for permit ${permit.id}:`, emailError);
          }
        }
      }
    } else if (payment.status === "failed" || payment.status === "canceled" || payment.status === "expired") {
      await supabase
        .from("payment_batches")
        .update({ status: "pending" })
        .eq("id", batchId);
    }

    return new Response(
      JSON.stringify({ success: true }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("Webhook error:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});