'use client';

import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import ConfirmModal from '@/components/ConfirmModal';

export default function AdminPage() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<'permits' | 'payments' | 'documents' | 'location' | 'settings'>('permits');

  useEffect(() => {
    checkUser();
  }, []);

  async function checkUser() {
    const { data: { user } } = await supabase.auth.getUser();
    setUser(user);
    setLoading(false);
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;

      setUser(data.user);
    } catch (err: any) {
      setError(err.message || 'Login mislukt');
    } finally {
      setLoading(false);
    }
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    setUser(null);
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-gradient-to-b from-blue-50 to-green-50 flex items-center justify-center">
        <p className="text-xl text-gray-700">Laden...</p>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="min-h-screen bg-gradient-to-b from-blue-50 to-green-50">
        <div className="max-w-md mx-auto px-4 py-8 sm:py-16">
          <div className="bg-white rounded-lg shadow-xl p-8">
            <h1 className="text-3xl font-bold text-green-800 mb-6 text-center">
              Admin Login
            </h1>

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Wachtwoord
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  required
                />
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-green-700 hover:bg-green-800 text-white font-bold py-3 px-6 rounded-lg transition-colors disabled:bg-gray-400"
              >
                {loading ? 'Bezig...' : 'Inloggen'}
              </button>
            </form>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-blue-50 to-green-50">
      <div className="max-w-7xl mx-auto px-4 py-8 sm:py-16">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6 sm:mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold text-green-800">
            Admin Dashboard
          </h1>
          <button
            onClick={handleLogout}
            className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-6 rounded-lg transition-colors self-start sm:self-auto"
          >
            Uitloggen
          </button>
        </div>

        <div className="flex flex-wrap gap-2 mb-6 bg-white rounded-lg shadow p-2">
          <button
            onClick={() => setActiveTab('permits')}
            className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
              activeTab === 'permits'
                ? 'bg-green-700 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Vergunningen
          </button>
          <button
            onClick={() => setActiveTab('payments')}
            className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
              activeTab === 'payments'
                ? 'bg-green-700 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Betalingen
          </button>
          <button
            onClick={() => setActiveTab('documents')}
            className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
              activeTab === 'documents'
                ? 'bg-green-700 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Documenten
          </button>
          <button
            onClick={() => setActiveTab('location')}
            className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
              activeTab === 'location'
                ? 'bg-green-700 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Locatie & Homepage
          </button>
          <button
            onClick={() => setActiveTab('settings')}
            className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
              activeTab === 'settings'
                ? 'bg-green-700 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Instellingen
          </button>
        </div>

        {activeTab === 'permits' && (
          <div>
            <AdminPermitsList />
          </div>
        )}

        {activeTab === 'payments' && (
          <div>
            <AdminPayments />
          </div>
        )}

        {activeTab === 'documents' && (
          <div>
            <AdminDocuments />
          </div>
        )}

        {activeTab === 'location' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
            <AdminImageUpload />
            <AdminLocation />
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="space-y-6">
            <AdminPermitPrices />
            <AdminEmailSettings />
            <AdminMollieSettings />
          </div>
        )}

      </div>
    </main>
  );
}

function AdminImageUpload() {
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState('');
  const [currentImage, setCurrentImage] = useState('');

  useEffect(() => {
    fetchCurrentImage();
  }, []);

  async function fetchCurrentImage() {
    const { data } = await supabase
      .from('settings')
      .select('value')
      .eq('key', 'homepage_image_url')
      .maybeSingle();

    if (data?.value) {
      const filename = data.value.split('/').pop();
      setCurrentImage(filename || '');
    }
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setMessage('');

    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `homepage.${fileExt}`;

      if (currentImage) {
        await supabase.storage
          .from('visclub-files')
          .remove([currentImage]);
      }

      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('visclub-files')
        .upload(fileName, file, { upsert: true });

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('visclub-files')
        .getPublicUrl(fileName);

      const { error: settingsError } = await supabase
        .from('settings')
        .upsert({ key: 'homepage_image_url', value: publicUrl }, { onConflict: 'key' });

      if (settingsError) throw settingsError;

      setCurrentImage(fileName);
      setMessage('Foto succesvol geüpload!');
    } catch (err: any) {
      setMessage(err.message || 'Fout bij uploaden');
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="bg-white rounded-lg shadow-xl p-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-4">Homepage Foto</h2>
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Upload Foto
          </label>
          <input
            type="file"
            accept="image/*"
            onChange={handleFileUpload}
            disabled={uploading}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
          />
          <p className="text-sm text-gray-500 mt-1">
            Kies een foto van je computer
          </p>
          {currentImage && (
            <p className="text-sm text-gray-600 mt-2">
              Huidige foto: <span className="font-medium">{currentImage}</span>
            </p>
          )}
        </div>
        {message && (
          <div className={`border px-4 py-3 rounded-lg ${
            message.includes('succesvol')
              ? 'bg-green-50 border-green-200 text-green-700'
              : 'bg-red-50 border-red-200 text-red-700'
          }`}>
            {message}
          </div>
        )}
        {uploading && (
          <p className="text-sm text-gray-600">Bezig met uploaden...</p>
        )}
      </div>
    </div>
  );
}

function AdminDocuments() {
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState('');
  const [currentCalendar, setCurrentCalendar] = useState<any[]>([]);
  const [currentRules, setCurrentRules] = useState<any[]>([]);

  useEffect(() => {
    fetchCurrentDocuments();
  }, []);

  async function fetchCurrentDocuments() {
    const { data: calendarData } = await supabase
      .from('documents')
      .select('*')
      .eq('type', 'calendar')
      .order('order_index', { ascending: true, nullsFirst: false });

    const { data: rulesData } = await supabase
      .from('documents')
      .select('*')
      .eq('type', 'rules')
      .order('order_index', { ascending: true, nullsFirst: false });

    setCurrentCalendar(calendarData || []);
    setCurrentRules(rulesData || []);
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>, type: 'calendar' | 'rules') {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    setMessage('');

    try {
      await supabase
        .from('documents')
        .delete()
        .eq('type', type);

      const { data: existingFiles } = await supabase.storage
        .from('visclub-files')
        .list('', {
          search: type
        });

      if (existingFiles && existingFiles.length > 0) {
        const filesToRemove = existingFiles
          .filter(f => f.name.startsWith(type))
          .map(f => f.name);

        if (filesToRemove.length > 0) {
          await supabase.storage
            .from('visclub-files')
            .remove(filesToRemove);
        }
      }

      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const isPdf = file.name.toLowerCase().endsWith('.pdf');
        const isImage = file.type.startsWith('image/');

        if (!isPdf && !isImage) {
          continue;
        }

        const fileExt = file.name.split('.').pop();
        const fileName = files.length === 1
          ? `${type}.${fileExt}`
          : `${type}_${i + 1}.${fileExt}`;

        const { error: uploadError } = await supabase.storage
          .from('visclub-files')
          .upload(fileName, file, { upsert: true });

        if (uploadError) throw uploadError;

        const { data: { publicUrl } } = supabase.storage
          .from('visclub-files')
          .getPublicUrl(fileName);

        const { error: docError } = await supabase
          .from('documents')
          .insert({
            type,
            filename: file.name,
            url: publicUrl,
            content_type: isPdf ? 'pdf' : 'image',
            display_type: isPdf ? 'pdf_viewer' : 'image',
            is_image: isImage,
            order_index: files.length > 1 ? i + 1 : null,
          });

        if (docError) throw docError;
      }

      await fetchCurrentDocuments();
      setMessage(`${type === 'calendar' ? 'Kalender' : 'Reglement'} succesvol geüpload!`);
      e.target.value = '';
    } catch (err: any) {
      setMessage(err.message || 'Fout bij uploaden');
    } finally {
      setUploading(false);
    }
  }

  async function handleDeleteDocument(id: string, url: string, type: 'calendar' | 'rules') {
    if (!confirm('Weet je zeker dat je dit document wilt verwijderen?')) {
      return;
    }

    try {
      const fileName = url.split('/').pop();
      if (fileName) {
        await supabase.storage
          .from('visclub-files')
          .remove([fileName]);
      }

      await supabase
        .from('documents')
        .delete()
        .eq('id', id);

      await fetchCurrentDocuments();
      setMessage('Document succesvol verwijderd');
    } catch (err: any) {
      setMessage('Fout bij verwijderen: ' + err.message);
    }
  }

  async function handleMoveDocument(id: string, direction: 'up' | 'down', type: 'calendar' | 'rules') {
    try {
      const docs = type === 'calendar' ? currentCalendar : currentRules;
      const currentIndex = docs.findIndex(d => d.id === id);

      if (currentIndex === -1) return;
      if (direction === 'up' && currentIndex === 0) return;
      if (direction === 'down' && currentIndex === docs.length - 1) return;

      const newIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;

      const currentDoc = docs[currentIndex];
      const swapDoc = docs[newIndex];

      await supabase
        .from('documents')
        .update({ order_index: newIndex + 1 })
        .eq('id', currentDoc.id);

      await supabase
        .from('documents')
        .update({ order_index: currentIndex + 1 })
        .eq('id', swapDoc.id);

      await fetchCurrentDocuments();
      setMessage('Volgorde aangepast');
      setTimeout(() => setMessage(''), 2000);
    } catch (err: any) {
      setMessage('Fout bij aanpassen volgorde: ' + err.message);
    }
  }

  return (
    <div className="bg-white rounded-lg shadow-xl p-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-4">Documenten</h2>
      <div className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Upload Kalender (PDF of Meerdere Afbeeldingen)
          </label>
          <input
            type="file"
            accept=".pdf,image/*"
            multiple
            onChange={(e) => handleFileUpload(e, 'calendar')}
            disabled={uploading}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
          />
          <p className="text-sm text-gray-500 mt-1">
            Kies een PDF of meerdere afbeeldingen (houd Ctrl/Cmd ingedrukt voor meerdere)
          </p>
          {currentCalendar.length > 0 && (
            <div className="mt-3 space-y-2">
              <p className="text-sm text-gray-700 font-medium">Huidige kalender:</p>
              {currentCalendar.map((doc, index) => (
                <div key={doc.id} className="flex items-center gap-2 bg-gray-50 p-2 rounded">
                  <span className="text-sm text-gray-600 flex-1 truncate">{doc.filename}</span>
                  <div className="flex items-center gap-2">
                    {currentCalendar.length > 1 && (
                      <>
                        <button
                          onClick={() => handleMoveDocument(doc.id, 'up', 'calendar')}
                          disabled={index === 0}
                          className="text-blue-600 hover:text-blue-800 text-xs px-2 py-1 disabled:text-gray-400 disabled:cursor-not-allowed"
                          title="Naar boven"
                        >
                          ↑
                        </button>
                        <button
                          onClick={() => handleMoveDocument(doc.id, 'down', 'calendar')}
                          disabled={index === currentCalendar.length - 1}
                          className="text-blue-600 hover:text-blue-800 text-xs px-2 py-1 disabled:text-gray-400 disabled:cursor-not-allowed"
                          title="Naar beneden"
                        >
                          ↓
                        </button>
                      </>
                    )}
                    <button
                      onClick={() => handleDeleteDocument(doc.id, doc.url, 'calendar')}
                      className="text-red-600 hover:text-red-800 text-sm"
                    >
                      Verwijder
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Upload Reglement (PDF of Meerdere Afbeeldingen)
          </label>
          <input
            type="file"
            accept=".pdf,image/*"
            multiple
            onChange={(e) => handleFileUpload(e, 'rules')}
            disabled={uploading}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
          />
          <p className="text-sm text-gray-500 mt-1">
            Kies een PDF of meerdere afbeeldingen (houd Ctrl/Cmd ingedrukt voor meerdere)
          </p>
          {currentRules.length > 0 && (
            <div className="mt-3 space-y-2">
              <p className="text-sm text-gray-700 font-medium">Huidig reglement:</p>
              {currentRules.map((doc, index) => (
                <div key={doc.id} className="flex items-center gap-2 bg-gray-50 p-2 rounded">
                  <span className="text-sm text-gray-600 flex-1 truncate">{doc.filename}</span>
                  <div className="flex items-center gap-2">
                    {currentRules.length > 1 && (
                      <>
                        <button
                          onClick={() => handleMoveDocument(doc.id, 'up', 'rules')}
                          disabled={index === 0}
                          className="text-blue-600 hover:text-blue-800 text-xs px-2 py-1 disabled:text-gray-400 disabled:cursor-not-allowed"
                          title="Naar boven"
                        >
                          ↑
                        </button>
                        <button
                          onClick={() => handleMoveDocument(doc.id, 'down', 'rules')}
                          disabled={index === currentRules.length - 1}
                          className="text-blue-600 hover:text-blue-800 text-xs px-2 py-1 disabled:text-gray-400 disabled:cursor-not-allowed"
                          title="Naar beneden"
                        >
                          ↓
                        </button>
                      </>
                    )}
                    <button
                      onClick={() => handleDeleteDocument(doc.id, doc.url, 'rules')}
                      className="text-red-600 hover:text-red-800 text-sm"
                    >
                      Verwijder
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {message && (
          <div className={`border px-4 py-3 rounded-lg ${
            message.includes('succesvol')
              ? 'bg-green-50 border-green-200 text-green-700'
              : 'bg-red-50 border-red-200 text-red-700'
          }`}>
            {message}
          </div>
        )}
        {uploading && (
          <p className="text-sm text-gray-600">Bezig met uploaden...</p>
        )}
      </div>
    </div>
  );
}

function AdminEmailSettings() {
  const [showModal, setShowModal] = useState(false);
  const [smtpHost, setSmtpHost] = useState('send.one.com');
  const [smtpPort, setSmtpPort] = useState('465');
  const [smtpUser, setSmtpUser] = useState('');
  const [smtpPassword, setSmtpPassword] = useState('');
  const [fromEmail, setFromEmail] = useState('');
  const [fromName, setFromName] = useState('Visclub De Leemkuilen Bree');
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [message, setMessage] = useState('');
  const [testEmail, setTestEmail] = useState('');

  useEffect(() => {
    fetchSettings();
  }, []);

  async function fetchSettings() {
    const { data } = await supabase
      .from('settings')
      .select('*')
      .in('key', ['smtp_host', 'smtp_port', 'smtp_user', 'smtp_password', 'from_email', 'from_name']);

    if (data) {
      data.forEach(setting => {
        if (setting.key === 'smtp_host' && setting.value) setSmtpHost(setting.value);
        if (setting.key === 'smtp_port' && setting.value) setSmtpPort(setting.value);
        if (setting.key === 'smtp_user' && setting.value) setSmtpUser(setting.value);
        if (setting.key === 'smtp_password' && setting.value) setSmtpPassword(setting.value);
        if (setting.key === 'from_email' && setting.value) setFromEmail(setting.value);
        if (setting.key === 'from_name' && setting.value) setFromName(setting.value);
      });
    }
  }

  async function handleSave() {
    if (!smtpHost.trim() || !smtpPort.trim() || !smtpUser.trim() || !smtpPassword.trim() || !fromEmail.trim() || !fromName.trim()) {
      setMessage('Alle velden zijn verplicht');
      return;
    }

    setSaving(true);
    setMessage('');

    try {
      const updates = [
        { key: 'smtp_host', value: smtpHost.trim() },
        { key: 'smtp_port', value: smtpPort.trim() },
        { key: 'smtp_user', value: smtpUser.trim() },
        { key: 'smtp_password', value: smtpPassword.trim() },
        { key: 'from_email', value: fromEmail.trim() },
        { key: 'from_name', value: fromName.trim() }
      ];

      for (const update of updates) {
        const { error } = await supabase
          .from('settings')
          .upsert(update, { onConflict: 'key' });

        if (error) throw error;
      }

      setMessage('Email instellingen succesvol opgeslagen!');
      await fetchSettings();
      setTimeout(() => {
        setShowModal(false);
        setMessage('');
      }, 2000);
    } catch (err: any) {
      setMessage(err.message || 'Fout bij opslaan');
    } finally {
      setSaving(false);
    }
  }

  async function handleTestEmail() {
    if (!testEmail.trim()) {
      setMessage('Voer een test email adres in');
      return;
    }

    setTesting(true);
    setMessage('');

    try {
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

      const response = await fetch(`${supabaseUrl}/functions/v1/send-permit-email`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${anonKey}`,
        },
        body: JSON.stringify({
          test: true,
          email: testEmail.trim()
        })
      });

      if (!response.ok) {
        throw new Error('Test email verzenden mislukt');
      }

      setMessage('Test email succesvol verzonden! Controleer je inbox.');
    } catch (err: any) {
      setMessage(err.message || 'Fout bij verzenden test email');
    } finally {
      setTesting(false);
    }
  }

  return (
    <>
      <div className="bg-white rounded-lg shadow-xl p-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">Email Instellingen (one.com)</h2>

        <div className="space-y-4">
          <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <h3 className="text-sm font-semibold text-blue-800 mb-2">Configuratie Instructies</h3>
            <ol className="text-sm text-blue-700 space-y-1 list-decimal list-inside">
              <li>Log in op je one.com controlpanel</li>
              <li>Ga naar &quot;Email&quot; en selecteer je email account</li>
              <li>De SMTP server is: <strong>send.one.com</strong></li>
              <li>Gebruik poort <strong>465</strong> (SSL/TLS)</li>
              <li>Gebruikersnaam is je volledige email adres</li>
              <li>Voer je email wachtwoord in</li>
            </ol>
          </div>

          <div className="p-4 bg-gray-50 rounded-lg">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Huidige Configuratie</h3>

            {!smtpUser || !smtpPassword || !fromEmail ? (
              <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg">
                <p className="text-amber-800 font-semibold">Email is nog niet geconfigureerd</p>
                <p className="text-sm text-amber-700 mt-1">Klik op &quot;Wijzigen&quot; om je email instellingen in te vullen</p>
              </div>
            ) : (
              <div className="space-y-2">
                <div>
                  <p className="text-sm text-gray-600">SMTP Server</p>
                  <p className="text-base font-medium text-gray-800">{smtpHost}:{smtpPort}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Gebruikersnaam</p>
                  <p className="text-base font-medium text-gray-800">{smtpUser}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Van Email</p>
                  <p className="text-base font-medium text-gray-800">{fromEmail}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Van Naam</p>
                  <p className="text-base font-medium text-gray-800">{fromName}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Wachtwoord</p>
                  <p className="text-base font-medium text-gray-800">••••••••</p>
                </div>
              </div>
            )}
          </div>

          {smtpUser && smtpPassword && fromEmail && (
            <div className="p-4 bg-gray-50 rounded-lg">
              <h3 className="text-lg font-semibold text-gray-800 mb-3">Test Email Verzenden</h3>
              <div className="flex gap-2">
                <input
                  type="email"
                  value={testEmail}
                  onChange={(e) => setTestEmail(e.target.value)}
                  placeholder="test@voorbeeld.be"
                  className="flex-1 border border-gray-300 rounded-lg px-4 py-2"
                />
                <button
                  onClick={handleTestEmail}
                  disabled={testing}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-6 rounded-lg transition-colors disabled:bg-gray-400"
                >
                  {testing ? 'Bezig...' : 'Verzend Test'}
                </button>
              </div>
            </div>
          )}

          <button
            onClick={() => setShowModal(true)}
            className="bg-green-700 hover:bg-green-800 text-white font-bold py-3 px-6 rounded-lg transition-colors"
          >
            Wijzigen
          </button>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-6">Email Instellingen Wijzigen</h2>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    SMTP Server
                  </label>
                  <input
                    type="text"
                    value={smtpHost}
                    onChange={(e) => setSmtpHost(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-4 py-2"
                    placeholder="send.one.com"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    SMTP Poort
                  </label>
                  <input
                    type="text"
                    value={smtpPort}
                    onChange={(e) => setSmtpPort(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-4 py-2"
                    placeholder="465"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email Gebruikersnaam (volledig email adres)
                  </label>
                  <input
                    type="email"
                    value={smtpUser}
                    onChange={(e) => setSmtpUser(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-4 py-2"
                    placeholder="info@visclub.be"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email Wachtwoord
                  </label>
                  <input
                    type="password"
                    value={smtpPassword}
                    onChange={(e) => setSmtpPassword(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-4 py-2"
                    placeholder="••••••••"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Van Email (zichtbaar voor ontvangers)
                  </label>
                  <input
                    type="email"
                    value={fromEmail}
                    onChange={(e) => setFromEmail(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-4 py-2"
                    placeholder="info@visclub.be"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Van Naam (zichtbaar voor ontvangers)
                  </label>
                  <input
                    type="text"
                    value={fromName}
                    onChange={(e) => setFromName(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-4 py-2"
                    placeholder="Visclub De Leemkuilen Bree"
                  />
                </div>

                {message && (
                  <div className={`p-4 rounded-lg ${
                    message.includes('succes') ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                  }`}>
                    {message}
                  </div>
                )}
              </div>

              <div className="flex gap-4 mt-6">
                <button
                  onClick={() => setShowModal(false)}
                  className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-800 font-bold py-3 px-6 rounded-lg transition-colors"
                >
                  Annuleren
                </button>
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="flex-1 bg-green-700 hover:bg-green-800 text-white font-bold py-3 px-6 rounded-lg transition-colors disabled:bg-gray-400"
                >
                  {saving ? 'Bezig met opslaan...' : 'Opslaan'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function AdminBankSettings() {
  const [showModal, setShowModal] = useState(false);
  const [bankAccount, setBankAccount] = useState('BE76 9792 2462 2295');
  const [bankName, setBankName] = useState('Argenta');
  const [accountHolder, setAccountHolder] = useState('Visclub De Leemkuilen Bree');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetchSettings();
  }, []);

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

  async function handleSave() {
    if (!bankAccount.trim() || !bankName.trim() || !accountHolder.trim()) {
      setMessage('Alle velden zijn verplicht');
      return;
    }

    setSaving(true);
    setMessage('');

    try {
      const updates = [
        { key: 'bank_account', value: bankAccount.trim() },
        { key: 'bank_name', value: bankName.trim() },
        { key: 'account_holder', value: accountHolder.trim() }
      ];

      for (const update of updates) {
        const { error } = await supabase
          .from('settings')
          .upsert(update, { onConflict: 'key' });

        if (error) throw error;
      }

      setMessage('Bank instellingen succesvol opgeslagen!');
      await fetchSettings();
      setTimeout(() => {
        setShowModal(false);
        setMessage('');
      }, 2000);
    } catch (err: any) {
      setMessage(err.message || 'Fout bij opslaan');
    } finally {
      setSaving(false);
    }
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <>
      <div className="bg-white rounded-lg shadow-xl p-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">Bank Instellingen</h2>

        <div className="space-y-4">
          <div className="p-4 bg-gray-50 rounded-lg">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Huidige Betaalgegevens</h3>

            <div className="space-y-3">
              <div>
                <p className="text-sm text-gray-600">Rekeningnummer</p>
                <div className="flex items-center gap-2">
                  <p className="text-base font-medium text-gray-800">{bankAccount}</p>
                  <button
                    onClick={() => copyToClipboard(bankAccount)}
                    className="text-sm text-blue-600 hover:text-blue-800"
                  >
                    {copied ? 'Gekopieerd!' : 'Kopieer'}
                  </button>
                </div>
              </div>

              <div>
                <p className="text-sm text-gray-600">Bank</p>
                <p className="text-base font-medium text-gray-800">{bankName}</p>
              </div>

              <div>
                <p className="text-sm text-gray-600">Begunstigde</p>
                <div className="flex items-center gap-2">
                  <p className="text-base font-medium text-gray-800">{accountHolder}</p>
                  <button
                    onClick={() => copyToClipboard(accountHolder)}
                    className="text-sm text-blue-600 hover:text-blue-800"
                  >
                    {copied ? 'Gekopieerd!' : 'Kopieer'}
                  </button>
                </div>
              </div>
            </div>

            <button
              onClick={() => setShowModal(true)}
              className="mt-4 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-6 rounded-lg transition-colors"
            >
              Wijzigen
            </button>
          </div>

          {message && (
            <div className={`border px-4 py-3 rounded-lg ${
              message.includes('succesvol')
                ? 'bg-green-50 border-green-200 text-green-700'
                : 'bg-red-50 border-red-200 text-red-700'
            }`}>
              {message}
            </div>
          )}
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-2xl p-6 max-w-md w-full">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-gray-800">Bank Gegevens Wijzigen</h3>
              <button
                onClick={() => {
                  setShowModal(false);
                  setMessage('');
                  fetchSettings();
                }}
                className="text-gray-500 hover:text-gray-700 text-2xl font-bold"
              >
                &times;
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Rekeningnummer (IBAN)
                </label>
                <input
                  type="text"
                  value={bankAccount}
                  onChange={(e) => setBankAccount(e.target.value)}
                  placeholder="BE68 5390 0754 7034"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Bank Naam
                </label>
                <input
                  type="text"
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  placeholder="BELFIUS"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Begunstigde
                </label>
                <input
                  type="text"
                  value={accountHolder}
                  onChange={(e) => setAccountHolder(e.target.value)}
                  placeholder="Visclub De Leemkuilen Bree"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>

              {message && (
                <div className={`border px-4 py-3 rounded-lg ${
                  message.includes('succesvol')
                    ? 'bg-green-50 border-green-200 text-green-700'
                    : 'bg-red-50 border-red-200 text-red-700'
                }`}>
                  {message}
                </div>
              )}

              <button
                onClick={handleSave}
                disabled={saving}
                className="w-full bg-green-700 hover:bg-green-800 text-white font-bold py-2 px-4 rounded-lg transition-colors disabled:bg-gray-400"
              >
                {saving ? 'Opslaan...' : 'Opslaan'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function AdminMollieSettings() {
  const [showModal, setShowModal] = useState(false);
  const [mollieApiKey, setMollieApiKey] = useState('');
  const [paymentsEnabled, setPaymentsEnabled] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchSettings();
  }, []);

  async function fetchSettings() {
    const { data: apiKeyData } = await supabase
      .from('settings')
      .select('*')
      .eq('key', 'mollie_api_key')
      .maybeSingle();

    if (apiKeyData && apiKeyData.value) {
      setMollieApiKey(apiKeyData.value);
    }

    const { data: enabledData } = await supabase
      .from('settings')
      .select('*')
      .eq('key', 'mollie_payments_enabled')
      .maybeSingle();

    if (enabledData && enabledData.value) {
      setPaymentsEnabled(enabledData.value === 'true');
    }
  }

  async function handleSave() {
    if (!mollieApiKey.trim()) {
      setMessage('Mollie API Key is verplicht');
      return;
    }

    if (!mollieApiKey.startsWith('live_') && !mollieApiKey.startsWith('test_')) {
      setMessage('Ongeldige Mollie API Key (moet beginnen met live_ of test_)');
      return;
    }

    setSaving(true);
    setMessage('');

    try {
      const { error } = await supabase
        .from('settings')
        .upsert({ key: 'mollie_api_key', value: mollieApiKey.trim() }, { onConflict: 'key' });

      if (error) throw error;

      setMessage('Mollie instellingen succesvol opgeslagen!');
      await fetchSettings();
      setTimeout(() => {
        setShowModal(false);
        setMessage('');
      }, 2000);
    } catch (err: any) {
      setMessage(err.message || 'Fout bij opslaan');
    } finally {
      setSaving(false);
    }
  }

  async function togglePayments() {
    setSaving(true);
    const newValue = !paymentsEnabled;

    try {
      const { error } = await supabase
        .from('settings')
        .upsert({ key: 'mollie_payments_enabled', value: String(newValue) }, { onConflict: 'key' });

      if (error) throw error;

      setPaymentsEnabled(newValue);
      setMessage(newValue ? 'Betalingen ingeschakeld!' : 'Betalingen uitgeschakeld!');
      setTimeout(() => setMessage(''), 3000);
    } catch (err: any) {
      setMessage(err.message || 'Fout bij wijzigen');
    } finally {
      setSaving(false);
    }
  }

  const isConfigured = mollieApiKey.length > 0;

  return (
    <>
      <div className="bg-white rounded-lg shadow-xl p-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">Mollie Betalingen</h2>

        <div className="space-y-4">
          <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
            <h3 className="text-lg font-semibold text-blue-800 mb-2">Online Betalingen via Mollie</h3>
            <p className="text-sm text-blue-700 mb-3">
              Mollie maakt online betalingen mogelijk via iDEAL, creditcard, Bancontact en meer.
            </p>
            <p className="text-sm text-blue-700">
              Status: <span className="font-bold">{isConfigured ? '✅ Geconfigureerd' : '⚠️ Niet geconfigureerd'}</span>
            </p>
          </div>

          <div className="flex items-center justify-between p-4 bg-white border-2 border-gray-200 rounded-lg">
            <div>
              <h4 className="font-semibold text-gray-800">Betalingen Accepteren</h4>
              <p className="text-sm text-gray-600 mt-1">
                {paymentsEnabled ? 'Klanten kunnen vergunningen bestellen' : 'Bestellingen zijn tijdelijk uitgeschakeld'}
              </p>
            </div>
            <button
              onClick={togglePayments}
              disabled={saving}
              className={`relative inline-flex h-8 w-14 items-center rounded-full transition-colors ${
                paymentsEnabled ? 'bg-green-600' : 'bg-gray-300'
              } ${saving ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              <span
                className={`inline-block h-6 w-6 transform rounded-full bg-white transition-transform ${
                  paymentsEnabled ? 'translate-x-7' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          {message && (
            <div className={`p-4 rounded-lg ${
              message.includes('succesvol') || message.includes('ingeschakeld') || message.includes('uitgeschakeld')
                ? 'bg-green-50 text-green-800 border border-green-200'
                : 'bg-red-50 text-red-800 border border-red-200'
            }`}>
              {message}
            </div>
          )}

          <button
            onClick={() => setShowModal(true)}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg transition-colors"
          >
            {isConfigured ? 'Mollie Instellingen Wijzigen' : 'Mollie Configureren'}
          </button>

          <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
            <h4 className="font-semibold text-gray-800 mb-2">Hoe Mollie API Key verkrijgen?</h4>
            <ol className="list-decimal list-inside space-y-1 text-sm text-gray-700">
              <li>Ga naar <a href="https://www.mollie.com/dashboard" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">Mollie Dashboard</a></li>
              <li>Klik op &quot;Developers&quot; in het menu</li>
              <li>Ga naar &quot;API Keys&quot;</li>
              <li>Kopieer de &quot;Live API key&quot; (begint met live_)</li>
              <li>Plak de key hieronder</li>
            </ol>
          </div>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-2xl p-6 max-w-md w-full">
            <h3 className="text-xl font-bold text-gray-800 mb-4">Mollie Configuratie</h3>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Mollie API Key
                </label>
                <input
                  type="password"
                  value={mollieApiKey}
                  onChange={(e) => setMollieApiKey(e.target.value)}
                  placeholder="live_xxxxxxxxxxxxx"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Begint met &quot;live_&quot; voor productie of &quot;test_&quot; voor test
                </p>
              </div>

              {message && (
                <div className={`border px-4 py-3 rounded-lg ${
                  message.includes('succesvol')
                    ? 'bg-green-50 border-green-200 text-green-700'
                    : 'bg-red-50 border-red-200 text-red-700'
                }`}>
                  {message}
                </div>
              )}

              <div className="flex gap-3">
                <button
                  onClick={() => setShowModal(false)}
                  className="flex-1 bg-gray-500 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded-lg transition-colors"
                >
                  Annuleren
                </button>
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg transition-colors disabled:bg-gray-400"
                >
                  {saving ? 'Opslaan...' : 'Opslaan'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function AdminPermitPrices() {
  const [prices, setPrices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<string | null>(null);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchPrices();
  }, []);

  async function fetchPrices() {
    const { data } = await supabase
      .from('permit_prices')
      .select('*')
      .order('permit_type');

    if (data) {
      setPrices(data);
    }
    setLoading(false);
  }

  async function handlePriceUpdate(id: string, newPrice: string) {
    setSaving(id);
    setMessage('');

    const price = parseFloat(newPrice);
    if (isNaN(price) || price < 0) {
      setMessage('Ongeldige prijs');
      setSaving(null);
      return;
    }

    try {
      const { error } = await supabase
        .from('permit_prices')
        .update({ price })
        .eq('id', id);

      if (error) throw error;

      setMessage('Prijs succesvol bijgewerkt!');
      await fetchPrices();

      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      console.error(err);
      setMessage('Fout bij opslaan van prijs');
    } finally {
      setSaving(null);
    }
  }

  if (loading) {
    return <div className="text-center py-8">Prijzen laden...</div>;
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-4 sm:p-6">
      <h2 className="text-xl sm:text-2xl font-bold text-gray-800 mb-4 sm:mb-6">Vergunning Prijzen</h2>

      {message && (
        <div className={`mb-4 p-3 sm:p-4 rounded-lg text-sm sm:text-base ${
          message.includes('succesvol')
            ? 'bg-green-50 text-green-800 border border-green-200'
            : 'bg-red-50 text-red-800 border border-red-200'
        }`}>
          {message}
        </div>
      )}

      <div className="space-y-3 sm:space-y-4">
        {prices.map((price) => (
          <div key={price.id} className="flex items-center gap-3 sm:gap-4 p-3 sm:p-4 border border-gray-200 rounded-lg hover:border-green-300 transition-colors">
            <div className="flex-1 min-w-0">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {price.label}
              </label>
              <p className="text-xs text-gray-500">{price.permit_type}</p>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <span className="text-gray-600">€</span>
              <input
                type="number"
                step="0.01"
                min="0"
                defaultValue={price.price}
                onBlur={(e) => handlePriceUpdate(price.id, e.target.value)}
                disabled={saving === price.id}
                className="w-20 sm:w-24 px-2 sm:px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent disabled:bg-gray-100 text-base"
              />
              {saving === price.id && (
                <span className="text-sm text-gray-500 whitespace-nowrap">Opslaan...</span>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <p className="text-sm text-blue-800">
          <strong>Info:</strong> Wijzigingen worden direct toegepast op nieuwe vergunningen. Bestaande vergunningen behouden hun originele prijs.
        </p>
      </div>
    </div>
  );
}

function AdminLocation() {
  const [location, setLocation] = useState({ id: '', address: '', image_url: '' });
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchLocation();
  }, []);

  async function fetchLocation() {
    const { data } = await supabase
      .from('location')
      .select('*')
      .maybeSingle();

    if (data) {
      setLocation(data);
    }
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setMessage('Selecteer een geldige afbeelding');
      return;
    }

    setUploading(true);
    setMessage('');

    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `location-plan-${Date.now()}.${fileExt}`;
      const filePath = `location/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('images')
        .upload(filePath, file, { upsert: true });

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('images')
        .getPublicUrl(filePath);

      setLocation({ ...location, image_url: publicUrl });
      setMessage('Afbeelding geüpload! Klik op "Opslaan" om te bevestigen.');

      e.target.value = '';
    } catch (err: any) {
      setMessage(err.message || 'Fout bij uploaden');
    } finally {
      setUploading(false);
    }
  }

  async function handleSave() {
    setSaving(true);
    setMessage('');

    try {
      if (location.id) {
        const { error } = await supabase
          .from('location')
          .update({ address: location.address, image_url: location.image_url })
          .eq('id', location.id);

        if (error) throw error;
      } else {
        const { data, error } = await supabase
          .from('location')
          .insert({ address: location.address, image_url: location.image_url })
          .select()
          .single();

        if (error) throw error;
        setLocation(data);
      }

      setMessage('Locatie succesvol opgeslagen!');
      setTimeout(() => setMessage(''), 3000);
    } catch (err: any) {
      setMessage(err.message || 'Fout bij opslaan');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="bg-white rounded-lg shadow-xl p-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-4">Locatie Beheer</h2>
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Adres
          </label>
          <textarea
            value={location.address}
            onChange={(e) => setLocation({ ...location, address: e.target.value })}
            rows={3}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            placeholder="Voer het adres in..."
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Liggingsplan Foto
          </label>
          <input
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
            disabled={uploading}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
          />
          <p className="text-sm text-gray-500 mt-1">
            Upload een foto van het liggingsplan
          </p>
        </div>

        {location.image_url && (
          <div>
            <p className="text-sm font-medium text-gray-700 mb-2">Huidige foto:</p>
            <img
              src={location.image_url}
              alt="Liggingsplan"
              className="max-w-full h-auto rounded-lg border border-gray-300"
              style={{ maxHeight: '300px' }}
            />
          </div>
        )}

        {message && (
          <div className={`border px-4 py-3 rounded-lg ${
            message.includes('succesvol') || message.includes('geüpload')
              ? 'bg-green-50 border-green-200 text-green-700'
              : 'bg-red-50 border-red-200 text-red-700'
          }`}>
            {message}
          </div>
        )}

        <button
          onClick={handleSave}
          disabled={saving || uploading}
          className="w-full bg-green-700 hover:bg-green-800 text-white font-bold py-3 px-6 rounded-lg transition-colors disabled:bg-gray-400"
        >
          {saving ? 'Opslaan...' : 'Opslaan'}
        </button>
      </div>
    </div>
  );
}

function AdminPermitsList() {
  const [permits, setPermits] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<'name' | 'created_at' | 'sequence_number' | 'permit_type' | 'price'>('created_at');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [filterTypes, setFilterTypes] = useState<string[]>([]);
  const [filterYears, setFilterYears] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredPermits, setFilteredPermits] = useState<any[]>([]);
  const [emailModalPermit, setEmailModalPermit] = useState<any>(null);
  const [sendingEmail, setSendingEmail] = useState(false);
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
    type: 'danger' | 'warning' | 'info';
  }>({ isOpen: false, title: '', message: '', onConfirm: () => {}, type: 'info' });

  const applyFilters = useCallback(() => {
    console.log('applyFilters called with searchQuery:', searchQuery);
    let filtered = [...permits];

    if (filterTypes.length > 0) {
      filtered = filtered.filter(p => filterTypes.includes(p.permit_type));
    }

    if (filterYears.length > 0) {
      filtered = filtered.filter(p => {
        const permitYear = p.valid_year || (p.valid_date ? new Date(p.valid_date).getFullYear() : new Date(p.created_at).getFullYear());
        return filterYears.includes(permitYear.toString());
      });
    }

    if (searchQuery.trim()) {
      const query = searchQuery.trim().toLowerCase();
      console.log('Filtering with query:', query);
      filtered = filtered.filter(p => {
        const firstName = (p.first_name || '').toLowerCase();
        const lastName = (p.last_name || '').toLowerCase();
        const fullName = `${firstName} ${lastName}`;
        const reversedFullName = `${lastName} ${firstName}`;
        const email = (p.email || '').toLowerCase();
        const sequenceNumber = String(p.sequence_number || '');
        const permitType = (p.permit_type || '').toLowerCase();
        const street = (p.street || '').toLowerCase();
        const city = (p.city || '').toLowerCase();

        const match = firstName.includes(query) ||
               lastName.includes(query) ||
               fullName.includes(query) ||
               reversedFullName.includes(query) ||
               email.includes(query) ||
               sequenceNumber.includes(query) ||
               permitType.includes(query) ||
               street.includes(query) ||
               city.includes(query);

        if (match) {
          console.log('Match found:', { firstName, lastName, email });
        }
        return match;
      });
    }

    console.log('Filtered permits count:', filtered.length);
    setFilteredPermits(filtered);
  }, [permits, filterTypes, filterYears, searchQuery]);

  useEffect(() => {
    fetchPermits();
  }, [sortBy, sortOrder]);

  useEffect(() => {
    applyFilters();
  }, [applyFilters]);

  async function fetchPermits() {
    let query = supabase.from('permits').select('*');

    if (sortBy === 'name') {
      query = query.order('last_name', { ascending: sortOrder === 'asc' })
                   .order('first_name', { ascending: sortOrder === 'asc' });
    } else if (sortBy === 'sequence_number') {
      query = query.order('sequence_number', { ascending: sortOrder === 'asc' });
    } else if (sortBy === 'permit_type') {
      query = query.order('permit_type', { ascending: sortOrder === 'asc' });
    } else if (sortBy === 'price') {
      query = query.order('price', { ascending: sortOrder === 'asc' });
    } else {
      query = query.order('created_at', { ascending: sortOrder === 'asc' });
    }

    const { data } = await query;

    if (data) {
      setPermits(data);
    }
    setLoading(false);
  }

  function toggleFilterType(type: string) {
    setFilterTypes(prev =>
      prev.includes(type)
        ? prev.filter(t => t !== type)
        : [...prev, type]
    );
  }

  function toggleFilterYear(year: string) {
    setFilterYears(prev =>
      prev.includes(year)
        ? prev.filter(y => y !== year)
        : [...prev, year]
    );
  }

  function getAvailableYears() {
    const years = new Set<number>();
    permits.forEach(p => {
      const year = p.valid_year || (p.valid_date ? new Date(p.valid_date).getFullYear() : new Date(p.created_at).getFullYear());
      years.add(year);
    });
    return Array.from(years).sort((a, b) => b - a);
  }

  async function sendPermitEmail(permitId: string) {
    setSendingEmail(true);
    try {
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

      const response = await fetch(`${supabaseUrl}/functions/v1/send-permit-email`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${anonKey}`,
        },
        body: JSON.stringify({
          permitId,
          sendConfirmation: true
        })
      });

      if (!response.ok) {
        throw new Error('Email verzenden mislukt');
      }

      alert('Email succesvol verzonden met PDF en foto bijlagen!');
      setEmailModalPermit(null);
    } catch (err) {
      alert('Fout bij verzenden van email');
      console.error(err);
    } finally {
      setSendingEmail(false);
    }
  }

  async function deletePermit(permitId: string) {
    setConfirmModal({
      isOpen: true,
      title: 'Vergunning Verwijderen',
      message: 'Weet je zeker dat je deze vergunning wilt verwijderen? Deze actie kan niet ongedaan worden gemaakt.',
      type: 'danger',
      onConfirm: () => confirmDeletePermit(permitId)
    });
  }

  async function confirmDeletePermit(permitId: string) {
    setConfirmModal({ ...confirmModal, isOpen: false });
    setDeleting(permitId);
    try {
      const { error } = await supabase
        .from('permits')
        .delete()
        .eq('id', permitId);

      if (error) throw error;

      setPermits(permits.filter(p => p.id !== permitId));
    } catch (err) {
      alert('Fout bij verwijderen van vergunning');
      console.error(err);
    } finally {
      setDeleting(null);
    }
  }

  async function deleteUnpaidPermits() {
    setConfirmModal({
      isOpen: true,
      title: 'Alle Niet-betaalde Vergunningen Verwijderen',
      message: 'Weet je zeker dat je alle niet-betaalde vergunningen wilt verwijderen? Deze actie kan niet ongedaan worden gemaakt.',
      type: 'danger',
      onConfirm: () => confirmDeleteUnpaidPermits()
    });
  }

  async function confirmDeleteUnpaidPermits() {
    setConfirmModal({ ...confirmModal, isOpen: false });
    try {
      const { error } = await supabase
        .from('permits')
        .delete()
        .neq('payment_status', 'paid');

      if (error) throw error;

      await fetchPermits();
      alert('Niet-betaalde vergunningen zijn verwijderd');
    } catch (err) {
      alert('Fout bij verwijderen van vergunningen');
      console.error(err);
    }
  }

  async function confirmPayment(permitId: string) {
    setConfirmModal({
      isOpen: true,
      title: 'Betaling Bevestigen',
      message: 'Bevestig dat de betaling is ontvangen voor deze vergunning. Er wordt een email verstuurd naar de klant.',
      type: 'info',
      onConfirm: () => confirmMarkAsPaid(permitId)
    });
  }

  async function confirmMarkAsPaid(permitId: string) {
    setConfirmModal({ ...confirmModal, isOpen: false });
    try {
      const { error } = await supabase
        .from('permits')
        .update({ payment_status: 'paid' })
        .eq('id', permitId);

      if (error) throw error;

      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

      await fetch(`${supabaseUrl}/functions/v1/send-permit-email`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${anonKey}`,
        },
        body: JSON.stringify({
          permitIds: [permitId],
          type: 'confirmation'
        }),
      });

      await fetchPermits();
      alert('Betaling bevestigd en email verstuurd naar de klant');
    } catch (err) {
      alert('Fout bij bevestigen van betaling');
      console.error(err);
    }
  }

  async function downloadPermitPDF(permitId: string) {
    try {
      const permit = permits.find(p => p.id === permitId);
      if (!permit) {
        alert('Vergunning niet gevonden');
        return;
      }

      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

      const response = await fetch(
        `${supabaseUrl}/functions/v1/generate-permit-pdf?permitId=${permitId}`,
        {
          headers: {
            'Authorization': `Bearer ${supabaseAnonKey}`,
          },
        }
      );

      if (!response.ok) throw new Error('Failed to generate PDF');

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const filename = `vergunning-${permit.first_name}-${permit.last_name}.pdf`.replace(/\s+/g, '-');
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err) {
      alert('Fout bij downloaden van PDF');
      console.error(err);
    }
  }

  async function downloadPermitImage(permitId: string) {
    try {
      const permit = permits.find(p => p.id === permitId);
      if (!permit) {
        alert('Vergunning niet gevonden');
        return;
      }

      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

      const response = await fetch(
        `${supabaseUrl}/functions/v1/generate-permit-image?permitId=${permitId}`,
        {
          headers: {
            'Authorization': `Bearer ${supabaseAnonKey}`,
          },
        }
      );

      if (!response.ok) throw new Error('Failed to generate image');

      const svgText = await response.text();

      const canvas = document.createElement('canvas');
      canvas.width = 800;
      canvas.height = 380;
      const ctx = canvas.getContext('2d');

      const img = new Image();
      const svgBlob = new Blob([svgText], { type: 'image/svg+xml;charset=utf-8' });
      const svgUrl = URL.createObjectURL(svgBlob);

      img.onload = () => {
        ctx!.drawImage(img, 0, 0);
        URL.revokeObjectURL(svgUrl);

        canvas.toBlob((blob) => {
          if (blob) {
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            const filename = `vergunning-${permit.first_name}-${permit.last_name}.png`.replace(/\s+/g, '-');
            a.download = filename;
            document.body.appendChild(a);
            a.click();
            URL.revokeObjectURL(url);
            document.body.removeChild(a);
          }
        }, 'image/png');
      };

      img.src = svgUrl;
    } catch (err) {
      alert('Fout bij downloaden van afbeelding');
      console.error(err);
    }
  }

  async function exportToCSV() {
    const csv = [
      ['Naam', 'Adres', 'Leeftijd', 'Email', 'Type', 'Nummer', 'Jaar', 'Geldig', 'Prijs', 'Status', 'Datum'].join(','),
      ...filteredPermits.map(p => [
        `${p.last_name} ${p.first_name}`,
        p.address,
        p.age,
        p.email,
        p.permit_type,
        p.sequence_number,
        p.valid_year || '',
        p.valid_date || '',
        p.price,
        p.payment_status,
        new Date(p.created_at).toLocaleDateString('nl-BE'),
      ].join(','))
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vergunningen-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  }

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-xl p-6">
        <p className="text-gray-600">Laden...</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-xl p-6 border-4 border-green-500">
      <div className="mb-6">
        <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-4">
          <h2 className="text-2xl font-bold text-gray-800">📋 Vergunningen Lijst</h2>
          <div className="flex flex-wrap gap-3 items-center">
          <div className="flex gap-2 items-center">
            <label className="text-sm font-medium text-gray-700 hidden sm:inline">Sorteer op:</label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 text-sm flex-shrink-0"
            >
              <option value="created_at">Datum</option>
              <option value="name">Naam</option>
              <option value="sequence_number">Vergunning Nummer</option>
              <option value="permit_type">Type</option>
              <option value="price">Prijs</option>
            </select>
            <button
              onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
              className="px-3 py-2 bg-gray-200 hover:bg-gray-300 rounded-lg transition-colors text-sm font-medium flex-shrink-0"
            >
              {sortOrder === 'asc' ? '↑ A-Z' : '↓ Z-A'}
            </button>
          </div>
          <button
            onClick={deleteUnpaidPermits}
            className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-lg transition-colors text-sm md:text-base flex-shrink-0"
          >
            Verwijder Niet-betaalde
          </button>
          <button
            onClick={exportToCSV}
            className="bg-green-700 hover:bg-green-800 text-white font-bold py-2 px-4 rounded-lg transition-colors text-sm md:text-base flex-shrink-0"
          >
            Exporteer CSV
          </button>
          </div>
        </div>

        <div className="mb-4 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Zoeken:</label>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Zoek op naam, email, nummer of type..."
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Type:</label>
            <div className="flex flex-wrap gap-3">
              {[
                { value: 'yearly_adult', label: 'Jaarvergunning volwassenen' },
                { value: 'yearly_youth', label: 'Jaarvergunning jeugd' },
                { value: 'daily_adult', label: 'Dagvergunning volwassenen' },
                { value: 'daily_youth', label: 'Dagvergunning jeugd' },
              ].map(({ value, label }) => (
                <label key={value} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={filterTypes.includes(value)}
                    onChange={() => toggleFilterType(value)}
                    className="w-4 h-4 text-green-600 rounded focus:ring-2 focus:ring-green-500"
                  />
                  <span className="text-sm text-gray-700">{label}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Jaar:</label>
            <div className="flex flex-wrap gap-3">
              {getAvailableYears().map(year => (
                <label key={year} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={filterYears.includes(year.toString())}
                    onChange={() => toggleFilterYear(year.toString())}
                    className="w-4 h-4 text-green-600 rounded focus:ring-2 focus:ring-green-500"
                  />
                  <span className="text-sm text-gray-700">{year}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="flex justify-between items-center">
            <div className="text-sm text-gray-600">
              {filteredPermits.length} van {permits.length} vergunningen
            </div>
            {(filterTypes.length > 0 || filterYears.length > 0 || searchQuery.trim()) && (
              <button
                onClick={() => {
                  setFilterTypes([]);
                  setFilterYears([]);
                  setSearchQuery('');
                }}
                className="text-sm text-blue-600 hover:text-blue-800 font-medium"
              >
                Alles wissen
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="overflow-x-auto -mx-4 sm:mx-0">
        <table className="w-full min-w-max">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-2 sm:px-4 py-3 text-left text-xs sm:text-sm font-semibold text-gray-700">Naam</th>
              <th className="px-2 sm:px-4 py-3 text-left text-xs sm:text-sm font-semibold text-gray-700">Email</th>
              <th className="px-2 sm:px-4 py-3 text-left text-xs sm:text-sm font-semibold text-gray-700">Type</th>
              <th className="px-2 sm:px-4 py-3 text-left text-xs sm:text-sm font-semibold text-gray-700">Nr</th>
              <th className="px-2 sm:px-4 py-3 text-left text-xs sm:text-sm font-semibold text-gray-700">Jaar/Datum</th>
              <th className="px-2 sm:px-4 py-3 text-left text-xs sm:text-sm font-semibold text-gray-700">Prijs</th>
              <th className="px-2 sm:px-4 py-3 text-left text-xs sm:text-sm font-semibold text-gray-700">Status</th>
              <th className="px-2 sm:px-4 py-3 text-left text-xs sm:text-sm font-semibold text-gray-700">Acties</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {filteredPermits.map((permit) => (
              <tr key={permit.id} className="hover:bg-gray-50">
                <td className="px-2 sm:px-4 py-3 text-xs sm:text-sm">{permit.last_name} {permit.first_name}</td>
                <td className="px-2 sm:px-4 py-3 text-xs sm:text-sm">{permit.email}</td>
                <td className="px-2 sm:px-4 py-3 text-xs sm:text-sm">{permit.permit_type}</td>
                <td className="px-2 sm:px-4 py-3 text-xs sm:text-sm">{permit.sequence_number}</td>
                <td className="px-2 sm:px-4 py-3 text-xs sm:text-sm">
                  {permit.valid_year || (permit.valid_date && new Date(permit.valid_date).toLocaleDateString('nl-BE')) || '-'}
                </td>
                <td className="px-2 sm:px-4 py-3 text-xs sm:text-sm">€{permit.price}</td>
                <td className="px-2 sm:px-4 py-3 text-xs sm:text-sm">
                  <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                    permit.payment_status === 'paid'
                      ? 'bg-green-100 text-green-800'
                      : permit.payment_status === 'failed'
                      ? 'bg-red-100 text-red-800'
                      : 'bg-yellow-100 text-yellow-800'
                  }`}>
                    {permit.payment_status === 'paid' ? 'Betaald' : permit.payment_status === 'failed' ? 'Mislukt' : 'In afwachting'}
                  </span>
                </td>
                <td className="px-2 sm:px-4 py-3 text-xs sm:text-sm">
                  <div className="flex flex-wrap gap-2">
                    {permit.payment_status !== 'paid' && (
                      <button
                        onClick={() => confirmPayment(permit.id)}
                        className="text-green-600 hover:text-green-800 font-semibold whitespace-nowrap"
                        title="Bevestig betaling"
                      >
                        Bevestig
                      </button>
                    )}
                    <button
                      onClick={() => downloadPermitPDF(permit.id)}
                      className="text-blue-600 hover:text-blue-800 font-semibold whitespace-nowrap"
                      title="Download PDF"
                    >
                      PDF
                    </button>
                    <button
                      onClick={() => downloadPermitImage(permit.id)}
                      className="text-purple-600 hover:text-purple-800 font-semibold whitespace-nowrap"
                      title="Download Foto"
                    >
                      Foto
                    </button>
                    <button
                      onClick={() => setEmailModalPermit(permit)}
                      className="text-green-600 hover:text-green-800 font-semibold whitespace-nowrap"
                      title="Email info"
                    >
                      Email
                    </button>
                    <button
                      onClick={() => deletePermit(permit.id)}
                      disabled={deleting === permit.id}
                      className="text-red-600 hover:text-red-800 font-semibold disabled:opacity-50 whitespace-nowrap"
                    >
                      {deleting === permit.id ? 'Verwijderen...' : 'Verwijder'}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {permits.length === 0 && (
        <p className="text-center text-gray-500 py-8">Geen vergunningen gevonden</p>
      )}

      {emailModalPermit && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-2xl p-6 max-w-md w-full">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-gray-800">Email Vergunning</h3>
              <button
                onClick={() => setEmailModalPermit(null)}
                className="text-gray-500 hover:text-gray-700 text-2xl font-bold"
              >
                &times;
              </button>
            </div>

            <div className="space-y-4">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm text-gray-700 mb-2">
                  <span className="font-medium">Naam:</span> {emailModalPermit.last_name} {emailModalPermit.first_name}
                </p>
                <p className="text-sm text-gray-700 mb-2">
                  <span className="font-medium">Email:</span> {emailModalPermit.email}
                </p>
                <p className="text-sm text-gray-700">
                  <span className="font-medium">Vergunning:</span> {emailModalPermit.permit_type.toUpperCase()}-{String(emailModalPermit.sequence_number).padStart(4, '0')}
                </p>
              </div>

              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <p className="text-sm text-gray-700 font-semibold mb-2">
                  Automatisch Verzenden:
                </p>
                <p className="text-sm text-gray-600">
                  Klik op &quot;Verzend Email&quot; om de vergunning (PDF + foto) direct naar {emailModalPermit.email} te versturen.
                </p>
              </div>

              <button
                onClick={() => sendPermitEmail(emailModalPermit.id)}
                disabled={sendingEmail}
                className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-4 rounded-lg transition-colors disabled:bg-gray-400"
              >
                {sendingEmail ? 'Bezig met verzenden...' : 'Verzend Email (PDF + Foto)'}
              </button>

              <div className="border-t pt-4">
                <p className="text-xs text-gray-500 mb-3 text-center">Of download handmatig:</p>
                <div className="flex gap-3">
                  <button
                    onClick={() => {
                      downloadPermitPDF(emailModalPermit.id);
                      setEmailModalPermit(null);
                    }}
                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg transition-colors"
                  >
                    Download PDF
                  </button>
                  <button
                    onClick={() => {
                      downloadPermitImage(emailModalPermit.id);
                      setEmailModalPermit(null);
                    }}
                    className="flex-1 bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-4 rounded-lg transition-colors"
                  >
                    Download Foto
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={confirmModal.isOpen}
        title={confirmModal.title}
        message={confirmModal.message}
        type={confirmModal.type}
        onConfirm={confirmModal.onConfirm}
        onCancel={() => setConfirmModal({ ...confirmModal, isOpen: false })}
        confirmText={confirmModal.type === 'danger' ? 'Verwijderen' : 'Bevestigen'}
      />
    </div>
  );
}

function AdminPayments() {
  const [batches, setBatches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedBatch, setExpandedBatch] = useState<string | null>(null);
  const [batchPermits, setBatchPermits] = useState<{ [key: string]: any[] }>({});
  const [resending, setResending] = useState<{ [key: string]: boolean }>({});

  useEffect(() => {
    fetchBatches();
  }, []);

  async function fetchBatches() {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('payment_batches')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setBatches(data || []);
    } catch (err) {
      console.error('Error fetching batches:', err);
    } finally {
      setLoading(false);
    }
  }

  async function fetchBatchPermits(batchId: string) {
    if (batchPermits[batchId]) {
      return;
    }

    try {
      const { data, error } = await supabase
        .from('permits')
        .select('*')
        .eq('batch_id', batchId)
        .order('last_name', { ascending: true });

      if (error) throw error;

      setBatchPermits(prev => ({
        ...prev,
        [batchId]: data || []
      }));
    } catch (err) {
      console.error('Error fetching batch permits:', err);
    }
  }

  function toggleBatch(batchId: string) {
    if (expandedBatch === batchId) {
      setExpandedBatch(null);
    } else {
      setExpandedBatch(batchId);
      fetchBatchPermits(batchId);
    }
  }

  async function markAsPaid(batchId: string) {
    try {
      const { error } = await supabase
        .from('payment_batches')
        .update({ status: 'paid' })
        .eq('id', batchId);

      if (error) throw error;

      const permits = batchPermits[batchId] || [];
      if (permits.length > 0) {
        const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
        const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

        for (const permit of permits) {
          try {
            await fetch(`${supabaseUrl}/functions/v1/send-permit-email`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${anonKey}`,
              },
              body: JSON.stringify({
                permitId: permit.id,
                sendConfirmation: true
              })
            });
          } catch (emailErr) {
            console.error(`Error sending email for permit ${permit.id}:`, emailErr);
          }
        }

        alert(`Betaling gemarkeerd als betaald en vergunningen verzonden naar ${permits.length} personen!`);
      }

      fetchBatches();
    } catch (err) {
      console.error('Error marking as paid:', err);
      alert('Fout bij markeren als betaald');
    }
  }

  async function markAsPending(batchId: string) {
    try {
      const { error } = await supabase
        .from('payment_batches')
        .update({ status: 'pending' })
        .eq('id', batchId);

      if (error) throw error;
      fetchBatches();
    } catch (err) {
      console.error('Error marking as pending:', err);
    }
  }

  async function resendEmails(batchId: string) {
    if (!batchPermits[batchId] || batchPermits[batchId].length === 0) {
      alert('Geen vergunningen gevonden om te verzenden');
      return;
    }

    setResending(prev => ({ ...prev, [batchId]: true }));

    try {
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

      for (const permit of batchPermits[batchId]) {
        await fetch(`${supabaseUrl}/functions/v1/send-permit-email`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${anonKey}`,
          },
          body: JSON.stringify({
            permitId: permit.id,
            email: permit.email
          })
        });
      }

      alert(`Emails succesvol verzonden naar ${batchPermits[batchId].length} ontvangers!`);
    } catch (err) {
      console.error('Error resending emails:', err);
      alert('Fout bij verzenden van emails');
    } finally {
      setResending(prev => ({ ...prev, [batchId]: false }));
    }
  }

  const getPermitTypeLabel = (type: string) => {
    const labels: { [key: string]: string } = {
      'yearly_adult': 'Jaarvergunning Volwassenen',
      'yearly_youth': 'Jaarvergunning Jeugd',
      'daily_adult': 'Dagvergunning Volwassenen',
      'daily_youth': 'Dagvergunning Jeugd'
    };
    return labels[type] || type;
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow p-8 text-center">
        <p className="text-gray-600">Bezig met laden...</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow">
      <div className="p-6 border-b border-gray-200">
        <h2 className="text-2xl font-bold text-gray-800">Betalingsoverzicht</h2>
        <p className="text-gray-600 mt-1">Bekijk alle betalingen en hun gekoppelde vergunningen</p>
      </div>

      <div className="p-6">
        {batches.length === 0 ? (
          <p className="text-gray-500 text-center py-8">Nog geen betalingen gevonden</p>
        ) : (
          <div className="space-y-4">
            {batches.map((batch) => (
              <div
                key={batch.id}
                className={`border rounded-lg overflow-hidden transition-all ${
                  batch.status === 'paid' ? 'border-green-300 bg-green-50' : 'border-gray-300'
                }`}
              >
                <div
                  className="p-4 cursor-pointer hover:bg-gray-50 transition-colors"
                  onClick={() => toggleBatch(batch.id)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3">
                        <h3 className="text-lg font-bold text-gray-800 font-mono">
                          {batch.batch_reference}
                        </h3>
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          batch.status === 'paid'
                            ? 'bg-green-600 text-white'
                            : 'bg-amber-500 text-white'
                        }`}>
                          {batch.status === 'paid' ? 'Betaald' : 'In afwachting'}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 mt-1">
                        Aangemaakt: {new Date(batch.created_at).toLocaleDateString('nl-BE', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-2xl font-bold text-green-700">
                        €{parseFloat(batch.total_amount).toFixed(2)}
                      </span>
                      <svg
                        className={`w-6 h-6 text-gray-400 transition-transform ${
                          expandedBatch === batch.id ? 'rotate-180' : ''
                        }`}
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </div>
                  </div>
                </div>

                {expandedBatch === batch.id && (
                  <div className="border-t border-gray-200 bg-white p-4">
                    <div className="mb-4 flex gap-2 flex-wrap">
                      {batch.status === 'pending' ? (
                        <button
                          onClick={() => markAsPaid(batch.id)}
                          className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-semibold"
                        >
                          Markeer als betaald
                        </button>
                      ) : (
                        <button
                          onClick={() => markAsPending(batch.id)}
                          className="px-4 py-2 bg-amber-500 text-white rounded-lg hover:bg-amber-600 transition-colors font-semibold"
                        >
                          Markeer als in afwachting
                        </button>
                      )}
                      <button
                        onClick={() => resendEmails(batch.id)}
                        disabled={resending[batch.id]}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold disabled:bg-gray-400"
                      >
                        {resending[batch.id] ? 'Bezig met verzenden...' : 'Emails opnieuw verzenden'}
                      </button>
                    </div>

                    <h4 className="font-semibold text-gray-700 mb-3">Vergunningen in deze betaling:</h4>

                    {!batchPermits[batch.id] ? (
                      <p className="text-gray-500">Bezig met laden...</p>
                    ) : batchPermits[batch.id].length === 0 ? (
                      <p className="text-gray-500">Geen vergunningen gevonden</p>
                    ) : (
                      <div className="space-y-2">
                        {batchPermits[batch.id].map((permit) => (
                          <div
                            key={permit.id}
                            className="flex items-center justify-between p-3 bg-gray-50 rounded border border-gray-200"
                          >
                            <div>
                              <p className="font-semibold text-gray-800">
                                {permit.last_name} {permit.first_name}
                              </p>
                              <p className="text-sm text-gray-600">
                                {getPermitTypeLabel(permit.permit_type)}
                                {permit.valid_year && ` - ${permit.valid_year}`}
                                {permit.valid_date && ` - ${new Date(permit.valid_date).toLocaleDateString('nl-BE')}`}
                              </p>
                              <p className="text-xs text-gray-500 mt-1">
                                {permit.email}
                              </p>
                            </div>
                            <span className="text-lg font-bold text-green-700">
                              €{permit.price.toFixed(2)}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
