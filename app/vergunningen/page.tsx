'use client';

import { useState, useEffect } from 'react';
import { supabase, PermitType } from '@/lib/supabase';

interface PermitForm {
  firstName: string;
  lastName: string;
  street: string;
  houseNumber: string;
  postalCode: string;
  city: string;
  country: string;
  birthDate: string;
  birthDay: string;
  birthMonth: string;
  birthYear: string;
  email: string;
  permitType: PermitType | '';
  validDate: string;
  validYear: string;
}

export default function VergunningenPage() {
  const [form, setForm] = useState<PermitForm>({
    firstName: '',
    lastName: '',
    street: '',
    houseNumber: '',
    postalCode: '',
    city: '',
    country: 'België',
    birthDate: '',
    birthDay: '',
    birthMonth: '',
    birthYear: '',
    email: '',
    permitType: '',
    validDate: '',
    validYear: new Date().getFullYear().toString(),
  });
  const [permits, setPermits] = useState<Array<{ id: string; firstName: string; lastName: string; email: string; type: PermitType; validYear?: number; validDate?: string }>>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedPermitCategory, setSelectedPermitCategory] = useState<'yearly' | 'daily' | ''>('');
  const [permitPrices, setPermitPrices] = useState<Record<string, number>>({});
  const [permitLabels, setPermitLabels] = useState<Record<string, string>>({});
  const [paymentsEnabled, setPaymentsEnabled] = useState(true);
  const [showYearConfirmModal, setShowYearConfirmModal] = useState(false);
  const [yearConfirmResolve, setYearConfirmResolve] = useState<((value: boolean) => void) | null>(null);

  useEffect(() => {
    async function fetchPrices() {
      const { data } = await supabase
        .from('permit_prices')
        .select('*');

      if (data) {
        const pricesMap: Record<string, number> = {};
        const labelsMap: Record<string, string> = {};

        data.forEach((item: any) => {
          pricesMap[item.permit_type] = item.price;
          labelsMap[item.permit_type] = item.label;
        });

        setPermitPrices(pricesMap);
        setPermitLabels(labelsMap);
      }
    }

    async function fetchPaymentSettings() {
      const { data } = await supabase
        .from('settings')
        .select('*')
        .eq('key', 'mollie_payments_enabled')
        .maybeSingle();

      if (data && data.value) {
        setPaymentsEnabled(data.value === 'true');
      }
    }

    fetchPrices();
    fetchPaymentSettings();
  }, []);

  const getAvailableYears = (): number[] => {
    const currentDate = new Date();
    const currentYear = currentDate.getFullYear();
    const currentMonth = currentDate.getMonth();

    const years: number[] = [];

    if (currentMonth === 0) {
      years.push(currentYear);
    } else {
      years.push(currentYear);
      if (currentMonth >= 11) {
        years.push(currentYear + 1);
      }
    }

    return years;
  };

  const capitalizeFirstLetter = (text: string): string => {
    if (!text) return '';
    return text
      .split(' ')
      .map(word => {
        return word
          .split('-')
          .map(part => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
          .join('-');
      })
      .join(' ');
  };

  const calculateAge = (birthDate: string): number => {
    if (!birthDate) return 0;
    const today = new Date();
    const birth = new Date(birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    return age;
  };

  const calculateAgeOnDate = (birthDate: string, referenceDate: Date): number => {
    if (!birthDate) return 0;
    const birth = new Date(birthDate);
    let age = referenceDate.getFullYear() - birth.getFullYear();
    const monthDiff = referenceDate.getMonth() - birth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && referenceDate.getDate() < birth.getDate())) {
      age--;
    }
    return age;
  };

  const confirmYear = (): Promise<boolean> => {
    return new Promise((resolve) => {
      setYearConfirmResolve(() => resolve);
      setShowYearConfirmModal(true);
    });
  };

  const handleYearConfirm = (confirmed: boolean) => {
    setShowYearConfirmModal(false);
    if (yearConfirmResolve) {
      yearConfirmResolve(confirmed);
      setYearConfirmResolve(null);
    }
  };

  const currentAge = calculateAge(form.birthDate);
  const isDaily = form.permitType.startsWith('daily_');
  const isYearly = form.permitType.startsWith('yearly_');

  let ageForPermit = currentAge;
  if (form.birthDate) {
    if (selectedPermitCategory === 'yearly' && form.validYear) {
      const yearEnd = new Date(parseInt(form.validYear), 11, 31);
      ageForPermit = calculateAgeOnDate(form.birthDate, yearEnd);
    } else if (selectedPermitCategory === 'daily' && form.validDate) {
      ageForPermit = calculateAgeOnDate(form.birthDate, new Date(form.validDate));
    }
  }

  const isYouth = ageForPermit > 0 && ageForPermit <= 17;
  const availablePermits: PermitType[] = isYouth
    ? selectedPermitCategory === 'yearly'
      ? ['yearly_youth']
      : selectedPermitCategory === 'daily'
        ? ['daily_youth']
        : []
    : ageForPermit > 17
    ? selectedPermitCategory === 'yearly'
      ? ['yearly_adult']
      : selectedPermitCategory === 'daily'
        ? ['daily_adult']
        : []
    : [];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (!form.permitType || !form.firstName || !form.lastName || !form.street || !form.houseNumber ||
          !form.postalCode || !form.city || !form.country || !form.email || !form.birthDate) {
        setError('Alle velden zijn verplicht. Vul alle velden in.');
        setLoading(false);
        return;
      }

      if (form.permitType.startsWith('daily_') && !form.validDate) {
        setError('Geldigheidsdatum is verplicht voor dagvergunningen');
        setLoading(false);
        return;
      }

      if (form.permitType.startsWith('yearly_') && !form.validYear) {
        setError('Geldigheids jaar is verplicht voor jaarvergunningen');
        setLoading(false);
        return;
      }

      if (form.permitType.startsWith('yearly_')) {
        const confirmed = await confirmYear();
        if (!confirmed) {
          setLoading(false);
          return;
        }
      }

      const ageNum = calculateAge(form.birthDate);
      if (ageNum < 1) {
        setError('Voer een geldige geboortedatum in');
        setLoading(false);
        return;
      }

      const year = form.permitType.startsWith('yearly_')
        ? parseInt(form.validYear)
        : form.validDate
          ? new Date(form.validDate).getFullYear()
          : new Date().getFullYear();

      const fullAddress = `${form.street} ${form.houseNumber}, ${form.postalCode} ${form.city}, ${form.country}`;

      if (form.permitType.startsWith('yearly_')) {
        const { data: existingPermits, error: checkError } = await supabase
          .from('permits')
          .select('*')
          .eq('first_name', form.firstName)
          .eq('last_name', form.lastName)
          .eq('birth_date', form.birthDate)
          .eq('street', form.street)
          .eq('house_number', form.houseNumber)
          .eq('postal_code', form.postalCode)
          .eq('city', form.city)
          .eq('valid_year', year)
          .in('permit_type', ['yearly_adult', 'yearly_youth']);

        if (checkError) throw checkError;

        if (existingPermits && existingPermits.length > 0) {
          setError(`Er bestaat al een jaarvergunning voor ${form.lastName} ${form.firstName} op dit adres voor het jaar ${year}.`);
          setLoading(false);
          return;
        }
      }

      const { data: seqData, error: seqError } = await supabase
        .rpc('get_next_sequence_number', {
          p_permit_type: form.permitType,
          p_year: year
        });

      if (seqError) throw seqError;

      const permitData: any = {
        permit_type: form.permitType,
        sequence_number: seqData,
        name: `${form.lastName} ${form.firstName}`,
        first_name: form.firstName,
        last_name: form.lastName,
        address: fullAddress,
        street: form.street,
        house_number: form.houseNumber,
        postal_code: form.postalCode,
        city: form.city,
        country: form.country,
        age: ageNum,
        birth_date: form.birthDate,
        email: form.email,
        price: permitPrices[form.permitType] || 0,
        payment_status: 'pending',
      };

      if (form.permitType.startsWith('daily_')) {
        permitData.valid_date = form.validDate;
      }

      if (form.permitType.startsWith('yearly_')) {
        permitData.valid_year = parseInt(form.validYear);
      }

      const { data, error: insertError } = await supabase
        .from('permits')
        .insert(permitData)
        .select()
        .single();

      if (insertError) throw insertError;

      const permitForCart: any = {
        id: data.id,
        firstName: form.firstName,
        lastName: form.lastName,
        email: form.email,
        type: form.permitType
      };

      if (form.permitType.startsWith('yearly_')) {
        permitForCart.validYear = parseInt(form.validYear);
      } else if (form.permitType.startsWith('daily_')) {
        permitForCart.validDate = form.validDate;
      }

      setPermits([...permits, permitForCart]);

      setForm({
        firstName: '',
        lastName: '',
        street: '',
        houseNumber: '',
        postalCode: '',
        city: '',
        country: 'België',
        birthDate: '',
        birthDay: '',
        birthMonth: '',
        birthYear: '',
        email: '',
        permitType: '',
        validDate: '',
        validYear: new Date().getFullYear().toString(),
      });
      setSelectedPermitCategory('');
    } catch (err) {
      setError('Er is iets misgegaan. Probeer opnieuw.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handlePayment = async () => {
    if (permits.length === 0) return;
    await processBatch();
  };

  const processBatch = async () => {
    setLoading(true);
    setError('');

    try {
      const permitIds = permits.map(p => p.id);

      const { data: batchData, error: batchError } = await supabase
        .rpc('create_payment_batch', { permit_ids: permitIds });

      if (batchError) {
        console.error('Batch error:', batchError);
        throw batchError;
      }

      if (!batchData || batchData.length === 0) {
        throw new Error('Geen batch data ontvangen');
      }

      console.log('Batch created:', batchData);
      const batch = batchData[0];
      const batchId = batch.batch_id;

      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
      const redirectBaseUrl = window.location.origin;

      const mollieResponse = await fetch(`${supabaseUrl}/functions/v1/create-mollie-payment`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${anonKey}`,
        },
        body: JSON.stringify({
          batchId: batchId,
          redirectBaseUrl: redirectBaseUrl
        }),
      });

      if (!mollieResponse.ok) {
        const errorData = await mollieResponse.json();
        throw new Error(errorData.error || 'Fout bij aanmaken betaling');
      }

      const mollieData = await mollieResponse.json();
      window.location.href = mollieData.checkoutUrl;
    } catch (err: any) {
      setError(err.message || 'Er ging iets mis. Probeer opnieuw.');
      console.error(err);
      setLoading(false);
    }
  };

  const totalAmount = permits.reduce((sum, permit) => {
    return sum + (permitPrices[permit.type] || 0);
  }, 0);

  return (
    <main className="min-h-screen bg-gradient-to-b from-blue-50 to-green-50">
      <div className="max-w-4xl mx-auto px-4 py-8 sm:py-16">
        <h1 className="text-3xl sm:text-4xl font-bold text-green-800 mb-6 sm:mb-8 text-center">
          Vergunningen Kopen
        </h1>

        <div className="bg-white rounded-lg shadow-xl p-4 sm:p-6 md:p-8 mb-6 sm:mb-8">
          <h2 className="text-xl sm:text-2xl font-bold text-gray-800 mb-4 sm:mb-6">Vergunning Aanvragen</h2>

          {!paymentsEnabled && (
            <div className="mb-6 p-4 bg-red-50 border-2 border-red-300 rounded-lg">
              <div className="flex items-start gap-3">
                <svg className="w-6 h-6 text-red-600 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                <div>
                  <h3 className="text-lg font-bold text-red-900 mb-1">Bestellingen Tijdelijk Uitgeschakeld</h3>
                  <p className="text-red-800">
                    Het is momenteel niet mogelijk om vergunningen te bestellen. Neem contact op met de visclub voor meer informatie.
                  </p>
                </div>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Achternaam
                </label>
                <input
                  type="text"
                  value={form.lastName}
                  onChange={(e) => setForm({ ...form, lastName: capitalizeFirstLetter(e.target.value) })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Voornaam
                </label>
                <input
                  type="text"
                  value={form.firstName}
                  onChange={(e) => setForm({ ...form, firstName: capitalizeFirstLetter(e.target.value) })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Straat
                </label>
                <input
                  type="text"
                  value={form.street}
                  onChange={(e) => setForm({ ...form, street: capitalizeFirstLetter(e.target.value) })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Huisnummer
                </label>
                <input
                  type="text"
                  value={form.houseNumber}
                  onChange={(e) => setForm({ ...form, houseNumber: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Postcode
                </label>
                <input
                  type="text"
                  value={form.postalCode}
                  onChange={(e) => setForm({ ...form, postalCode: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Stad
                </label>
                <input
                  type="text"
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: capitalizeFirstLetter(e.target.value) })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Land
              </label>
              <input
                type="text"
                value={form.country}
                onChange={(e) => setForm({ ...form, country: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Geboortedatum
              </label>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Dag</label>
                  <select
                    value={form.birthDay}
                    onChange={(e) => {
                      const newDate = form.birthYear && form.birthMonth && e.target.value
                        ? `${form.birthYear}-${form.birthMonth.padStart(2, '0')}-${e.target.value.padStart(2, '0')}`
                        : '';
                      setForm({ ...form, birthDay: e.target.value, birthDate: newDate, permitType: '' });
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    required
                  >
                    <option value="">Dag</option>
                    {Array.from({ length: 31 }, (_, i) => i + 1).map(day => (
                      <option key={day} value={day.toString()}>{day}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Maand</label>
                  <select
                    value={form.birthMonth}
                    onChange={(e) => {
                      const newDate = form.birthYear && form.birthDay && e.target.value
                        ? `${form.birthYear}-${e.target.value.padStart(2, '0')}-${form.birthDay.padStart(2, '0')}`
                        : '';
                      setForm({ ...form, birthMonth: e.target.value, birthDate: newDate, permitType: '' });
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    required
                  >
                    <option value="">Maand</option>
                    {Array.from({ length: 12 }, (_, i) => i + 1).map(month => (
                      <option key={month} value={month.toString()}>
                        {new Date(2000, month - 1).toLocaleDateString('nl-BE', { month: 'long' })}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Jaar</label>
                  <select
                    value={form.birthYear}
                    onChange={(e) => {
                      const newDate = form.birthMonth && form.birthDay && e.target.value
                        ? `${e.target.value}-${form.birthMonth.padStart(2, '0')}-${form.birthDay.padStart(2, '0')}`
                        : '';
                      setForm({ ...form, birthYear: e.target.value, birthDate: newDate, permitType: '' });
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    required
                  >
                    <option value="">Jaar</option>
                    {Array.from({ length: 150 }, (_, i) => new Date().getFullYear() - i).map(year => (
                      <option key={year} value={year.toString()}>{year}</option>
                    ))}
                  </select>
                </div>
              </div>
              {currentAge > 0 && (
                <p className="text-sm text-gray-600 mt-2">Huidige leeftijd: {currentAge} jaar</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email
              </label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                required
              />
            </div>

            {form.birthDate && currentAge > 0 && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm font-medium text-blue-900 mb-2">
                  Stap 1: Selecteer het type vergunning
                </p>
              </div>
            )}

            {form.birthDate && currentAge > 0 && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Type Vergunning
                </label>
                <div className="grid grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedPermitCategory('yearly');
                      setForm({ ...form, permitType: '', validDate: '' });
                    }}
                    className={`py-3 px-4 rounded-lg border-2 transition-colors ${
                      selectedPermitCategory === 'yearly'
                        ? 'border-green-600 bg-green-50 text-green-900 font-semibold'
                        : 'border-gray-300 bg-white text-gray-700 hover:border-green-400'
                    }`}
                  >
                    Jaarvergunning
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedPermitCategory('daily');
                      setForm({ ...form, permitType: '', validYear: new Date().getFullYear().toString() });
                    }}
                    className={`py-3 px-4 rounded-lg border-2 transition-colors ${
                      selectedPermitCategory === 'daily'
                        ? 'border-green-600 bg-green-50 text-green-900 font-semibold'
                        : 'border-gray-300 bg-white text-gray-700 hover:border-green-400'
                    }`}
                  >
                    Dagvergunning
                  </button>
                </div>
              </div>
            )}

            {form.birthDate && currentAge > 0 && selectedPermitCategory === 'yearly' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Stap 2: Geldig voor jaar <span className="text-red-600">*</span>
                </label>
                <select
                  value={form.validYear}
                  onChange={(e) => {
                    const newYear = e.target.value;
                    setForm({ ...form, validYear: newYear, permitType: '' });
                  }}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  required
                >
                  {getAvailableYears().map(year => (
                    <option key={year} value={year.toString()}>{year}</option>
                  ))}
                </select>
                <p className="text-sm text-gray-500 mt-1">
                  Verplicht: Selecteer het jaar waarvoor de vergunning geldig is
                </p>
              </div>
            )}

            {form.birthDate && currentAge > 0 && selectedPermitCategory === 'daily' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Stap 2: Geldigheidsdatum (dag van vissen) <span className="text-red-600">*</span>
                </label>
                <input
                  type="date"
                  value={form.validDate}
                  onChange={(e) => {
                    const newDate = e.target.value;
                    setForm({ ...form, validDate: newDate, permitType: '' });
                  }}
                  min={new Date().toISOString().split('T')[0]}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  required
                />
                <p className="text-sm text-gray-500 mt-1">
                  Verplicht: Selecteer de datum waarop je wilt vissen
                </p>
              </div>
            )}

            {((isYearly && form.validYear) || (isDaily && form.validDate)) && ageForPermit > 0 && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <p className="text-sm font-medium text-green-900">
                  Leeftijd op {isYearly ? `31/12/${form.validYear}` : new Date(form.validDate).toLocaleDateString('nl-BE')}: {ageForPermit} jaar
                  {ageForPermit > 17 && currentAge <= 17 && (
                    <span className="block mt-1 text-green-800">
                      Je wordt 18 in {form.validYear || new Date(form.validDate).getFullYear()}, dus je hebt een volwassen vergunning nodig.
                    </span>
                  )}
                </p>
              </div>
            )}

            {((selectedPermitCategory === 'yearly' && form.validYear) || (selectedPermitCategory === 'daily' && form.validDate)) && availablePermits.length > 0 && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Stap 3: Selecteer je vergunning
                </label>
                <select
                  value={form.permitType}
                  onChange={(e) => setForm({ ...form, permitType: e.target.value as PermitType })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  required
                >
                  <option value="">Selecteer een vergunning</option>
                  {availablePermits.map((type) => (
                    <option key={type} value={type}>
                      {permitLabels[type] || type} - €{permitPrices[type] || 0}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading || availablePermits.length === 0 || !paymentsEnabled}
              className="w-full bg-green-700 hover:bg-green-800 text-white font-bold py-3 px-6 rounded-lg transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {loading ? 'Bezig...' : !paymentsEnabled ? 'Bestellingen Uitgeschakeld' : 'Vergunning Toevoegen'}
            </button>
          </form>
        </div>

        {permits.length > 0 && (
          <div className="bg-white rounded-lg shadow-xl p-4 sm:p-6 md:p-8">
            <h2 className="text-xl sm:text-2xl font-bold text-gray-800 mb-4 sm:mb-6">Winkelwagen</h2>

            <div className="space-y-4 mb-6">
              {permits.map((permit, index) => {
                const yearOrDate = permit.validYear
                  ? `(${permit.validYear})`
                  : permit.validDate
                    ? `(${new Date(permit.validDate).toLocaleDateString('nl-BE')})`
                    : '';
                return (
                  <div key={index} className="flex justify-between items-center border-b pb-4">
                    <div>
                      <p className="font-semibold">{permit.firstName} {permit.lastName} {yearOrDate}</p>
                      <p className="text-sm text-gray-600">{permitLabels[permit.type] || permit.type}</p>
                    </div>
                    <p className="font-bold text-green-700">€{permitPrices[permit.type] || 0}</p>
                  </div>
                );
              })}
            </div>

            <div className="flex justify-between items-center text-lg sm:text-xl font-bold border-t pt-4 mb-6">
              <span>Totaal:</span>
              <span className="text-green-700">€{totalAmount}</span>
            </div>

            <button
              onClick={handlePayment}
              disabled={loading || !paymentsEnabled}
              className="w-full bg-green-700 hover:bg-green-800 text-white font-bold py-3 px-6 rounded-lg transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {loading ? 'Bezig...' : !paymentsEnabled ? 'Bestellingen Uitgeschakeld' : 'Doorgaan naar Betaling'}
            </button>

            <button
              onClick={() => setPermits([])}
              className="w-full mt-4 bg-gray-300 hover:bg-gray-400 text-gray-800 font-bold py-2 px-6 rounded-lg transition-colors"
            >
              Winkelwagen Leegmaken
            </button>
          </div>
        )}

        <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
          <h3 className="font-bold text-blue-900 mb-2">Prijzen:</h3>
          {Object.keys(permitPrices).length > 0 ? (
            <ul className="space-y-1 text-blue-800">
              {permitLabels['yearly_adult'] && (
                <li>{permitLabels['yearly_adult']}: €{permitPrices['yearly_adult']?.toFixed(2)}</li>
              )}
              {permitLabels['yearly_youth'] && (
                <li>{permitLabels['yearly_youth']}: €{permitPrices['yearly_youth']?.toFixed(2)}</li>
              )}
              {permitLabels['daily_adult'] && (
                <li>{permitLabels['daily_adult']}: €{permitPrices['daily_adult']?.toFixed(2)}</li>
              )}
              {permitLabels['daily_youth'] && (
                <li>{permitLabels['daily_youth']}: €{permitPrices['daily_youth']?.toFixed(2)}</li>
              )}
            </ul>
          ) : (
            <p className="text-blue-800">Prijzen worden geladen...</p>
          )}
        </div>
      </div>

      {showYearConfirmModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-2xl p-8 max-w-md w-full">
            <h3 className="text-2xl font-bold text-gray-800 mb-4 text-center">
              Jaar Verificatie
            </h3>
            <p className="text-lg text-gray-700 mb-6 text-center">
              Is het jaar <span className="font-bold text-green-700 text-xl">{form.validYear}</span> correct voor deze jaarvergunning?
            </p>
            <div className="flex gap-4">
              <button
                onClick={() => handleYearConfirm(false)}
                className="flex-1 bg-gray-500 hover:bg-gray-600 text-white font-bold py-3 px-6 rounded-lg transition-colors"
              >
                Nee, wijzig
              </button>
              <button
                onClick={() => handleYearConfirm(true)}
                className="flex-1 bg-green-700 hover:bg-green-800 text-white font-bold py-3 px-6 rounded-lg transition-colors"
              >
                Ja, correct
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
