import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

const PERMIT_LABELS: Record<string, string> = {
  yearly_adult: "Jaarvergunning Volwassenen",
  yearly_youth: "Jaarvergunning Jeugd",
  daily_adult: "Dagvergunning Volwassenen",
  daily_youth: "Dagvergunning Jeugd",
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const url = new URL(req.url);
    const permitId = url.searchParams.get("permitId");

    if (!permitId) {
      return new Response(
        JSON.stringify({ error: "Permit ID required" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const { data: permit, error } = await supabase
      .from("permits")
      .select("*")
      .eq("id", permitId)
      .maybeSingle();

    if (error || !permit) {
      return new Response(
        JSON.stringify({ error: "Permit not found" }),
        {
          status: 404,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const width = 800;
    const height = 380;

    const birthDate = new Date(permit.birth_date).toLocaleDateString("nl-BE");
    const fullAddress = `${permit.street} ${permit.house_number}, ${permit.postal_code} ${permit.city}`;

    let validityText = "";
    if (permit.permit_type.startsWith("yearly")) {
      const validYear = permit.valid_year || new Date(permit.created_at).getFullYear();
      validityText = `01/01/${validYear} - 31/12/${validYear}`;
    } else {
      const issueDate = new Date(permit.created_at).toLocaleDateString("nl-BE");
      validityText = issueDate;
    }

    const permitLabel = PERMIT_LABELS[permit.permit_type] || "Vergunning";
    const sequenceNumber = String(permit.sequence_number).padStart(4, "0");
    const status = permit.payment_status === "paid" ? "Betaald" : "In behandeling";

    const svgImage = `<?xml version="1.0" encoding="UTF-8"?>
<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
  <rect width="${width}" height="${height}" fill="#ffffff"/>

  <rect width="${width}" height="80" fill="#228B22"/>

  <text x="${width/2}" y="50" font-family="Arial, sans-serif" font-size="32" font-weight="bold" fill="#ffffff" text-anchor="middle">
    Visclub De Leemkuilen Bree
  </text>

  <text x="${width/2}" y="120" font-family="Arial, sans-serif" font-size="28" font-weight="bold" fill="#000000" text-anchor="middle">
    ${permitLabel}
  </text>

  <rect x="50" y="140" width="${width-100}" height="40" fill="#f0f0f0"/>

  <text x="${width/2}" y="166" font-family="Arial, sans-serif" font-size="20" font-weight="bold" fill="#000000" text-anchor="middle">
    Vergunningsnummer: ${sequenceNumber}
  </text>

  <text x="60" y="220" font-family="Arial, sans-serif" font-size="16" font-weight="bold" fill="#000000">Naam:</text>
  <text x="200" y="220" font-family="Arial, sans-serif" font-size="16" fill="#000000">${permit.last_name} ${permit.first_name}</text>

  <text x="480" y="220" font-family="Arial, sans-serif" font-size="16" font-weight="bold" fill="#000000">Geboortedatum:</text>
  <text x="620" y="220" font-family="Arial, sans-serif" font-size="16" fill="#000000">${birthDate}</text>

  <text x="60" y="255" font-family="Arial, sans-serif" font-size="16" font-weight="bold" fill="#000000">Adres:</text>
  <text x="200" y="255" font-family="Arial, sans-serif" font-size="16" fill="#000000">${fullAddress}</text>

  <text x="60" y="290" font-family="Arial, sans-serif" font-size="16" font-weight="bold" fill="#000000">Geldig:</text>
  <text x="200" y="290" font-family="Arial, sans-serif" font-size="16" fill="#000000">${validityText}</text>

  <text x="480" y="290" font-family="Arial, sans-serif" font-size="16" font-weight="bold" fill="#000000">Prijs:</text>
  <text x="620" y="290" font-family="Arial, sans-serif" font-size="16" fill="#000000">€${permit.price}</text>

  <text x="60" y="325" font-family="Arial, sans-serif" font-size="16" font-weight="bold" fill="#000000">Status:</text>
  <text x="200" y="325" font-family="Arial, sans-serif" font-size="16" fill="#000000">${status}</text>

  <text x="${width/2}" y="360" font-family="Arial, sans-serif" font-size="12" fill="#666666" text-anchor="middle">
    Deze vergunning is persoonlijk en niet overdraagbaar.
  </text>
</svg>`;

    const encoder = new TextEncoder();
    const svgBuffer = encoder.encode(svgImage);

    const filename = `vergunning-${permit.first_name}-${permit.last_name}.svg`.replace(/\s+/g, "-");

    return new Response(svgBuffer, {
      status: 200,
      headers: {
        ...corsHeaders,
        "Content-Type": "image/svg+xml",
        "Content-Disposition": `inline; filename=\"${filename}\"`,
      },
    });
  } catch (error) {
    console.error("Error generating image:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});