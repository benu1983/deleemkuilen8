'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

export default function ReglementPage() {
  const [documents, setDocuments] = useState<any[]>([]);
  const [isMobile, setIsMobile] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
      navigator.userAgent
    );
    setIsMobile(checkMobile);

    async function fetchRules() {
      const { data } = await supabase
        .from('documents')
        .select('*')
        .eq('type', 'rules')
        .order('order_index', { ascending: true, nullsFirst: false });

      if (data && data.length > 0) {
        setDocuments(data);
      }
      setLoading(false);
    }
    fetchRules();
  }, []);

  return (
    <main className="min-h-screen bg-gradient-to-b from-blue-50 to-green-50">
      <div className="max-w-4xl mx-auto px-4 py-8 sm:py-16">
        <h1 className="text-2xl sm:text-4xl font-bold text-green-800 mb-6 sm:mb-8 text-center">
          Reglement
        </h1>

        {loading && (
          <div className="bg-white rounded-lg shadow-xl p-8 sm:p-12 text-center">
            <p className="text-gray-600">Laden...</p>
          </div>
        )}

        {!loading && documents.length > 0 && (
          <div className="bg-white rounded-lg shadow-xl p-4 sm:p-8">
            {documents.length === 1 && documents[0].display_type === 'pdf_viewer' ? (
              isMobile ? (
                <div className="text-center">
                  <p className="text-sm sm:text-base text-gray-700 mb-4">
                    Het reglement kan het beste worden bekeken door het PDF bestand te downloaden.
                  </p>
                  <a
                    href={documents[0].url}
                    download={documents[0].filename}
                    className="inline-block bg-green-700 hover:bg-green-800 text-white font-bold py-3 px-6 rounded-lg transition-colors text-base mb-3"
                  >
                    Download Reglement PDF
                  </a>
                  <p className="text-xs text-gray-500 mt-2">
                    Of open de PDF in je browser:
                  </p>
                  <a
                    href={documents[0].url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block text-blue-600 hover:text-blue-800 underline text-sm mt-1"
                  >
                    Open in browser
                  </a>
                </div>
              ) : (
                <>
                  <div className="mb-4 sm:mb-6">
                    <p className="text-sm sm:text-base text-gray-700 mb-3 sm:mb-4">
                      Bekijk het reglement hieronder of download het PDF bestand.
                    </p>
                    <a
                      href={documents[0].url}
                      download={documents[0].filename}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-block bg-green-700 hover:bg-green-800 text-white font-bold py-2 px-4 sm:py-3 sm:px-6 rounded-lg transition-colors text-sm sm:text-base"
                    >
                      Download Reglement PDF
                    </a>
                  </div>
                  <div className="border rounded-lg overflow-auto" style={{maxHeight: '80vh'}}>
                    <iframe
                      src={`${documents[0].url}#view=FitW`}
                      className="w-full h-[80vh] border-0"
                      title="Reglement"
                    />
                  </div>
                </>
              )
            ) : (
              <div className="space-y-4">
                <p className="text-sm sm:text-base text-gray-700 mb-3">
                  Bekijk het reglement hieronder.
                </p>
                {documents.map((doc, index) => (
                  <div key={doc.id} className="border rounded-lg overflow-hidden">
                    <img
                      src={doc.url}
                      alt={`Reglement pagina ${index + 1}`}
                      className="w-full h-auto"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {!loading && documents.length === 0 && (
          <div className="bg-white rounded-lg shadow-xl p-8 sm:p-12 text-center">
            <p className="text-gray-600 text-base sm:text-lg">
              Er is momenteel geen reglement beschikbaar.
            </p>
            <p className="text-sm sm:text-base text-gray-500 mt-2">
              De administrator kan een reglement uploaden via de admin pagina.
            </p>
          </div>
        )}
      </div>
    </main>
  );
}
