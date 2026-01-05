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
    const { batchId, redirectBaseUrl } = await req.json();

    if (!batchId) {
      throw new Error("Batch ID is required");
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
      throw new Error("Mollie niet geconfigureerd");
    }

    const mollieApiKey = mollieSettings.value;

    const { data: batch, error: batchError } = await supabase
      .from("payment_batches")
      .select("*, permits(*)")
      .eq("id", batchId)
      .single();

    if (batchError || !batch) {
      throw new Error("Batch niet gevonden");
    }

    const webhookUrl = `${supabaseUrl}/functions/v1/mollie-webhook`;
    const redirectUrl = `${redirectBaseUrl}/betaling/success?batchId=${batchId}`;

    const molliePayload = {
      amount: {
        currency: "EUR",
        value: batch.total_amount.toFixed(2),
      },
      description: `Vergunning(en) - ${batch.batch_reference}`,
      redirectUrl: redirectUrl,
      webhookUrl: webhookUrl,
      metadata: {
        batchId: batch.id,
        batchReference: batch.batch_reference,
      },
    };

    const mollieResponse = await fetch("https://api.mollie.com/v2/payments", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${mollieApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(molliePayload),
    });

    if (!mollieResponse.ok) {
      const errorData = await mollieResponse.json();
      console.error("Mollie error:", errorData);
      throw new Error(errorData.detail || "Fout bij aanmaken betaling");
    }

    const molliePayment = await mollieResponse.json();

    await supabase
      .from("payment_batches")
      .update({ 
        mollie_payment_id: molliePayment.id,
        status: 'pending'
      })
      .eq("id", batchId);

    await supabase
      .from("permits")
      .update({ 
        mollie_payment_id: molliePayment.id,
        payment_method: 'mollie'
      })
      .eq("payment_batch_id", batchId);

    return new Response(
      JSON.stringify({
        success: true,
        checkoutUrl: molliePayment._links.checkout.href,
        paymentId: molliePayment.id,
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("Error creating Mollie payment:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});