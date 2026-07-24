import React, { useState } from 'react';
import JSZip from 'jszip';
import { WinnerData } from '../types';
import { CertificateCard } from './CertificateCard';
import { downloadCertificatePNG, getCertificatePNGBlob } from '../utils/canvasExporter';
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
  ShieldCheck,
  CheckSquare,
  Square,
  Archive,
  Loader2,
  CheckCircle2,
  FolderArchive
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

  // Bulk Selection State
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isZipping, setIsZipping] = useState(false);
  const [zipProgress, setZipProgress] = useState({ current: 0, total: 0 });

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

  // Toggle selection for a single certificate
  const toggleSelectCert = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // Toggle select all filtered certificates
  const isAllFilteredSelected =
    filteredCerts.length > 0 &&
    filteredCerts.every((c) => c.id && selectedIds.includes(c.id));

  const toggleSelectAllFiltered = () => {
    if (isAllFilteredSelected) {
      // Unselect all filtered
      const filteredIds = new Set(filteredCerts.map((c) => c.id).filter(Boolean) as string[]);
      setSelectedIds((prev) => prev.filter((id) => !filteredIds.has(id)));
    } else {
      // Select all filtered
      const filteredIds = filteredCerts.map((c) => c.id).filter(Boolean) as string[];
      const combined = Array.from(new Set([...selectedIds, ...filteredIds]));
      setSelectedIds(combined);
    }
  };

  // Bulk ZIP Download Handler
  const handleBulkZipDownload = async () => {
    const certsToDownload = certificates.filter((c) => c.id && selectedIds.includes(c.id));
    if (certsToDownload.length === 0) return;

    setIsZipping(true);
    setZipProgress({ current: 0, total: certsToDownload.length });

    try {
      const zip = new JSZip();
      const folder = zip.folder('Sanandapatra_Certificates') || zip;
      const usedFilenames = new Map<string, number>();

      for (let i = 0; i < certsToDownload.length; i++) {
        const cert = certsToDownload[i];
        setZipProgress({ current: i + 1, total: certsToDownload.length });

        // Generate PNG blob for certificate
        const blob = await getCertificatePNGBlob(cert);

        // Sanitize file name
        let baseName = `${cert.name.replace(/[^\w\u0980-\u09FF]/g, '_')}_${cert.className}_${cert.position}`;
        baseName = baseName.replace(/_+/g, '_');
        
        let fileName = `${baseName}.png`;
        if (usedFilenames.has(baseName)) {
          const count = usedFilenames.get(baseName)! + 1;
          usedFilenames.set(baseName, count);
          fileName = `${baseName}_(${count}).png`;
        } else {
          usedFilenames.set(baseName, 1);
        }

        folder.file(fileName, blob);
      }

      // Generate ZIP archive
      const zipBlob = await zip.generateAsync({ type: 'blob' });
      const downloadUrl = URL.createObjectURL(zipBlob);

      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = `Certificates_Package_Bornomala_${new Date().toISOString().slice(0, 10)}.zip`;
      link.click();
      URL.revokeObjectURL(downloadUrl);

      fireConfettiExplosion();
    } catch (error) {
      console.error('Error generating bulk ZIP file:', error);
      alert('জিপ ফাইল তৈরি করতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।');
    } finally {
      setIsZipping(false);
    }
  };

  // Bulk Delete Handler
  const handleBulkDelete = () => {
    if (selectedIds.length === 0) return;
    if (
      window.confirm(
        `আপনি কি নিশ্চিত যে নির্বাচন করা ${selectedIds.length} টি সম্মাননা সনদ মুছে ফেলতে চান?`
      )
    ) {
      selectedIds.forEach((id) => onDelete(id));
      setSelectedIds([]);
    }
  };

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

      {/* Filter and Search Toolbar with Select All Toggle */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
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

        {/* Filter Dropdown & Select All Controls */}
        <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
          <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-xl border border-slate-200">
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

          {/* Select All Filtered Toggle Button */}
          {filteredCerts.length > 0 && (
            <button
              onClick={toggleSelectAllFiltered}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                isAllFilteredSelected
                  ? 'bg-indigo-50 border-indigo-200 text-indigo-700'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              {isAllFilteredSelected ? (
                <CheckSquare className="w-4 h-4 text-indigo-600" />
              ) : (
                <Square className="w-4 h-4 text-slate-400" />
              )}
              <span>{isAllFilteredSelected ? 'সকলের সিলেক্ট বাতিল' : 'সবকয়টি সিলেক্ট করুন'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Sticky Bulk Action Banner (Appears when items are selected) */}
      {selectedIds.length > 0 && (
        <div className="sticky top-20 z-30 bg-slate-900 text-white p-4 rounded-2xl shadow-xl border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 animate-in fade-in slide-in-from-top-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-400/20 text-amber-400 flex items-center justify-center font-bold">
              <FolderArchive className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-sm sm:text-base text-amber-400">
                  {selectedIds.length} টি সানন্দপত্র কার্ড নির্বাচিত
                </span>
                <span className="text-[11px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded-full">
                  বাল্ক প্যাকেজ
                </span>
              </div>
              <p className="text-xs text-slate-400">
                এডমিন প্যানেল থেকে নির্বাচিত সকল কার্ড একসাথে ZIP ফাইল আকারে ডাউনলোড বা মুছুন
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-end flex-wrap">
            <button
              onClick={handleBulkZipDownload}
              disabled={isZipping}
              className="flex-1 sm:flex-initial flex items-center justify-center gap-2 px-5 py-2.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs sm:text-sm rounded-xl shadow-lg transition-all cursor-pointer disabled:opacity-50"
            >
              {isZipping ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-slate-950" />
                  <span>জিপ তৈরি হচ্ছে ({zipProgress.current}/{zipProgress.total})...</span>
                </>
              ) : (
                <>
                  <Archive className="w-4 h-4 text-slate-950" />
                  <span>ZIP ফাইল ডাউনলোড (PNGs)</span>
                </>
              )}
            </button>

            <button
              onClick={handleBulkDelete}
              disabled={isZipping}
              className="p-2.5 text-rose-400 hover:text-white bg-rose-950/60 hover:bg-rose-900 rounded-xl transition-colors cursor-pointer border border-rose-800/50"
              title="নির্বাচন করা কার্ডসমূহ একসাথে মুছে ফেলুন"
            >
              <Trash2 className="w-4 h-4" />
            </button>

            <button
              onClick={() => setSelectedIds([])}
              disabled={isZipping}
              className="p-2.5 text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-xl transition-colors cursor-pointer"
              title="সিলেকশন বাতিল করুন"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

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
            const isSelected = cert.id ? selectedIds.includes(cert.id) : false;

            return (
              <div
                key={cert.id}
                className={`bg-white rounded-2xl border transition-all duration-300 overflow-hidden flex flex-col justify-between group relative ${
                  isSelected
                    ? 'border-indigo-600 ring-2 ring-indigo-500/20 shadow-lg'
                    : 'border-slate-200 shadow-sm hover:shadow-xl'
                }`}
              >
                {/* Selection Checkbox Overlay */}
                {cert.id && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleSelectCert(cert.id!);
                    }}
                    className={`absolute top-3 left-3 z-20 p-1.5 rounded-lg border backdrop-blur-md transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-md scale-110'
                        : 'bg-white/80 text-slate-400 hover:text-slate-800 border-slate-300 hover:bg-white'
                    }`}
                    title={isSelected ? 'সিলেকশন তুলুন' : 'বাল্ক ডাউনলোডের জন্য সিলেক্ট করুন'}
                  >
                    {isSelected ? <CheckSquare className="w-4 h-4" /> : <Square className="w-4 h-4" />}
                  </button>
                )}

                {/* Card Top Preview Header */}
                <div className="relative bg-[#FAF8F5] p-4 border-b border-slate-100 flex items-center gap-3 pt-12">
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

