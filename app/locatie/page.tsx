'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';

export default function LocatiePage() {
  const [location, setLocation] = useState<{ address: string; image_url: string } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLocation();
  }, []);

  async function fetchLocation() {
    try {
      const { data, error } = await supabase
        .from('location')
        .select('address, image_url')
        .maybeSingle();

      if (error) throw error;

      setLocation(data);
    } catch (err) {
      console.error('Error fetching location:', err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-blue-50 to-green-50">
      <div className="max-w-4xl mx-auto px-4 py-16">
        <h1 className="text-4xl sm:text-5xl font-bold text-green-800 mb-8 text-center">
          Locatie
        </h1>

        {loading ? (
          <div className="bg-white rounded-lg shadow-xl p-8 text-center">
            <p className="text-gray-600">Laden...</p>
          </div>
        ) : location ? (
          <div className="bg-white rounded-lg shadow-xl p-6 sm:p-8 space-y-6">
            {location.address && (
              <div>
                <h2 className="text-2xl font-bold text-gray-800 mb-4">Adres</h2>
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <p className="text-gray-800 whitespace-pre-line">
                    {location.address}
                  </p>
                </div>
              </div>
            )}

            {location.image_url && (
              <div>
                <h2 className="text-2xl font-bold text-gray-800 mb-4">Liggingsplan</h2>
                <div className="rounded-lg overflow-hidden border border-gray-300">
                  <img
                    src={location.image_url}
                    alt="Liggingsplan"
                    className="w-full h-auto"
                  />
                </div>
              </div>
            )}

            {!location.address && !location.image_url && (
              <div className="text-center py-8">
                <p className="text-gray-600">
                  Er is momenteel geen locatie informatie beschikbaar.
                </p>
              </div>
            )}
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-xl p-8 text-center">
            <p className="text-gray-600">
              Er is momenteel geen locatie informatie beschikbaar.
            </p>
          </div>
        )}
      </div>
    </main>
  );
}
