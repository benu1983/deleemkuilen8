'use client';

import Link from 'next/link';
import { useState } from 'react';

export default function Navigation() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <nav className="bg-green-800 text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <Link href="/" className="font-bold text-xl hover:text-green-200 transition-colors">
            De Leemkuilen Bree
          </Link>

          <div className="hidden md:flex space-x-8 items-center">
            <Link href="/kalender" className="hover:text-green-200 transition-colors">
              Kalender
            </Link>
            <Link href="/reglement" className="hover:text-green-200 transition-colors">
              Reglement
            </Link>
            <Link href="/locatie" className="hover:text-green-200 transition-colors">
              Locatie
            </Link>
            <Link href="/vergunningen" className="hover:text-green-200 transition-colors">
              Vergunningen
            </Link>
            <Link href="/admin" className="hover:text-green-200 transition-colors">
              Admin
            </Link>
          </div>

          <button
            onClick={() => setIsOpen(!isOpen)}
            className="md:hidden flex flex-col justify-center items-center w-10 h-10 space-y-1.5"
            aria-label="Toggle menu"
          >
            <span className={`block w-6 h-0.5 bg-white transition-transform ${isOpen ? 'rotate-45 translate-y-2' : ''}`}></span>
            <span className={`block w-6 h-0.5 bg-white transition-opacity ${isOpen ? 'opacity-0' : ''}`}></span>
            <span className={`block w-6 h-0.5 bg-white transition-transform ${isOpen ? '-rotate-45 -translate-y-2' : ''}`}></span>
          </button>
        </div>

        {isOpen && (
          <div className="md:hidden pb-4 space-y-2">
            <Link
              href="/kalender"
              className="block py-2 hover:bg-green-700 px-2 rounded transition-colors"
              onClick={() => setIsOpen(false)}
            >
              Kalender
            </Link>
            <Link
              href="/reglement"
              className="block py-2 hover:bg-green-700 px-2 rounded transition-colors"
              onClick={() => setIsOpen(false)}
            >
              Reglement
            </Link>
            <Link
              href="/locatie"
              className="block py-2 hover:bg-green-700 px-2 rounded transition-colors"
              onClick={() => setIsOpen(false)}
            >
              Locatie
            </Link>
            <Link
              href="/vergunningen"
              className="block py-2 hover:bg-green-700 px-2 rounded transition-colors"
              onClick={() => setIsOpen(false)}
            >
              Vergunningen
            </Link>
            <Link
              href="/admin"
              className="block py-2 hover:bg-green-700 px-2 rounded transition-colors"
              onClick={() => setIsOpen(false)}
            >
              Admin
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
}
