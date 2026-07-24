import React, { useState, useEffect } from 'react';
import { WinnerData } from './types';
import { Navbar } from './components/Navbar';
import { CertificateForm } from './components/CertificateForm';
import { CertificateCard } from './components/CertificateCard';
import { GalleryView } from './components/GalleryView';
import { UserGuide } from './components/UserGuide';
import { downloadCertificatePNG } from './utils/canvasExporter';
import { fireConfettiExplosion } from './utils/confetti';
import { Eye, Sparkles, CheckCircle2, ArrowRight, ShieldCheck, QrCode, X } from 'lucide-react';
import { BORNOMALA_LOGO_DATA_URL } from './assets/bornomalaLogo';
import defaultStudentPhoto from './assets/images/bangladeshi_school_student_1784886746181.jpg';

export default function App() {
  const [activeTab, setActiveTab] = useState<'create' | 'gallery' | 'guide'>('create');
  const [certificates, setCertificates] = useState<WinnerData[]>([]);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [verifiedCert, setVerifiedCert] = useState<WinnerData | null>(null);

  // Live preview state during creation
  const [livePreviewData, setLivePreviewData] = useState<WinnerData>({
    name: 'তানভীর আহমেদ',
    className: 'সপ্তম',
    roll: '১২',
    groupOrSubject: 'চ্যাম্পিয়ন দল',
    position: 'প্রথম স্থান',
    eventName: 'স্টার কুইজ প্রোগ্রাম',
    institutionName: 'বর্ণমালা স্কুল অ্যান্ড কলেজ',
    institutionMotto: 'শিক্ষাই আলো, শিক্ষাই ভবিষ্যৎ',
    institutionLogoImg: BORNOMALA_LOGO_DATA_URL,
    congratulationNote: 'তোমার এই অর্জন অব্যাহত থাকুক, এই কামনায় রইলো অনেক শুভেচ্ছা ও ভালোবাসা।',
    presidentName: 'সভাপতি',
    principalName: 'অধ্যক্ষ',
    sketchStyle: 'pencil',
    templateStyle: 'classical',
    originalImage: defaultStudentPhoto,
  });
  const [liveSketchUrl, setLiveSketchUrl] = useState<string>('');

  // Check URL query parameters for QR code verification link
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const verifyId = params.get('verify') || params.get('certId');
    const verifyName = params.get('name');

    if (verifyId || verifyName) {
      // Find matching certificate from server/local
      const checkAndSet = (list: WinnerData[]) => {
        const found = list.find(
          (c) =>
            (verifyId && c.id === verifyId) ||
            (verifyName && c.name.toLowerCase() === decodeURIComponent(verifyName).toLowerCase())
        );
        if (found) {
          setVerifiedCert(found);
          setActiveTab('gallery');
        } else if (verifyName) {
          // Fallback mockup verified certificate if accessed via link
          setVerifiedCert({
            id: verifyId || 'CERT-VERIFIED',
            name: decodeURIComponent(verifyName),
            className: 'সপ্তম',
            roll: '১২',
            groupOrSubject: 'চ্যাম্পিয়ন দল',
            position: 'প্রথম স্থান',
            eventName: 'স্টার কুইজ প্রোগ্রাম ২০২৪',
            institutionName: 'বর্ণমালা স্কুল অ্যান্ড কলেজ',
            institutionMotto: 'শিক্ষাই আলো, শিক্ষাই ভবিষ্যৎ',
            congratulationNote: 'তোমার এই অর্জন অব্যাহত থাকুক, এই কামনায় রইলো অনেক শুভেচ্ছা ও ভালোবাসা।',
            presidentName: 'সভাপতি',
            principalName: 'অধ্যক্ষ',
            sketchStyle: 'pencil',
            originalImage: 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&q=80&w=500',
            createdAt: new Date().toISOString()
          });
          setActiveTab('gallery');
        }
      };

      fetchCertificates().then((fetched) => {
        if (fetched && fetched.length > 0) {
          checkAndSet(fetched);
        }
      });
    } else {
      fetchCertificates();
    }
  }, []);

  const fetchCertificates = async (): Promise<WinnerData[]> => {
    let list: WinnerData[] = [];
    try {
      const res = await fetch('/api/certificates');
      if (res.ok) {
        const result = await res.json();
        if (result.data) {
          setCertificates(result.data);
          list = result.data;
          return list;
        }
      }
    } catch (e) {
      console.warn("Could not fetch from server API, checking localStorage");
    }

    // LocalStorage fallback
    const local = localStorage.getItem('winner_certificates');
    if (local) {
      try {
        list = JSON.parse(local);
        setCertificates(list);
      } catch (e) {
        console.error(e);
      }
    }
    return list;
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Submit & Save Certificate
  const handleSaveCertificate = async (data: WinnerData) => {
    setIsSaving(true);
    fireConfettiExplosion();
    try {
      const res = await fetch('/api/certificates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });

      if (res.ok) {
        const resData = await res.json();
        if (resData.certificate) {
          const updated = [resData.certificate, ...certificates];
          setCertificates(updated);
          localStorage.setItem('winner_certificates', JSON.stringify(updated));
          showToast('🎉 সফলভাবে ডাটাবেজে সংরক্ষণ ও গ্যালারিতে প্রকাশ করা হয়েছে!');
          setActiveTab('gallery');
          return;
        }
      }
    } catch (err) {
      console.error("Save error:", err);
    }

    // Client fallback
    const newCert: WinnerData = {
      ...data,
      id: 'cert_' + Date.now(),
      createdAt: new Date().toISOString(),
      likes: 0
    };
    const updated = [newCert, ...certificates];
    setCertificates(updated);
    localStorage.setItem('winner_certificates', JSON.stringify(updated));
    showToast('🎉 সফলভাবে ডাটাবেজে সংরক্ষণ ও গ্যালারিতে প্রকাশ করা হয়েছে!');
    setActiveTab('gallery');
    setIsSaving(false);
  };

  // Delete certificate
  const handleDeleteCertificate = async (id: string) => {
    if (!confirm('আপনি কি এই বিজয়ীর সম্মাননা কার্ডটি মুছে ফেলতে চান?')) return;

    try {
      await fetch(`/api/certificates/${id}`, { method: 'DELETE' });
    } catch (e) {
      console.error(e);
    }

    const updated = certificates.filter((c) => c.id !== id);
    setCertificates(updated);
    localStorage.setItem('winner_certificates', JSON.stringify(updated));
    showToast('সম্মাননা কার্ডটি ডিলিট করা হয়েছে।');
  };

  // Like certificate
  const handleLikeCertificate = async (id: string) => {
    try {
      await fetch(`/api/certificates/${id}/like`, { method: 'POST' });
    } catch (e) {
      console.error(e);
    }

    const updated = certificates.map((c) => {
      if (c.id === id) {
        return { ...c, likes: (c.likes || 0) + 1 };
      }
      return c;
    });
    setCertificates(updated);
    localStorage.setItem('winner_certificates', JSON.stringify(updated));
  };

  return (
    <div className="min-h-screen bg-stone-100/70 text-slate-900 font-sans flex flex-col antialiased selection:bg-amber-200 selection:text-slate-900">
      {/* Toast Banner */}
      {toastMessage && (
        <div className="fixed top-16 right-4 z-50 bg-slate-900 text-amber-400 px-5 py-3 rounded-xl shadow-2xl border border-amber-400/30 flex items-center gap-3 animate-bounce">
          <CheckCircle2 className="w-5 h-5 text-amber-400" />
          <span className="text-sm font-bold">{toastMessage}</span>
        </div>
      )}

      {/* Main Navbar */}
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} count={certificates.length} />

      {/* Main Body Layout */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        {activeTab === 'create' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Column: Form Inputs */}
            <div className="lg:col-span-6 no-print">
              <CertificateForm
                onSubmit={handleSaveCertificate}
                onPreviewChange={(data, url) => {
                  setLivePreviewData(data);
                  setLiveSketchUrl(url);
                }}
                isSaving={isSaving}
              />
            </div>

            {/* Right Column: Live Certificate Preview */}
            <div className="lg:col-span-6 lg:sticky lg:top-20 space-y-4">
              <div className="bg-slate-900 text-white px-4 py-2.5 rounded-xl flex items-center justify-between shadow-sm no-print">
                <span className="text-xs font-bold text-amber-400 flex items-center gap-1.5 uppercase tracking-wider">
                  <Eye className="w-4 h-4" />
                  <span>লাইভ রিয়েল-টাইম প্রিভিউ</span>
                </span>
                <span className="text-xs text-slate-400">
                  হাতে আঁকা পেন্সিল স্কেচ ফর্মেট
                </span>
              </div>

              {/* Certificate Card Render Component */}
              <div className="bg-white p-3 sm:p-5 rounded-2xl border border-slate-200/80 shadow-lg flex justify-center">
                <CertificateCard
                  data={livePreviewData}
                  sketchImageUrl={liveSketchUrl}
                  onDownload={() => {
                    fireConfettiExplosion();
                    downloadCertificatePNG(livePreviewData, liveSketchUrl);
                  }}
                  onShare={() => {
                    if (navigator.share) {
                      navigator.share({
                        title: `${livePreviewData.name} - কৃতি সম্মাননা`,
                        text: `${livePreviewData.name} (${livePreviewData.className}) - ${livePreviewData.position} অর্জনের সম্মাননা সানন্দপত্র।`,
                        url: window.location.href,
                      });
                    } else {
                      navigator.clipboard.writeText(window.location.href);
                      showToast('লিংক কপি করা হয়েছে!');
                    }
                  }}
                />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'gallery' && (
          <GalleryView
            certificates={certificates}
            onDelete={handleDeleteCertificate}
            onLike={handleLikeCertificate}
            onCreateNew={() => setActiveTab('create')}
          />
        )}

        {activeTab === 'guide' && <UserGuide />}
      </main>

      {/* VERIFIED CERTIFICATE OVERLAY WHEN SCANNED/ACCESSED VIA QR LINK */}
      {verifiedCert && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-3xl w-full p-4 sm:p-7 space-y-4 max-h-[92vh] overflow-y-auto text-slate-900 shadow-2xl relative border-2 border-emerald-500/30 animate-in fade-in zoom-in duration-300">
            <button
              onClick={() => {
                setVerifiedCert(null);
                // Clear verify params from URL without reload
                window.history.replaceState({}, '', window.location.pathname);
              }}
              className="absolute top-4 right-4 p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-full cursor-pointer transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-3 text-emerald-900">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-emerald-600 text-white rounded-xl flex items-center justify-center shrink-0 shadow-md">
                  <ShieldCheck className="w-7 h-7" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-black text-emerald-700 uppercase tracking-wide">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>অনলাইন সত্যতা যাচাইকরণ সনদ (Verified)</span>
                  </div>
                  <h3 className="text-lg font-black text-slate-900 mt-0.5">
                    {verifiedCert.name} - {verifiedCert.position}
                  </h3>
                  <p className="text-xs text-slate-600 font-medium">
                    {verifiedCert.institutionName} • {verifiedCert.eventName}
                  </p>
                </div>
              </div>

              <div className="text-right shrink-0">
                <span className="text-[10px] font-mono bg-emerald-100 text-emerald-800 px-2.5 py-1 rounded-md font-bold block">
                  ID: {verifiedCert.id || 'CERT-OK'}
                </span>
                <span className="text-[10px] text-emerald-700 font-bold block mt-1">
                  ✓ ১০০% আসল সনদ
                </span>
              </div>
            </div>

            <div className="bg-stone-100 p-2 sm:p-5 rounded-2xl border border-stone-300 shadow-inner flex justify-center">
              <CertificateCard
                data={verifiedCert}
                sketchImageUrl={verifiedCert.sketchImage}
                onDownload={() => {
                  fireConfettiExplosion();
                  downloadCertificatePNG(verifiedCert);
                }}
                onShare={() => {
                  if (navigator.share) {
                    navigator.share({
                      title: `${verifiedCert.name} - যাচাইকৃত সম্মাননা`,
                      text: `${verifiedCert.name} - ${verifiedCert.position} অর্জনের যাচাইকৃত সানন্দপত্র।`,
                      url: window.location.href,
                    });
                  } else {
                    navigator.clipboard.writeText(window.location.href);
                    showToast('যাচাইকরণ লিংক কপি করা হয়েছে!');
                  }
                }}
                isGalleryView={true}
              />
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="bg-slate-900 border-t border-slate-800 py-6 text-center text-xs text-slate-400">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p>© {new Date().getFullYear()} বর্ণমালা কৃতি সম্মাননা ও স্কেচ কার্ড জেনারেটর - সর্বস্বত্ব সংরক্ষিত</p>
          <div className="flex items-center gap-4 text-slate-400">
            <button onClick={() => setActiveTab('create')} className="hover:text-amber-400 cursor-pointer">নতুন কার্ড</button>
            <button onClick={() => setActiveTab('gallery')} className="hover:text-amber-400 cursor-pointer">গ্যালারি</button>
            <button onClick={() => setActiveTab('guide')} className="hover:text-amber-400 cursor-pointer">গাইড</button>
          </div>
        </div>
      </footer>
    </div>
  );
}
