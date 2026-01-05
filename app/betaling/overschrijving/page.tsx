'use client';

import { useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';

interface Permit {
  id: string;
  first_name: string;
  last_name: string;
  permit_type: string;
  price: number;
}

interface PaymentBatch {
  id: string;
  batch_reference: string;
  total_amount: number;
}

export default function BankTransferPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [permits, setPermits] = useState<Permit[]>([]);
  const [batch, setBatch] = useState<PaymentBatch | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState<{ [key: string]: boolean }>({});
  const [bankAccount, setBankAccount] = useState('BE76 9792 2462 2295');
  const [bankName, setBankName] = useState('Argenta');
  const [accountHolder, setAccountHolder] = useState('Visclub De Leemkuilen Bree');

  useEffect(() => {
    const batchId = searchParams.get('batchId');
    if (!batchId) {
      router.push('/vergunningen');
      return;
    }

    fetchSettings();
    fetchBatchAndPermits(batchId);
  }, [searchParams]);

  async function fetchSettings() {
    const { data } = await supabase
      .from('settings')
      .select('*')
      .in('key', ['bank_account', 'bank_name', 'account_holder']);

    if (data) {
      data.forEach(setting => {
        if (setting.key === 'bank_account' && setting.value) setBankAccount(setting.value);
        if (setting.key === 'bank_name' && setting.value) setBankName(setting.value);
        if (setting.key === 'account_holder' && setting.value) setAccountHolder(setting.value);
      });
    }
  }

  async function fetchBatchAndPermits(batchId: string) {
    try {
      // Fetch batch info
      const { data: batchData, error: batchError } = await supabase
        .from('payment_batches')
        .select('*')
        .eq('id', batchId)
        .single();

      if (batchError) throw batchError;
      setBatch(batchData);

      // Fetch permits in this batch
      const { data: permitsData, error: permitsError } = await supabase
        .from('permits')
        .select('*')
        .eq('batch_id', batchId);

      if (permitsError) throw permitsError;

      if (permitsData && permitsData.length > 0) {
        setPermits(permitsData);
      }
    } catch (err) {
      console.error('Error fetching batch and permits:', err);
    } finally {
      setLoading(false);
    }
  }

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopied({ ...copied, [key]: true });
    setTimeout(() => {
      setCopied({ ...copied, [key]: false });
    }, 2000);
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-gradient-to-b from-blue-50 to-green-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-700 mx-auto"></div>
          <p className="mt-4 text-gray-600">Laden...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-blue-50 to-green-50">
      <div className="max-w-4xl mx-auto px-4 py-8 sm:py-16">
        <div className="bg-white rounded-lg shadow-xl p-6 sm:p-8">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
              <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h1 className="text-3xl font-bold text-gray-800 mb-2">Vergunning Aangemaakt!</h1>
            <p className="text-gray-600">Gelieve het bedrag over te schrijven naar onderstaand rekeningnummer</p>
          </div>

          <div className="bg-white border border-gray-200 rounded-lg p-6 mb-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Betaalgegevens</h2>

            <div className="space-y-3">
              <div>
                <label className="block text-sm text-gray-600 mb-1">Rekeningnummer</label>
                <div className="flex items-center justify-between bg-gray-50 px-4 py-2 rounded border border-gray-300">
                  <span className="font-mono text-gray-800">{bankAccount}</span>
                  <button
                    onClick={() => copyToClipboard(bankAccount, 'main-account')}
                    className="ml-4 px-4 py-1 bg-green-600 text-white rounded hover:bg-green-700 transition text-sm font-semibold"
                  >
                    {copied['main-account'] ? 'Gekopieerd!' : 'Kopieer'}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm text-gray-600 mb-1">Bank</label>
                <div className="bg-gray-50 px-4 py-2 rounded border border-gray-300">
                  <span className="text-gray-800">{bankName}</span>
                </div>
              </div>

              <div>
                <label className="block text-sm text-gray-600 mb-1">Begunstigde</label>
                <div className="flex items-center justify-between bg-gray-50 px-4 py-2 rounded border border-gray-300">
                  <span className="text-gray-800">{accountHolder}</span>
                  <button
                    onClick={() => copyToClipboard(accountHolder, 'main-holder')}
                    className="ml-4 px-4 py-1 bg-green-600 text-white rounded hover:bg-green-700 transition text-sm font-semibold"
                  >
                    {copied['main-holder'] ? 'Gekopieerd!' : 'Kopieer'}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {batch && (
            <div className="bg-white border border-gray-200 rounded-lg p-6 mb-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4">Betaalmededeling</h2>
              <div>
                <label className="block text-sm text-gray-600 mb-1">
                  Gebruik deze mededeling voor uw overschrijving
                </label>
                <div className="flex items-center justify-between bg-amber-50 px-4 py-3 rounded border-2 border-amber-400">
                  <span className="font-mono text-gray-800 text-lg font-bold">{batch.batch_reference}</span>
                  <button
                    onClick={() => copyToClipboard(batch.batch_reference, 'batch-ref')}
                    className="ml-4 px-6 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition text-sm font-semibold whitespace-nowrap"
                  >
                    {copied['batch-ref'] ? 'Gekopieerd!' : 'Kopieer'}
                  </button>
                </div>
              </div>
            </div>
          )}

          <div className="bg-amber-50 border-l-4 border-amber-500 p-4 mb-6">
            <div className="flex items-start">
              <svg className="h-5 w-5 text-amber-500 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              <div className="ml-3">
                <p className="text-sm text-amber-700">
                  <strong>Belangrijk:</strong> Gebruik de exacte mededeling hierboven. Dit is essentieel voor het verwerken van uw betaling.
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-lg p-6 mb-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Overzicht Vergunningen</h2>
            <div className="space-y-3">
              {permits.map((permit) => (
                <div key={permit.id} className="flex justify-between items-center py-2 border-b border-gray-100 last:border-b-0">
                  <div>
                    <h3 className="font-semibold text-base text-gray-800">
                      {permit.last_name} {permit.first_name}
                    </h3>
                    <p className="text-sm text-gray-600">
                      {permit.permit_type === 'yearly_adult' && 'Jaarvergunning Volwassenen'}
                      {permit.permit_type === 'yearly_youth' && 'Jaarvergunning Jeugd'}
                      {permit.permit_type === 'daily_adult' && 'Dagvergunning Volwassenen'}
                      {permit.permit_type === 'daily_youth' && 'Dagvergunning Jeugd'}
                    </p>
                  </div>
                  <p className="text-lg font-bold text-green-700">€{permit.price.toFixed(2)}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-8 pt-6 border-t-2 border-gray-300">
            <div className="flex justify-between items-center text-lg font-bold mb-6">
              <span className="text-gray-800">Totaal te betalen:</span>
              <span className="text-3xl text-green-700">€{batch?.total_amount.toFixed(2) || '0.00'}</span>
            </div>

            <div className="bg-blue-50 border-l-4 border-blue-500 p-4 mb-6">
              <p className="text-sm text-blue-700">
                <strong>Bevestiging:</strong> U ontvangt een e-mail zodra uw betaling is verwerkt. Dit kan 1-2 werkdagen duren. Uw vergunning wordt meegestuurd in de bevestigingsmail.
              </p>
            </div>

            <button
              onClick={() => router.push('/')}
              className="w-full py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-semibold"
            >
              Terug naar Home
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
