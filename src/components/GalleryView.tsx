import React, { useState } from 'react';
import { WinnerData } from '../types';
import { CertificateCard } from './CertificateCard';
import { downloadCertificatePNG } from '../utils/canvasExporter';
import { fireConfettiExplosion } from '../utils/confetti';
import {
  Search,
  Filter,
  Trash2,
  Eye,
  Download,
  Heart,
  Sparkles,
  Award,
  Grid,
  X,
  Plus,
  QrCode,
  ShieldCheck
} from 'lucide-react';

interface GalleryViewProps {
  certificates: WinnerData[];
  onDelete: (id: string) => void;
  onLike: (id: string) => void;
  onCreateNew: () => void;
}

export const GalleryView: React.FC<GalleryViewProps> = ({
  certificates,
  onDelete,
  onLike,
  onCreateNew
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedClass, setSelectedClass] = useState('ALL');
  const [selectedCert, setSelectedCert] = useState<WinnerData | null>(null);

  // Filter list
  const filteredCerts = certificates.filter((cert) => {
    const matchesSearch =
      cert.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      cert.eventName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      cert.position.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesClass = selectedClass === 'ALL' || cert.className === selectedClass;

    return matchesSearch && matchesClass;
  });

  // Extract unique classes
  const uniqueClasses = Array.from(new Set(certificates.map((c) => c.className))).filter(Boolean);

  return (
    <div className="space-y-6">
      {/* Top Banner & Action */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Grid className="w-6 h-6 text-indigo-600" />
            <span>প্রকাশিত কৃতি শিক্ষার্থী সম্মাননা গ্যালারি</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            ডাটাবেজে সংরক্ষিত মোট {certificates.length} টি বিজয়ীর সানন্দপত্র কার্ড
          </p>
        </div>

        <button
          onClick={onCreateNew}
          className="flex items-center gap-2 px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-sm font-bold shadow-sm transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4 text-amber-400" />
          <span>নতুন কার্ড তৈরি করুন</span>
        </button>
      </div>

      {/* Filter and Search Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3">
        {/* Search Bar */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="বিজয়ীর নাম, ইভেন্ট বা অবস্থান দিয়ে খুঁজুন..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-slate-900"
          />
        </div>

        {/* Filter Dropdown */}
        <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-xl border border-slate-200">
          <Filter className="w-4 h-4 text-slate-500" />
          <span className="text-xs font-bold text-slate-600">শ্রেণি:</span>
          <select
            value={selectedClass}
            onChange={(e) => setSelectedClass(e.target.value)}
            className="text-xs font-bold text-slate-900 bg-transparent focus:outline-none cursor-pointer"
          >
            <option value="ALL">সকল শ্রেণি</option>
            {uniqueClasses.map((cls) => (
              <option key={cls} value={cls}>
                {cls}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Gallery Cards Grid */}
      {filteredCerts.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center space-y-4">
          <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto text-slate-400">
            <Award className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-slate-800">কোনো সম্মাননা কার্ড পাওয়া যায়নি</h3>
          <p className="text-sm text-slate-500 max-w-md mx-auto">
            ইনপুট ফর্মে তথ্য ও ছবি দিয়ে আপনার প্রথম বিজয়ী শিক্ষার্থীর সম্মাননা স্কেচ কার্ড তৈরি করে নিন!
          </p>
          <button
            onClick={onCreateNew}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-slate-900 text-white font-bold text-sm rounded-xl hover:bg-slate-800 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4 text-amber-400" />
            <span>নতুন বিজয়ী ইনপুট দিন</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCerts.map((cert) => {
            const displayImg = cert.sketchImage || cert.originalImage;

            return (
              <div
                key={cert.id}
                className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col justify-between group"
              >
                {/* Card Top Preview Header */}
                <div className="relative bg-[#FAF8F5] p-4 border-b border-slate-100 flex items-center gap-3">
                  <div className="w-20 h-24 rounded-lg border-2 border-slate-800 overflow-hidden bg-stone-100 shrink-0">
                    {displayImg ? (
                      <img src={displayImg} alt={cert.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-slate-400">
                        <Sparkles className="w-6 h-6" />
                      </div>
                    )}
                  </div>

                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="inline-block bg-slate-900 text-amber-400 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                        {cert.position}
                      </span>
                      <span className="inline-flex items-center gap-1 bg-emerald-100 text-emerald-800 text-[9px] font-bold px-1.5 py-0.5 rounded-full border border-emerald-200">
                        <ShieldCheck className="w-3 h-3 text-emerald-600" />
                        <span>QR সত্যতা নিশ্চিত</span>
                      </span>
                    </div>
                    <h4 className="font-extrabold text-slate-900 text-base truncate">{cert.name}</h4>
                    <p className="text-xs text-slate-600 font-medium">
                      শ্রেণি: {cert.className} | রোল: {cert.roll}
                    </p>
                    <p className="text-[11px] text-slate-500 truncate">{cert.eventName}</p>
                  </div>
                </div>

                {/* Card Note Teaser */}
                <div className="p-4 bg-white flex-1 flex flex-col justify-between space-y-3">
                  <p className="text-xs text-slate-600 italic line-clamp-2 bg-stone-50 p-2.5 rounded-lg border border-stone-150">
                    "{cert.congratulationNote}"
                  </p>

                  <div className="flex items-center justify-between text-xs text-slate-400 pt-2 border-t border-slate-100">
                    <span>{cert.institutionName}</span>
                    <span>{cert.createdAt ? new Date(cert.createdAt).toLocaleDateString('bn-BD') : ''}</span>
                  </div>
                </div>

                {/* Card Action Controls */}
                <div className="px-4 py-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
                  <button
                    onClick={() => setSelectedCert(cert)}
                    className="flex items-center gap-1.5 text-xs font-bold text-slate-900 hover:text-indigo-600 transition-colors cursor-pointer"
                  >
                    <Eye className="w-4 h-4" />
                    <span>ফুল ভিও</span>
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        fireConfettiExplosion();
                        downloadCertificatePNG(cert);
                      }}
                      title="ডাউনলোড PNG"
                      className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
                    >
                      <Download className="w-4 h-4" />
                    </button>

                    {cert.id && (
                      <button
                        onClick={() => onLike(cert.id!)}
                        title="লাইক দিন"
                        className="flex items-center gap-1 text-xs font-semibold text-rose-600 bg-rose-50 px-2 py-1 rounded-lg border border-rose-100 hover:bg-rose-100 transition-colors cursor-pointer"
                      >
                        <Heart className="w-3.5 h-3.5 fill-rose-500" />
                        <span>{cert.likes || 0}</span>
                      </button>
                    )}

                    {cert.id && (
                      <button
                        onClick={() => onDelete(cert.id!)}
                        title="মুছে ফেলুন"
                        className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* FULL PREVIEW MODAL */}
      {selectedCert && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
          <div className="relative bg-stone-900 rounded-2xl max-w-3xl w-full p-4 sm:p-6 space-y-4 max-h-[90vh] overflow-y-auto text-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-stone-800 pb-3">
              <h3 className="font-bold text-lg text-amber-400 flex items-center gap-2">
                <Award className="w-5 h-5" />
                <span>{selectedCert.name} - কৃতি সম্মাননা সানন্দপত্র</span>
              </h3>
              <button
                onClick={() => setSelectedCert(null)}
                className="p-1.5 bg-stone-800 hover:bg-stone-700 text-stone-300 rounded-full transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex justify-center bg-stone-950 p-2 sm:p-4 rounded-xl">
              <CertificateCard
                data={selectedCert}
                sketchImageUrl={selectedCert.sketchImage}
                onDownload={() => {
                  fireConfettiExplosion();
                  downloadCertificatePNG(selectedCert);
                }}
                isGalleryView={true}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
