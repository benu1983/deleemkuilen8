import { createClient } from 'npm:@supabase/supabase-js@2';
import { jsPDF } from 'npm:jspdf@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
};

const PERMIT_LABELS: Record<string, string> = {
  yearly_adult: 'Jaarvergunning Volwassenen',
  yearly_youth: 'Jaarvergunning Jeugd',
  daily_adult: 'Dagvergunning Volwassenen',
  daily_youth: 'Dagvergunning Jeugd',
};

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const url = new URL(req.url);
    const permitId = url.searchParams.get('permitId');

    if (!permitId) {
      return new Response(
        JSON.stringify({ error: 'Permit ID required' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    const { data: permit, error } = await supabase
      .from('permits')
      .select('*')
      .eq('id', permitId)
      .maybeSingle();

    if (error || !permit) {
      return new Response(
        JSON.stringify({ error: 'Permit not found' }),
        {
          status: 404,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    const doc = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: [210, 99]
    });

    doc.setFillColor(34, 139, 34);
    doc.rect(0, 0, 210, 22, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(18);
    doc.setFont(undefined, 'bold');
    doc.text('Visclub De Leemkuilen Bree', 105, 13, { align: 'center' });

    doc.setTextColor(0, 0, 0);
    doc.setFontSize(15);
    doc.setFont(undefined, 'bold');
    doc.text(PERMIT_LABELS[permit.permit_type] || 'Vergunning', 105, 32, { align: 'center' });

    doc.setFillColor(240, 240, 240);
    doc.rect(15, 38, 180, 9, 'F');
    doc.setFontSize(11);
    doc.setFont(undefined, 'bold');
    doc.text(`Vergunningsnummer: ${String(permit.sequence_number).padStart(4, '0')}`, 105, 43.5, { align: 'center' });

    doc.setFont(undefined, 'normal');
    doc.setFontSize(11);

    const leftCol = 20;
    const midCol = 65;
    const rightCol = 125;
    let y = 56;

    doc.setFont(undefined, 'bold');
    doc.text('Naam:', leftCol, y);
    doc.setFont(undefined, 'normal');
    doc.text(`${permit.last_name} ${permit.first_name}`, midCol, y);

    doc.setFont(undefined, 'bold');
    doc.text('Geboortedatum:', rightCol, y);
    doc.setFont(undefined, 'normal');
    const birthDate = new Date(permit.birth_date).toLocaleDateString('nl-BE');
    doc.text(birthDate, rightCol + 35, y);

    y += 9;
    doc.setFont(undefined, 'bold');
    doc.text('Adres:', leftCol, y);
    doc.setFont(undefined, 'normal');
    const fullAddress = `${permit.street} ${permit.house_number}, ${permit.postal_code} ${permit.city}`;
    doc.text(fullAddress, midCol, y);

    y += 9;
    doc.setFont(undefined, 'bold');
    doc.text('Geldig:', leftCol, y);
    doc.setFont(undefined, 'normal');

    let validityText = '';
    if (permit.permit_type.startsWith('yearly')) {
      const validYear = permit.valid_year || new Date(permit.created_at).getFullYear();
      validityText = `01/01/${validYear} - 31/12/${validYear}`;
    } else {
      const issueDate = new Date(permit.created_at).toLocaleDateString('nl-BE');
      validityText = issueDate;
    }
    doc.text(validityText, midCol, y);

    doc.setFont(undefined, 'bold');
    doc.text('Prijs:', rightCol, y);
    doc.setFont(undefined, 'normal');
    doc.text(`€${permit.price}`, rightCol + 35, y);

    y += 9;
    doc.setFont(undefined, 'bold');
    doc.text('Status:', leftCol, y);
    doc.setFont(undefined, 'normal');
    doc.text(permit.payment_status === 'paid' ? 'Betaald' : 'In behandeling', midCol, y);

    doc.setFontSize(9);
    doc.setTextColor(100, 100, 100);
    doc.text('Deze vergunning is persoonlijk en niet overdraagbaar. Bij controle moet deze vergunning getoond worden.', 105, 92, { align: 'center' });

    const pdfBuffer = doc.output('arraybuffer');

    const filename = `vergunning-${permit.first_name}-${permit.last_name}.pdf`.replace(/\s+/g, '-');

    return new Response(pdfBuffer, {
      status: 200,
      headers: {
        ...corsHeaders,
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${filename}"`,
      },
    });
  } catch (error) {
    console.error('Error generating PDF:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});