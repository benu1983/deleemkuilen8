'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { supabase } from '@/lib/supabase';

export default function PaymentSuccessPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [loading, setLoading] = useState(true);
  const [batch, setBatch] = useState<any>(null);
  const [permits, setPermits] = useState<any[]>([]);
  const [sendingEmails, setSendingEmails] = useState(false);
  const [emailMessage, setEmailMessage] = useState('');

  // Mollie statussen die als betaald beschouwd worden
  const PAID_STATUSES = ['paid', 'paidout', 'paid_out', 'completed', 'succeeded'];

  // Ophalen betaling + permits
  useEffect(() => {
    const batchId = searchParams.get('batchId');
    if (!batchId) {
      setLoading(false);
      return;
    }

    checkPaymentStatus(batchId);
  }, [searchParams]);

  async function checkPaymentStatus(batchId: string) {
    try {
      const { data: batchData } = await supabase
        .from('payment_batches')
        .select('*')
        .eq('id', batchId)
        .single();

      setBatch(batchData);

      const { data: permitsData } = await supabase
        .from('permits')
        .select('*')
        .eq('batch_id', batchId);

      setPermits(permitsData || []);

      // Start polling voor PDF / afbeelding
      startPermitPolling(batchId);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  // Automatisch opnieuw controleren of payment intussen paid is
  useEffect(() => {
    if (!batch) return;

    const currentStatus = batch.status?.toLowerCase();
    if (PAID_STATUSES.includes(currentStatus)) return; // al betaald

    const interval = setInterval(async () => {
      const { data: updatedBatch } = await supabase
        .from('payment_batches')
        .select('*')
        .eq('id', batch.id)
        .single();

      if (!updatedBatch) return;

      if (PAID_STATUSES.includes(updatedBatch.status?.toLowerCase())) {
        setBatch(updatedBatch);
        clearInterval(interval);
      }
    }, 2000);

    return () => clearInterval(interval);
  }, [batch]);

  // Polling voor permits (PDF/afbeelding verschijnt vanzelf)
  function startPermitPolling(batchId: string) {
    const interval = setInterval(async () => {
      const { data: refreshedPermits } = await supabase
        .from('permits')
        .select('*')
        .eq('batch_id', batchId);

      if (!refreshedPermits) return;

      setPermits(refreshedPermits);

      const ready = refreshedPermits.some(p => p.pdf_url || p.image_url);
      if (ready) clearInterval(interval);
    }, 2000);
  }

  // Opnieuw mails versturen
  async function sendEmails() {
    setSendingEmails(true);

    try {
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

      for (const permit of permits) {
        await fetch(`${supabaseUrl}/functions/v1/send-permit-email`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${anonKey}`,
          },
          body: JSON.stringify({
            permitId: permit.id,
            sendConfirmation: true,
          }),
        });
      }

      setEmailMessage(
        'De email met de vergunning(en) is opnieuw verzonden. Check zeker ook uw spam-folder.'
      );
    } catch (err) {
      console.error(err);
      setEmailMessage('Fout bij verzenden van email.');
    } finally {
      setSendingEmails(false);
    }
  }

  // Is betaling al geslaagd?
  const paymentSucceeded =
    batch?.status && PAID_STATUSES.includes(batch.status.toLowerCase());

  if (loading) {
    return (
      <main className="flex items-center justify-center h-screen">
        <p className="text-lg text-gray-600">Bezig met laden...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-100 p-6 flex justify-center">
      <div className="bg-white shadow-lg rounded-lg p-8 w-full max-w-2xl">
        <h1 className="text-2xl font-bold text-green-700 mb-4">Betaling geslaagd!</h1>

        <p className="text-gray-700 mb-2">
          Bedankt! Uw betaling werd succesvol verwerkt.
        </p>

        <p className="text-gray-700 mb-6">
          Er werd ook een e-mail met de vergunning(en) en bestanden naar u verzonden.
          Kijk zeker uw spam-folder na als u de e-mail niet meteen ziet.
        </p>

        {!paymentSucceeded && (
          <p className="text-gray-600 mb-6">
            De betaling wordt bevestigd… Dit gebeurt automatisch.  
            <br />
            U hoeft niets te doen.
          </p>
        )}

        {paymentSucceeded && (
          <>
            <h2 className="font-semibold text-gray-800 mb-4">
              Download uw documenten:
            </h2>

            {permits.map((permit, index) => (
              <div key={permit.id} className="mb-6 p-4 border rounded-lg bg-gray-50">
                <h3 className="font-semibold text-gray-800 mb-2">
                  Vergunning {index + 1}
                </h3>

                {/* PDF */}
                {permit.pdf_url ? (
                  <a
                    href={permit.pdf_url}
                    target="_blank"
                    className="block bg-green-600 text-white text-center px-4 py-2 rounded-lg mb-2"
                  >
                    Download PDF
                  </a>
                ) : (
                  <p className="text-gray-500">PDF wordt aangemaakt…</p>
                )}

                {/* Afbeelding */}
                {permit.image_url ? (
                  <a
                    href={permit.image_url}
                    target="_blank"
                    className="block bg-blue-600 text-white text-center px-4 py-2 rounded-lg"
                  >
                    Download Afbeelding
                  </a>
                ) : (
                  <p className="text-gray-500">Afbeelding wordt aangemaakt…</p>
                )}
              </div>
            ))}

            <button
              onClick={sendEmails}
              disabled={sendingEmails}
              className="w-full bg-green-700 hover:bg-green-800 text-white py-3 px-4 rounded-lg"
            >
              {sendingEmails ? 'Bezig met verzenden...' : 'Stuur documenten opnieuw via e-mail'}
            </button>

            {emailMessage && (
              <p className="text-gray-700 mt-3 text-center">{emailMessage}</p>
            )}
          </>
        )}

        <button
          onClick={() => router.push('/')}
          className="w-full mt-6 bg-gray-500 hover:bg-gray-600 text-white py-3 px-4 rounded-lg"
        >
          Terug naar Home
        </button>
      </div>
    </main>
  );
}
