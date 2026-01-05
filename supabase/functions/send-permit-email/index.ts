import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import { SMTPClient } from "https://deno.land/x/denomailer@1.6.0/mod.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const body = await req.json();
    const { permitId, email, test, sendConfirmation } = body;

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const { data: settings } = await supabase
      .from("settings")
      .select("*")
      .in("key", ["smtp_host", "smtp_port", "smtp_user", "smtp_password", "from_email", "from_name"]);

    if (!settings || settings.length === 0) {
      throw new Error("SMTP settings not configured");
    }

    const smtpConfig: any = {};
    settings.forEach((s: any) => {
      smtpConfig[s.key] = s.value;
    });

    if (!smtpConfig.smtp_host || !smtpConfig.smtp_user || !smtpConfig.smtp_password) {
      throw new Error("SMTP settings incomplete");
    }

    if (test && email) {
      const client = new SMTPClient({
        connection: {
          hostname: smtpConfig.smtp_host,
          port: parseInt(smtpConfig.smtp_port || "465"),
          tls: true,
          auth: {
            username: smtpConfig.smtp_user,
            password: smtpConfig.smtp_password,
          },
        },
      });

      await client.send({
        from: `${smtpConfig.from_name} <${smtpConfig.from_email}>`,
        to: email,
        subject: "Test Email - Visclub De Leemkuilen",
        content: "Dit is een test email. Als je deze ontvangt, werkt je email configuratie correct!",
        html: `<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;"><h2 style="color: #228B22;">Test Email</h2><p>Dit is een test email van Visclub De Leemkuilen Bree.</p><p>Als je deze email ontvangt, werkt je email configuratie correct!</p></div>`,
      });

      await client.close();

      return new Response(
        JSON.stringify({ success: true, message: "Test email sent" }),
        {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const { data: permit, error: permitError } = await supabase
      .from("permits")
      .select("*, payment_batches(batch_reference, total_amount)")
      .eq("id", permitId)
      .single();

    if (permitError || !permit) {
      throw new Error("Permit not found");
    }

    const { data: bankSettings } = await supabase
      .from("settings")
      .select("*")
      .in("key", ["bank_account", "bank_name", "account_holder"]);

    const bankConfig: any = {};
    bankSettings?.forEach((s: any) => {
      bankConfig[s.key] = s.value;
    });

    const client = new SMTPClient({
      connection: {
        hostname: smtpConfig.smtp_host,
        port: parseInt(smtpConfig.smtp_port || "465"),
        tls: true,
        auth: {
          username: smtpConfig.smtp_user,
          password: smtpConfig.smtp_password,
        },
      },
    });

    if (sendConfirmation || permit.payment_status === 'paid') {
      const pdfUrl = `${supabaseUrl}/functions/v1/generate-permit-pdf?permitId=${permit.id}`;
      const imageUrl = `${supabaseUrl}/functions/v1/generate-permit-image?permitId=${permit.id}`;

      const pdfResponse = await fetch(pdfUrl, {
        headers: {
          'Authorization': `Bearer ${supabaseKey}`,
        },
      });

      const imageResponse = await fetch(imageUrl, {
        headers: {
          'Authorization': `Bearer ${supabaseKey}`,
        },
      });

      if (!pdfResponse.ok || !imageResponse.ok) {
        throw new Error('Failed to generate permit files');
      }

      const pdfBuffer = await pdfResponse.arrayBuffer();
      const imageBuffer = await imageResponse.arrayBuffer();

      const pdfBase64 = arrayBufferToBase64(pdfBuffer);
      const svgText = new TextDecoder().decode(imageBuffer);
      const svgBase64 = btoa(unescape(encodeURIComponent(svgText)));

      const pdfBucket = 'permit-pdfs';
      const imageBucket = 'permit-images';
      const fileName = `${permit.id}-${permit.sequence_number}.pdf`;
      const imageFileName = `${permit.id}-${permit.sequence_number}.svg`;

      await supabase.storage.from(pdfBucket).upload(fileName, pdfBuffer, {
        contentType: 'application/pdf',
        upsert: true,
      });

      await supabase.storage.from(imageBucket).upload(imageFileName, imageBuffer, {
        contentType: 'image/svg+xml',
        upsert: true,
      });

      const { data: pdfUrlData } = supabase.storage.from(pdfBucket).getPublicUrl(fileName);
      const { data: imageUrlData } = supabase.storage.from(imageBucket).getPublicUrl(imageFileName);

      await supabase
        .from('permits')
        .update({
          pdf_url: pdfUrlData.publicUrl,
          image_url: imageUrlData.publicUrl,
        })
        .eq('id', permit.id);

      const permitTypeLabel = 
        permit.permit_type === 'yearly_adult' ? 'Jaarvergunning Volwassenen' :
        permit.permit_type === 'yearly_youth' ? 'Jaarvergunning Jeugd' :
        permit.permit_type === 'daily_adult' ? 'Dagvergunning Volwassenen' :
        'Dagvergunning Jeugd';

      const sequenceNum = String(permit.sequence_number).padStart(4, '0');

      const html = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #228B22;">Betaling Ontvangen - Vergunning Geactiveerd</h2>
          <p>Beste ${permit.last_name} ${permit.first_name},</p>
          <p>Uw betaling is succesvol ontvangen en verwerkt. Uw visvergunning is nu actief!</p>

          <div style="background-color: #d4edda; padding: 20px; border-radius: 5px; margin: 20px 0; border-left: 4px solid #28a745;">
            <h3 style="margin-top: 0; color: #155724;">Vergunning Details</h3>
            <p><strong>Naam:</strong> ${permit.last_name} ${permit.first_name}</p>
            <p><strong>Type:</strong> ${permitTypeLabel}</p>
            <p><strong>Vergunningsnummer:</strong> ${sequenceNum}</p>
            <p><strong>Bedrag:</strong> €${permit.price.toFixed(2)}</p>
          </div>

          <p>In de bijlage vindt u uw vergunning als PDF en als afbeelding. Hieronder ziet u ook een voorbeeld van uw vergunning:</p>

          <div style="margin: 20px 0; text-align: center;">
            <img src="data:image/svg+xml;base64,${svgBase64}" alt="Vergunning" style="max-width: 100%; height: auto; border: 2px solid #228B22;" />
          </div>

          <p style="margin-top: 30px;">Veel visplezier!<br/>Visclub De Leemkuilen Bree</p>
        </div>
      `;

      await client.send({
        from: `${smtpConfig.from_name} <${smtpConfig.from_email}>`,
        to: permit.email,
        subject: "Betaling Ontvangen - Uw Vergunning is Actief",
        content: `Beste ${permit.last_name} ${permit.first_name}, uw betaling is ontvangen. In de bijlage vindt u uw vergunning.`,
        html: html,
        attachments: [
          {
            filename: `vergunning-${sequenceNum}.pdf`,
            content: pdfBase64,
            contentType: 'application/pdf',
            encoding: 'base64',
          },
          {
            filename: `vergunning-${sequenceNum}.svg`,
            content: svgBase64,
            contentType: 'image/svg+xml',
            encoding: 'base64',
          },
        ],
      });
    } else {
      const batchReference = permit.payment_batches?.batch_reference || permit.payment_reference;
      const totalAmount = permit.payment_batches?.total_amount || permit.price;

      const html = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #228B22;">Vergunning - Betaling Vereist</h2>
          <p>Beste ${permit.last_name} ${permit.first_name},</p>
          <p>Uw visvergunning is aangemaakt. Om uw vergunning te activeren, gelieve het bedrag over te schrijven.</p>

          <div style="background-color: #f5f5f5; padding: 20px; border-radius: 5px; margin: 20px 0;">
            <h3 style="margin-top: 0;">Betaalgegevens</h3>
            <p><strong>Rekeningnummer:</strong> ${bankConfig.bank_account || "BE76 9792 2462 2295"}</p>
            <p><strong>Begunstigde:</strong> ${bankConfig.account_holder || "Visclub De Leemkuilen Bree"}</p>
            <p><strong>Bank:</strong> ${bankConfig.bank_name || "Argenta"}</p>
            <p><strong>Bedrag:</strong> €${parseFloat(totalAmount).toFixed(2)}</p>
            <p><strong>Mededeling:</strong> <span style="font-family: monospace; font-size: 16px; background: #ffeb3b; padding: 2px 8px;">${batchReference}</span></p>
          </div>

          <div style="background-color: #fff3cd; padding: 15px; border-left: 4px solid #ffc107; margin: 20px 0;">
            <p style="margin: 0;"><strong>Belangrijk:</strong> Gebruik de exacte mededeling. Dit is essentieel voor het verwerken van uw betaling.</p>
          </div>

          <p>Zodra uw betaling is verwerkt (meestal binnen 1-2 werkdagen), ontvangt u een bevestigingsmail met uw vergunning.</p>

          <p style="margin-top: 30px;">Met vriendelijke groet,<br/>Visclub De Leemkuilen Bree</p>
        </div>
      `;

      await client.send({
        from: `${smtpConfig.from_name} <${smtpConfig.from_email}>`,
        to: permit.email,
        subject: "Visvergunning - Betaling Vereist",
        content: `Beste ${permit.last_name} ${permit.first_name}, uw vergunning is aangemaakt. Gelieve €${parseFloat(totalAmount).toFixed(2)} over te schrijven met mededeling ${batchReference}.`,
        html: html,
      });
    }

    await client.close();

    return new Response(
      JSON.stringify({ success: true }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("Error sending email:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});