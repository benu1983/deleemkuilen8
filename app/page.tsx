'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

export default function Home() {
  const [imageUrl, setImageUrl] = useState<string>('');

  useEffect(() => {
    async function fetchImage() {
      const { data } = await supabase
        .from('settings')
        .select('value')
        .eq('key', 'homepage_image_url')
        .maybeSingle();

      if (data?.value) {
        setImageUrl(data.value);
      }
    }
    fetchImage();
  }, []);

  return (
    <main className="min-h-screen bg-gradient-to-b from-blue-50 to-green-50">
      <div className="max-w-7xl mx-auto px-4 py-8 sm:py-16">
        <div className="text-center mb-8 sm:mb-12">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-green-800 mb-4">
            De Leemkuilen Bree
          </h1>
          <p className="text-lg sm:text-xl text-gray-700">
            Welkom bij onze visclub
          </p>
        </div>

        {imageUrl && (
          <div className="relative w-full h-48 sm:h-64 md:h-96 rounded-lg overflow-hidden shadow-2xl">
            <img
              src={imageUrl}
              alt="De Leemkuilen Bree - Vijver"
              className="w-full h-full object-cover"
            />
          </div>
        )}

        {!imageUrl && (
          <div className="bg-white rounded-lg shadow-xl p-12 text-center">
            <div className="w-full h-64 bg-gradient-to-br from-blue-200 to-green-200 rounded-lg flex items-center justify-center">
              <p className="text-gray-600 text-lg">Foto van de vijver wordt hier getoond</p>
            </div>
          </div>
        )}

        <div className="mt-8 sm:mt-16 grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
          <div className="bg-white rounded-lg shadow-lg p-6 hover:shadow-xl transition-shadow">
            <h2 className="text-2xl font-bold text-green-800 mb-3">Kalender</h2>
            <p className="text-gray-600 mb-4">
              Bekijk onze evenementen en wedstrijden
            </p>
            <a href="/kalender" className="text-green-700 font-semibold hover:text-green-900">
              Meer info →
            </a>
          </div>

          <div className="bg-white rounded-lg shadow-lg p-6 hover:shadow-xl transition-shadow">
            <h2 className="text-2xl font-bold text-green-800 mb-3">Reglement</h2>
            <p className="text-gray-600 mb-4">
              Lees ons huishoudelijk reglement
            </p>
            <a href="/reglement" className="text-green-700 font-semibold hover:text-green-900">
              Meer info →
            </a>
          </div>

          <div className="bg-white rounded-lg shadow-lg p-6 hover:shadow-xl transition-shadow">
            <h2 className="text-2xl font-bold text-green-800 mb-3">Locatie</h2>
            <p className="text-gray-600 mb-4">
              Bekijk het adres en liggingsplan
            </p>
            <a href="/locatie" className="text-green-700 font-semibold hover:text-green-900">
              Meer info →
            </a>
          </div>

          <div className="bg-white rounded-lg shadow-lg p-6 hover:shadow-xl transition-shadow">
            <h2 className="text-2xl font-bold text-green-800 mb-3">Vergunningen</h2>
            <p className="text-gray-600 mb-4">
              Koop je dag- of jaarvergunning online
            </p>
            <a href="/vergunningen" className="text-green-700 font-semibold hover:text-green-900">
              Kopen →
            </a>
          </div>
        </div>
      </div>
    </main>
  );
}
