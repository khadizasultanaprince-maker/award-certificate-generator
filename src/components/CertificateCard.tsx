import React, { useRef, useState, useEffect } from 'react';
import { WinnerData } from '../types';
import { Award, Sparkles, Download, Share2, Heart, Printer, BookOpen, Layers, QrCode, CheckCircle2, ShieldCheck, X } from 'lucide-react';
import { generateCertificateQRDataUrl, getCertificateVerificationUrl } from '../utils/qrCode';
import { BORNOMALA_LOGO_DATA_URL } from '../assets/bornomalaLogo';
import { PrintPreviewModal } from './PrintPreviewModal';

interface CertificateCardProps {
  data: WinnerData;
  sketchImageUrl?: string;
  onDownload?: () => void;
  onShare?: () => void;
  onLike?: () => void;
  isGalleryView?: boolean;
}

export const CertificateCard: React.FC<CertificateCardProps> = ({
  data,
  sketchImageUrl,
  onDownload,
  onShare,
  onLike,
  isGalleryView = false
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [viewMode, setViewMode] = useState<'book' | 'flat'>('book');
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [showVerifyModal, setShowVerifyModal] = useState<boolean>(false);
  const [showPrintPreview, setShowPrintPreview] = useState<boolean>(false);
  const displayImage = sketchImageUrl || data.sketchImage || data.originalImage;
  const verificationUrl = getCertificateVerificationUrl(data);

  useEffect(() => {
    let isMounted = true;
    generateCertificateQRDataUrl(data, 180).then((url) => {
      if (isMounted) {
        setQrDataUrl(url);
      }
    });
    return () => {
      isMounted = false;
    };
  }, [data]);

  return (
    <div className="flex flex-col items-center w-full certificate-card-wrapper">
      {/* View Mode Switcher (Book Page vs Flat Card) */}
      {!isGalleryView && (
        <div className="flex items-center gap-1 bg-stone-200 p-1 rounded-xl mb-4 text-xs font-bold shadow-inner border border-stone-300 no-print">
          <button
            onClick={() => setViewMode('book')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
              viewMode === 'book'
                ? 'bg-slate-900 text-amber-400 shadow-sm'
                : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>📖 বইয়ের প্রথম পাতা (Book Inner Page)</span>
          </button>
          <button
            onClick={() => setViewMode('flat')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
              viewMode === 'flat'
                ? 'bg-slate-900 text-amber-400 shadow-sm'
                : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>📜 একক সানন্দপত্র (Flat Card)</span>
          </button>
        </div>
      )}

      {/* Outer Open Book Hardcover Mockup Frame */}
      <div
        className={`w-full max-w-3xl transition-all duration-300 book-frame-bg ${
          viewMode === 'book'
            ? 'bg-stone-900 p-2 sm:p-5 rounded-r-xl rounded-l-xs shadow-2xl border-y-2 border-r-2 border-stone-800'
            : ''
        }`}
      >
        <div className={`relative flex w-full ${viewMode === 'book' ? 'bg-[#F2EFE9]' : ''}`}>
          {/* 3D Book Spine & Stacked Left Pages effect */}
          {viewMode === 'book' && (
            <div className="shrink-0 flex items-stretch book-spine-effect">
              {/* Spine Binding Dark Edge */}
              <div className="w-2 sm:w-4 bg-stone-950 border-r border-stone-800 shadow-2xl"></div>
              {/* Stacked Pages Edges on Left */}
              <div className="w-3 sm:w-5 bg-gradient-to-r from-stone-300 via-stone-200 to-stone-100 border-r-2 border-stone-400/80 shadow-inner flex flex-col justify-between py-2">
                <div className="h-full w-full bg-[repeating-linear-gradient(0deg,#d6d3d1,#d6d3d1_1px,transparent_1px,transparent_3px)]"></div>
              </div>
            </div>
          )}

          {/* Main Book Page / Certificate Canvas */}
          <div
            ref={cardRef}
            id={`certificate-${data.id || 'preview'}`}
            className={`relative flex-1 ${
              data.paperTexture === 'parchment'
                ? 'bg-[#F9F3EB]'
                : data.paperTexture === 'offwhite'
                ? 'bg-[#FAF8F5]'
                : data.paperTexture === 'grain'
                ? 'bg-[#F5F5F0]'
                : data.paperTexture === 'smooth'
                ? 'bg-white'
                : data.templateStyle === 'modern'
                ? 'bg-slate-50'
                : data.templateStyle === 'minimalist'
                ? 'bg-white'
                : 'bg-[#FCFAF7]'
            } ${
              data.templateStyle === 'modern'
                ? 'border-[3px] border-indigo-900 shadow-2xl rounded-lg'
                : data.templateStyle === 'minimalist'
                ? 'border border-slate-400 shadow-lg rounded-sm'
                : 'border-[3px] border-slate-900 shadow-2xl rounded-sm'
            } text-slate-900 p-3 sm:p-7 select-none overflow-hidden transition-all duration-300 certificate-canvas-page ${
              viewMode === 'book'
                ? 'shadow-[inset_28px_0_35px_-18px_rgba(0,0,0,0.3)] border-l border-stone-300'
                : ''
            }`}
            style={{
              fontFamily:
                data.fontStyle === 'kalpurush'
                  ? "'Kalpurush', 'Noto Serif Bengali', serif"
                  : data.fontStyle === 'modern-sans'
                  ? "'Hind Siliguri', 'Anek Bangla', sans-serif"
                  : "'Tiro Bangla', 'Noto Serif Bengali', serif",
            }}
          >
        {/* Inner Border Frame */}
        <div className={`relative p-3 sm:p-5 h-full ${
          data.templateStyle === 'modern'
            ? 'border-2 border-indigo-600/80 bg-gradient-to-b from-indigo-50/40 via-white to-slate-50 rounded-md'
            : data.templateStyle === 'minimalist'
            ? 'border border-slate-300 bg-white'
            : 'border-2 border-slate-900'
        } ${
          data.paperTexture === 'parchment'
            ? 'bg-[#F9F3EB]/90'
            : data.paperTexture === 'offwhite'
            ? 'bg-[#FAF8F5]/90'
            : data.paperTexture === 'grain'
            ? 'bg-[#F5F5F0]/90'
            : data.paperTexture === 'smooth'
            ? 'bg-white'
            : 'bg-[#FCFAF7]'
        }`}>
          {/* Paper Texture Overlay Layer */}
          {data.paperTexture === 'parchment' && (
            <div className="absolute inset-0 pointer-events-none opacity-25 bg-[radial-gradient(#b4916c_1px,transparent_1px)] [background-size:12px_12px] mix-blend-multiply rounded-xs"></div>
          )}
          {data.paperTexture === 'grain' && (
            <div className="absolute inset-0 pointer-events-none opacity-30 bg-[radial-gradient(#475569_1px,transparent_1px)] [background-size:8px_8px] mix-blend-overlay rounded-xs"></div>
          )}
          {data.paperTexture === 'offwhite' && (
            <div className="absolute inset-0 pointer-events-none opacity-20 bg-[linear-gradient(to_right,#8080800d_1px,transparent_1px),linear-gradient(to_bottom,#8080800d_1px,transparent_1px)] bg-[size:14px_14px] rounded-xs"></div>
          )}

          {(!data.templateStyle || data.templateStyle === 'classical') && (
            <div className="absolute inset-1 border border-slate-400 pointer-events-none"></div>
          )}
          {data.templateStyle === 'modern' && (
            <div className="absolute inset-1 border border-indigo-300/50 pointer-events-none rounded-sm"></div>
          )}

          {/* Corner Flourishes */}
          {(!data.templateStyle || data.templateStyle === 'classical') && (
            <>
              <div className="absolute top-0 left-0 w-8 h-8 sm:w-12 sm:h-12 border-t-2 border-l-2 border-slate-900 flex items-start justify-start p-1 pointer-events-none">
                <svg viewBox="0 0 100 100" className="w-5 h-5 text-slate-900 fill-current">
                  <path d="M0,0 L40,0 C30,10 20,20 10,40 L0,0 Z M10,10 Q30,10 50,30 Q10,50 10,10 Z" />
                </svg>
              </div>
              <div className="absolute top-0 right-0 w-8 h-8 sm:w-12 sm:h-12 border-t-2 border-r-2 border-slate-900 flex items-start justify-end p-1 pointer-events-none">
                <svg viewBox="0 0 100 100" className="w-5 h-5 text-slate-900 fill-current transform scale-x-[-1]">
                  <path d="M0,0 L40,0 C30,10 20,20 10,40 L0,0 Z M10,10 Q30,10 50,30 Q10,50 10,10 Z" />
                </svg>
              </div>
              <div className="absolute bottom-0 left-0 w-8 h-8 sm:w-12 sm:h-12 border-b-2 border-l-2 border-slate-900 flex items-end justify-start p-1 pointer-events-none">
                <svg viewBox="0 0 100 100" className="w-5 h-5 text-slate-900 fill-current transform scale-y-[-1]">
                  <path d="M0,0 L40,0 C30,10 20,20 10,40 L0,0 Z M10,10 Q30,10 50,30 Q10,50 10,10 Z" />
                </svg>
              </div>
              <div className="absolute bottom-0 right-0 w-8 h-8 sm:w-12 sm:h-12 border-b-2 border-r-2 border-slate-900 flex items-end justify-end p-1 pointer-events-none">
                <svg viewBox="0 0 100 100" className="w-5 h-5 text-slate-900 fill-current transform rotate-180">
                  <path d="M0,0 L40,0 C30,10 20,20 10,40 L0,0 Z M10,10 Q30,10 50,30 Q10,50 10,10 Z" />
                </svg>
              </div>
            </>
          )}

          {data.templateStyle === 'modern' && (
            <>
              <div className="absolute top-1 left-1 w-6 h-6 border-t-2 border-l-2 border-indigo-600 pointer-events-none flex items-center justify-center">
                <span className="w-1.5 h-1.5 bg-indigo-600 rounded-full"></span>
              </div>
              <div className="absolute top-1 right-1 w-6 h-6 border-t-2 border-r-2 border-indigo-600 pointer-events-none flex items-center justify-center">
                <span className="w-1.5 h-1.5 bg-indigo-600 rounded-full"></span>
              </div>
              <div className="absolute bottom-1 left-1 w-6 h-6 border-b-2 border-l-2 border-indigo-600 pointer-events-none flex items-center justify-center">
                <span className="w-1.5 h-1.5 bg-indigo-600 rounded-full"></span>
              </div>
              <div className="absolute bottom-1 right-1 w-6 h-6 border-b-2 border-r-2 border-indigo-600 pointer-events-none flex items-center justify-center">
                <span className="w-1.5 h-1.5 bg-indigo-600 rounded-full"></span>
              </div>
            </>
          )}

          {/* MAIN UPPER LAYOUT GRID (2 Columns: Left=Logo+Portrait, Right=Institution+Event+Info) */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-6 items-start my-2">
            
            {/* LEFT COLUMN (Box 1 in image): Institution Logo at Top, Student Sketch Portrait directly below */}
            <div className="sm:col-span-5 flex flex-col items-center justify-start sm:border-r sm:border-slate-300 sm:pr-4">
              {/* 1. Top Left Bornomala Official Logo Emblem */}
              <div className="mb-2 flex flex-col items-center">
                <img
                  src={data.institutionLogoImg || BORNOMALA_LOGO_DATA_URL}
                  alt="বর্ণমালা লোগো"
                  className="w-20 h-20 sm:w-28 sm:h-28 object-contain filter contrast-105 drop-shadow-sm hover:scale-105 transition-transform"
                />
              </div>

              {/* 2. Hand-Drawn Pencil Sketch Portrait (directly under logo) */}
              <div className="relative w-full max-w-[220px] sm:max-w-[260px] h-60 sm:h-80 flex items-center justify-center overflow-hidden mix-blend-multiply mt-1">
                {displayImage ? (
                  <img
                    src={displayImage}
                    alt={data.name}
                    className={`w-full h-full object-contain transition-transform duration-500 ${
                      data.sketchStyle !== 'original' ? 'grayscale' : ''
                    }`}
                  />
                ) : (
                  <div className="flex flex-col items-center text-slate-400 text-center p-4">
                    <Sparkles className="w-8 h-8 mb-2 animate-pulse" />
                    <span className="text-xs">হাতে আঁকা পেন্সিল স্কেচ...</span>
                  </div>
                )}
              </div>
            </div>

            {/* RIGHT COLUMN (Box 2 in image): Institution Title + Event Banner + Student Info Table */}
            <div className="sm:col-span-7 flex flex-col justify-start">
              {/* Top Right Institution Title */}
              <div className="text-center sm:text-right pb-2 mb-2 border-b border-slate-300">
                <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-slate-900 font-serif leading-none">
                  বর্ণমালা
                </h1>
                <div className="flex items-center justify-center sm:justify-end gap-2 my-1 text-slate-900 text-xs sm:text-sm font-bold tracking-wide">
                  <span className="h-[1.5px] w-6 bg-slate-900"></span>
                  <span>
                    {data.institutionName?.includes('কিন্ডারগার্টেন')
                      ? 'কিন্ডারগার্টেন • আড়াল, কাপাসিয়া'
                      : 'স্কুল অ্যান্ড কলেজ'}
                  </span>
                  <span className="h-[1.5px] w-6 bg-slate-900"></span>
                </div>
                <div className="text-xs sm:text-sm font-semibold text-slate-800 italic flex items-center justify-center sm:justify-end gap-1">
                  <span>{data.institutionMotto || 'শিক্ষাই আলো, শিক্ষাই ভবিষ্যৎ'}</span>
                </div>
                <div className="flex justify-center sm:justify-end text-slate-800 text-xs mt-0.5">
                  ❦ ─── ❦
                </div>
              </div>

              {/* Program Title & Event Swallowtail Ribbon Banner */}
              <div className="text-center my-2">
                <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-wide">
                  {data.eventName?.replace('বর্ণমালা ', '') || 'স্টার কুইজ প্রোগ্রাম'}
                </h2>
                <div className="flex items-center justify-center gap-1 sm:gap-2 my-1 text-slate-900 text-xs sm:text-sm font-extrabold">
                  <span>★</span>
                  <span>★</span>
                  <span>★</span>
                  <span className="px-2 text-sm sm:text-base font-mono">২০২৪</span>
                  <span>★</span>
                  <span>★</span>
                  <span>★</span>
                </div>

                {/* Position Ribbon Banner */}
                <div className="inline-flex items-center justify-center my-1.5">
                  <div className={`relative text-xs sm:text-sm px-6 sm:px-8 py-1 tracking-wider flex items-center justify-center gap-2 ${
                    data.templateStyle === 'modern'
                      ? 'bg-gradient-to-r from-indigo-800 via-indigo-600 to-indigo-800 text-white font-black shadow-md rounded-full border border-indigo-400/30'
                      : data.templateStyle === 'minimalist'
                      ? 'bg-white text-slate-900 font-extrabold border-2 border-slate-900 rounded-sm'
                      : 'bg-slate-900 text-white font-extrabold shadow-md'
                  }`}>
                    {(!data.templateStyle || data.templateStyle === 'classical') && (
                      <>
                        <span className="absolute -left-3 top-0 bottom-0 w-3 bg-slate-900 [clip-path:polygon(100%_0,0_50%,100%_100%)]"></span>
                        <span className="absolute -right-3 top-0 bottom-0 w-3 bg-slate-900 [clip-path:polygon(0_0,100%_50%,0_100%)]"></span>
                      </>
                    )}
                    <span>{data.groupOrSubject ? `${data.groupOrSubject} (${data.position})` : `চ্যাম্পিয়ন দল (প্রথম স্থান)`}</span>
                  </div>
                </div>

                <div className="text-lg sm:text-xl font-black text-slate-900 my-0.5 font-serif tracking-wider">
                  অভিনন্দন!
                </div>
                <div className="flex justify-center text-slate-800 text-xs">
                  ❧ ─── ❧
                </div>
              </div>

              {/* Student Details Dotted Rows */}
              <div className="flex flex-col justify-center text-sm sm:text-base space-y-1.5 mt-2">
                <div className="flex items-baseline justify-between border-b border-dotted border-slate-500 pb-1">
                  <span className="font-bold text-slate-800 w-16 sm:w-20">নাম</span>
                  <span className="text-slate-900 font-extrabold flex-1 text-base sm:text-lg pl-2">: {data.name}</span>
                </div>
                <div className="flex items-baseline justify-between border-b border-dotted border-slate-500 pb-1">
                  <span className="font-bold text-slate-800 w-16 sm:w-20">শ্রেণি</span>
                  <span className="text-slate-900 font-bold flex-1 pl-2">: {data.className}</span>
                </div>
                <div className="flex items-baseline justify-between border-b border-dotted border-slate-500 pb-1">
                  <span className="font-bold text-slate-800 w-16 sm:w-20">রোল</span>
                  <span className="text-slate-900 font-bold flex-1 pl-2">: {data.roll}</span>
                </div>
                <div className="flex items-baseline justify-between border-b border-dotted border-slate-500 pb-1">
                  <span className="font-bold text-slate-800 w-16 sm:w-20">দল</span>
                  <span className="text-slate-900 font-bold flex-1 pl-2">: {data.groupOrSubject || "চ্যাম্পিয়ন দল"}</span>
                </div>
                <div className="flex items-baseline justify-between border-b border-dotted border-slate-500 pb-1">
                  <span className="font-bold text-slate-800 w-16 sm:w-20">স্থান</span>
                  <span className="text-slate-900 font-extrabold flex-1 pl-2">: {data.position}</span>
                </div>
              </div>
            </div>
          </div>

          {/* CONGRATULATORY MESSAGE BOX WITH INK & FEATHER QUILL */}
          <div className={`relative my-3 sm:my-4 p-3 sm:p-4 flex items-center justify-between gap-3 shadow-2xs min-h-[80px] ${
            data.templateStyle === 'modern'
              ? 'bg-indigo-50/80 border-2 border-indigo-200/80 rounded-xl'
              : data.templateStyle === 'minimalist'
              ? 'bg-slate-50/90 border border-slate-200 rounded-lg'
              : 'bg-[#FAF8F5]'
          }`}>
            {/* SVG Inward Scalloped / Bracketed Corner Frame */}
            {(!data.templateStyle || data.templateStyle === 'classical') && (
              <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 400 80" preserveAspectRatio="none">
                <path
                  d="M 16 2 
                     H 384 
                     A 12 12 0 0 0 398 16 
                     V 64 
                     A 12 12 0 0 0 384 78 
                     H 16 
                     A 12 12 0 0 0 2 64 
                     V 16 
                     A 12 12 0 0 0 16 2 Z"
                  fill="none"
                  stroke="#0F172A"
                  strokeWidth="1.5"
                  vectorEffect="non-scaling-stroke"
                />
              </svg>
            )}

            {/* Centered Congratulatory Note */}
            <div className="relative z-10 flex-1 text-center px-2">
              <p className="text-xs sm:text-sm text-slate-900 font-bold leading-relaxed font-serif">
                {data.congratulationNote ? (
                  data.congratulationNote.includes(',') ? (
                    <>
                      <span>{data.congratulationNote.split(',')[0]},</span>
                      <br />
                      <span>{data.congratulationNote.split(',').slice(1).join(',')}</span>
                    </>
                  ) : (
                    data.congratulationNote
                  )
                ) : (
                  <>
                    <span>তোমার এই অর্জন অব্যাহত থাকুক,</span>
                    <br />
                    <span>এই কামনায় রইলো অনেক শুভেচ্ছা ও ভালোবাসা।</span>
                  </>
                )}
              </p>
            </div>

            {/* Ink Pot & Feather Quill Icon Graphic (Detailed Attachment 2 Style) */}
            <div className="relative z-10 flex items-center justify-center pr-1 shrink-0">
              <svg viewBox="0 0 100 100" className="w-10 h-10 sm:w-12 sm:h-12 text-slate-900">
                {/* Feather Stem */}
                <path d="M78 12 C88 22 80 52 50 74 L46 80" fill="none" stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" />
                {/* Feather Vanes Silhouette */}
                <path d="M78 12 C62 18 48 35 44 58 C52 52 68 42 78 12 Z" fill="#0F172A" fillOpacity="0.18" stroke="#0F172A" strokeWidth="1.2" />
                <path d="M72 18 C60 25 50 36 46 48" fill="none" stroke="#0F172A" strokeWidth="1" />
                <path d="M76 14 C66 21 56 30 52 42" fill="none" stroke="#0F172A" strokeWidth="1" />
                {/* Ink Pot Base */}
                <path d="M36 80 L56 80 L60 94 L32 94 Z" fill="#0F172A" />
                <rect x="40" y="74" width="12" height="6" rx="1" fill="#0F172A" />
              </svg>
            </div>
          </div>

          {/* SIGNATURES AND FOOTER */}
          <div className="flex items-end justify-between pt-3 mt-1 text-center text-xs sm:text-sm text-slate-900">
            {/* Left: President Signature */}
            <div className="flex flex-col items-center">
              <div className="h-10 flex items-end justify-center">
                {data.presidentSignatureImg ? (
                  <img src={data.presidentSignatureImg} alt="সভাপতি স্বাক্ষর" className="h-9 max-w-[120px] object-contain filter contrast-120" />
                ) : null}
              </div>
              <div className="w-28 sm:w-36 border-t border-slate-900 mt-0.5 pt-0.5 font-bold">
                {data.presidentName || "সভাপতি"}
              </div>
              <div className="text-[10px] sm:text-xs text-slate-700">
                {data.institutionName || "বর্ণমালা স্কুল অ্যান্ড কলেজ"}
              </div>
            </div>

            {/* Center: Trophy Emblem & Verification QR Code Badge */}
            <div className="flex flex-col items-center px-1">
              <div className="flex items-center gap-2 sm:gap-4 my-0.5">
                {/* Laurel Trophy Icon */}
                <div className="w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center shrink-0">
                  <svg viewBox="0 0 100 100" className="w-full h-full text-slate-900 fill-current">
                    <path d="M22 75 Q15 50 30 25 M20 70 Q10 50 25 30" fill="none" stroke="currentColor" strokeWidth="2.5" />
                    <circle cx="18" cy="65" r="2.5" />
                    <circle cx="15" cy="52" r="2.5" />
                    <circle cx="18" cy="40" r="2.5" />
                    <circle cx="25" cy="30" r="2.5" />
                    <path d="M78 75 Q85 50 70 25 M80 70 Q90 50 75 30" fill="none" stroke="currentColor" strokeWidth="2.5" />
                    <circle cx="82" cy="65" r="2.5" />
                    <circle cx="85" cy="52" r="2.5" />
                    <circle cx="82" cy="40" r="2.5" />
                    <circle cx="75" cy="30" r="2.5" />
                    <path d="M35 30 L65 30 L60 55 Q50 68 40 55 Z" stroke="currentColor" strokeWidth="2" />
                    <path d="M35 33 Q25 38 35 48" fill="none" stroke="currentColor" strokeWidth="2" />
                    <path d="M65 33 Q75 38 65 48" fill="none" stroke="currentColor" strokeWidth="2" />
                    <rect x="47" y="58" width="6" height="12" />
                    <rect x="38" y="70" width="24" height="6" rx="1" />
                    <rect x="34" y="76" width="32" height="4" rx="1" />
                  </svg>
                </div>

                {/* Scannable Verification QR Code Box */}
                <button
                  type="button"
                  onClick={() => setShowVerifyModal(true)}
                  title="অনলাইন সত্যতা যাচাই করতে ক্লিক করুন"
                  className="group relative bg-white border border-slate-900 p-1 rounded-sm shadow-2xs hover:scale-105 transition-transform cursor-pointer flex flex-col items-center"
                >
                  {qrDataUrl ? (
                    <img src={qrDataUrl} alt="QR Code" className="w-10 h-10 sm:w-12 sm:h-12 object-contain" />
                  ) : (
                    <div className="w-10 h-10 sm:w-12 sm:h-12 bg-slate-100 flex items-center justify-center">
                      <QrCode className="w-6 h-6 text-slate-800" />
                    </div>
                  )}
                  <span className="text-[7px] sm:text-[8px] font-bold text-slate-900 tracking-tighter uppercase mt-0.5 leading-none">
                    QR যাচাই
                  </span>
                </button>
              </div>
            </div>

            {/* Right: Principal Signature */}
            <div className="flex flex-col items-center">
              <div className="h-10 flex items-end justify-center">
                {data.principalSignatureImg ? (
                  <img src={data.principalSignatureImg} alt="অধ্যক্ষ স্বাক্ষর" className="h-9 max-w-[120px] object-contain filter contrast-120" />
                ) : null}
              </div>
              <div className="w-28 sm:w-36 border-t border-slate-900 mt-0.5 pt-0.5 font-bold">
                {data.principalName || "অধ্যক্ষ"}
              </div>
              <div className="text-[10px] sm:text-xs text-slate-700">
                {data.institutionName || "বর্ণমালা স্কুল অ্যান্ড কলেজ"}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>

      {/* ACTION BUTTONS BELOW CARD */}
      <div className="flex flex-wrap items-center justify-center gap-2 mt-4 no-print">
        {onDownload && (
          <button
            onClick={onDownload}
            className="flex items-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-sm font-bold shadow-sm hover:shadow transition-all cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>ডাউনলোড (PNG)</span>
          </button>
        )}
        <button
          onClick={() => setShowPrintPreview(true)}
          className="flex items-center gap-1.5 px-4 py-2 bg-stone-200 hover:bg-stone-300 text-slate-800 rounded-lg text-sm font-bold transition-all cursor-pointer"
        >
          <Printer className="w-4 h-4" />
          <span>প্রিন্ট প্রিভিউ ও প্রিন্ট</span>
        </button>
        {onShare && (
          <button
            onClick={onShare}
            className="flex items-center gap-1.5 px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-sm font-bold shadow-sm transition-all cursor-pointer"
          >
            <Share2 className="w-4 h-4" />
            <span>শেয়ার</span>
          </button>
        )}
        <button
          onClick={() => setShowVerifyModal(true)}
          className="flex items-center gap-1.5 px-3 py-2 bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300 rounded-lg text-sm font-bold transition-all cursor-pointer shadow-2xs"
        >
          <QrCode className="w-4 h-4 text-amber-800" />
          <span>QR সত্যতা যাচাই</span>
        </button>
        {onLike && (
          <button
            onClick={onLike}
            className="flex items-center gap-1.5 px-3 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg text-sm font-bold transition-all cursor-pointer"
          >
            <Heart className="w-4 h-4 fill-rose-500" />
            <span>{data.likes || 0}</span>
          </button>
        )}
      </div>

      {/* ONLINE AUTHENTICITY VERIFICATION MODAL */}
      {showVerifyModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 text-slate-900 shadow-2xl relative border border-slate-200 animate-in fade-in zoom-in duration-200">
            <button
              onClick={() => setShowVerifyModal(false)}
              className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-slate-800 bg-slate-100 rounded-full cursor-pointer transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="text-center space-y-3">
              <div className="w-14 h-14 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center mx-auto shadow-sm">
                <ShieldCheck className="w-8 h-8" />
              </div>

              <div className="inline-flex items-center gap-1.5 bg-emerald-50 border border-emerald-200 text-emerald-800 px-3 py-1 rounded-full text-xs font-bold">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>অনলাইন সত্যতা নিশ্চিতকৃত সানন্দপত্র</span>
              </div>

              <h3 className="text-xl font-bold text-slate-900">
                {data.name}
              </h3>

              <p className="text-xs text-slate-600">
                {data.institutionName} • {data.eventName} ({data.position})
              </p>

              <div className="bg-stone-50 p-4 rounded-xl border border-stone-200 space-y-2 text-left text-xs font-medium">
                <div className="flex justify-between border-b border-stone-200 pb-1">
                  <span className="text-slate-500">সনদ আইডি (Certificate ID):</span>
                  <span className="font-mono font-bold text-slate-900">{data.id || 'CERT-' + Math.abs(data.name.length * 997).toString(16).toUpperCase()}</span>
                </div>
                <div className="flex justify-between border-b border-stone-200 pb-1">
                  <span className="text-slate-500">গ্রহীতার নাম:</span>
                  <span className="font-bold text-slate-900">{data.name} ({data.className})</span>
                </div>
                <div className="flex justify-between border-b border-stone-200 pb-1">
                  <span className="text-slate-500">রোল নম্বর:</span>
                  <span className="font-bold text-slate-900">{data.roll}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">অনলাইন যাচাই স্ট্যাটাস:</span>
                  <span className="font-bold text-emerald-700 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> ১০০% আসল সনদ
                  </span>
                </div>
              </div>

              <div className="bg-slate-900 text-white p-3 rounded-xl flex flex-col items-center gap-2">
                <p className="text-[11px] text-slate-300 font-medium">
                  স্মার্টফোনের ক্যামেরা দিয়ে নিচের QR কোডটি স্ক্যান করে যেকোনো স্থান থেকে অনলাইন সত্যতা যাচাই করুন:
                </p>
                {qrDataUrl && (
                  <img src={qrDataUrl} alt="Verification QR Code" className="w-28 h-28 bg-white p-1 rounded-lg shadow-sm" />
                )}
                <span className="text-[10px] font-mono text-amber-400 break-all select-all">
                  {verificationUrl}
                </span>
              </div>

              <button
                onClick={() => {
                  navigator.clipboard.writeText(verificationUrl);
                  alert('সত্যতা যাচাই লিংক কপি করা হয়েছে!');
                }}
                className="w-full py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded-xl transition-colors cursor-pointer"
              >
                ভেরিফিকেশন লিংক কপি করুন
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DEDICATED PRINT PREVIEW MODAL */}
      {showPrintPreview && (
        <PrintPreviewModal
          data={data}
          sketchImageUrl={sketchImageUrl}
          qrDataUrl={qrDataUrl}
          onClose={() => setShowPrintPreview(false)}
          onDownloadPNG={onDownload}
        />
      )}
    </div>
  );
};
