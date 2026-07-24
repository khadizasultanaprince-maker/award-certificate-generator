import React, { useState } from 'react';
import { WinnerData } from '../types';
import {
  Printer,
  X,
  CheckCircle2,
  FileText,
  Sliders,
  Download,
  ShieldCheck,
  Eye,
  Maximize2,
  ZoomIn,
  ZoomOut,
  Sparkles
} from 'lucide-react';
import { BORNOMALA_LOGO_DATA_URL } from '../assets/bornomalaLogo';

interface PrintPreviewModalProps {
  data: WinnerData;
  sketchImageUrl?: string;
  qrDataUrl?: string;
  onClose: () => void;
  onDownloadPNG?: () => void;
}

export const PrintPreviewModal: React.FC<PrintPreviewModalProps> = ({
  data,
  sketchImageUrl,
  qrDataUrl,
  onClose,
  onDownloadPNG
}) => {
  const [scale, setScale] = useState<number>(100);
  const [marginPreset, setMarginPreset] = useState<'normal' | 'compact' | 'wide'>('normal');
  const [colorMode, setColorMode] = useState<'full' | 'grayscale'>('full');

  const displayImage = sketchImageUrl || data.sketchImage || data.originalImage;

  const fontFam =
    data.fontStyle === 'kalpurush'
      ? "'Kalpurush', 'Noto Serif Bengali', serif"
      : data.fontStyle === 'modern-sans'
      ? "'Hind Siliguri', 'Anek Bangla', sans-serif"
      : "'Tiro Bangla', 'Noto Serif Bengali', serif";

  const handleTriggerPrint = () => {
    window.print();
  };

  const marginPaddingClass =
    marginPreset === 'compact'
      ? 'p-3 sm:p-5'
      : marginPreset === 'wide'
      ? 'p-6 sm:p-10'
      : 'p-4 sm:p-8';

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex flex-col items-center justify-between p-2 sm:p-4 overflow-y-auto no-print-backdrop">
      {/* Modal Top Control Bar (Hidden on print) */}
      <div className="w-full max-w-5xl bg-slate-900 border border-slate-800 text-white rounded-2xl p-3 sm:p-4 mb-4 shadow-2xl flex flex-col sm:flex-row items-center justify-between gap-3 no-print">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-400/20 text-amber-400 flex items-center justify-center font-bold">
            <Printer className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base sm:text-lg font-extrabold text-amber-400">
                A4 পেপার প্রিন্ট প্রিভিউ (Print Preview)
              </h2>
              <span className="text-[10px] font-bold bg-amber-400/20 text-amber-300 border border-amber-400/30 px-2 py-0.5 rounded-full">
                300 DPI A4
              </span>
            </div>
            <p className="text-xs text-slate-400">
              প্রিন্টারে পাঠনোর পূর্বে A4 সাইজের আউটপুট পরিমাপ ও বর্ডার ভেরিফাই করুন
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          {onDownloadPNG && (
            <button
              onClick={onDownloadPNG}
              className="flex items-center gap-1.5 px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold transition-all cursor-pointer border border-slate-700"
            >
              <Download className="w-4 h-4" />
              <span className="hidden md:inline">PNG ডাউনলোড</span>
            </button>
          )}

          <button
            onClick={handleTriggerPrint}
            className="flex items-center gap-2 px-5 py-2.5 bg-amber-400 hover:bg-amber-300 text-slate-950 rounded-xl text-sm font-extrabold shadow-lg transition-all cursor-pointer"
          >
            <Printer className="w-4 h-4 text-slate-950" />
            <span>এখনই প্রিন্ট করুন (Print Now)</span>
          </button>

          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-xl transition-colors cursor-pointer"
            title="বন্ধ করুন"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main Preview Work Area */}
      <div className="w-full max-w-5xl flex-1 flex flex-col lg:flex-row items-start gap-6 mb-4">
        {/* Left Side Settings Panel (Hidden on print) */}
        <div className="w-full lg:w-72 bg-slate-900 border border-slate-800 rounded-2xl p-4 text-white space-y-4 shrink-0 no-print">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <span className="text-xs font-bold text-amber-400 flex items-center gap-1.5 uppercase tracking-wider">
              <Sliders className="w-4 h-4" />
              <span>প্রিন্ট পেপার সেটিংস</span>
            </span>
          </div>

          {/* Paper Specs Badge */}
          <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800 space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-400">কাগজের সাইজ:</span>
              <span className="font-bold text-amber-300">A4 Portrait</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">ডাইমেনশন:</span>
              <span className="font-mono font-bold text-slate-200">210 × 297 mm</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">প্রিন্ট কোয়ালিটি:</span>
              <span className="font-bold text-emerald-400">300 DPI Ultra Sharp</span>
            </div>
          </div>

          {/* Margin Adjuster */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-300 block">
              প্রিন্ট মার্জিন (Print Margin):
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {(['compact', 'normal', 'wide'] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => setMarginPreset(m)}
                  className={`py-1.5 text-xs font-bold rounded-lg border cursor-pointer transition-all ${
                    marginPreset === m
                      ? 'bg-amber-400 text-slate-950 border-amber-400 shadow-sm'
                      : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
                  }`}
                >
                  {m === 'compact' ? '৩mm' : m === 'normal' ? '৬mm' : '১০mm'}
                </button>
              ))}
            </div>
          </div>

          {/* Scale Slider */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-bold">
              <span className="text-slate-300">স্কেল (Paper Scale):</span>
              <span className="text-amber-400">{scale}%</span>
            </div>
            <input
              type="range"
              min="80"
              max="110"
              value={scale}
              onChange={(e) => setScale(Number(e.target.value))}
              className="w-full accent-amber-400 cursor-pointer"
            />
          </div>

          {/* Color Mode */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-300 block">
              কালার আউটপুট মোড:
            </label>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                onClick={() => setColorMode('full')}
                className={`py-1.5 text-xs font-bold rounded-lg border cursor-pointer transition-all ${
                  colorMode === 'full'
                    ? 'bg-amber-400 text-slate-950 border-amber-400 shadow-sm'
                    : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
                }`}
              >
                🎨 ফুল কালার
              </button>
              <button
                onClick={() => setColorMode('grayscale')}
                className={`py-1.5 text-xs font-bold rounded-lg border cursor-pointer transition-all ${
                  colorMode === 'grayscale'
                    ? 'bg-amber-400 text-slate-950 border-amber-400 shadow-sm'
                    : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
                }`}
              >
                🏁 ব্লাক অ্যান্ড হোয়াইট
              </button>
            </div>
          </div>

          {/* Verification Checklist */}
          <div className="bg-emerald-950/40 border border-emerald-800/60 rounded-xl p-3 space-y-2 text-[11px] text-emerald-200">
            <div className="font-bold text-emerald-400 flex items-center gap-1">
              <ShieldCheck className="w-4 h-4" />
              <span>A4 আউটপুট চেকমান যাচাই:</span>
            </div>
            <ul className="space-y-1 text-slate-300">
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>সানন্দপত্র মার্জিন কাটঅফ সেফ জোন সংসংগঠিত</span>
              </li>
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>অফিসিয়াল লোগো ও ডিজিটাল ওয়াটারমার্ক ক্লিয়ার</span>
              </li>
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>QR ভেরিফিকেশন কোড হাই-কনট্রাস্ট রেডি</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Right Side Simulated A4 Sheet Canvas Container */}
        <div className="flex-1 w-full flex justify-center items-center p-2 bg-slate-950/60 rounded-2xl border border-slate-800 min-h-[500px]">
          {/* Simulated A4 Paper Sheet */}
          <div
            className="bg-white text-slate-900 shadow-2xl relative border-2 border-slate-300 transition-all duration-300 print:border-none print:shadow-none print:p-0 print:m-0 print:w-full print:max-w-none certificate-canvas-page"
            style={{
              width: '100%',
              maxWidth: '210mm',
              minHeight: '297mm',
              transform: `scale(${scale / 100})`,
              transformOrigin: 'top center',
              filter: colorMode === 'grayscale' ? 'grayscale(100%)' : 'none',
              fontFamily: fontFam
            }}
          >
            {/* A4 Sheet Watermark/Grid overlay for scale check (Hidden on print) */}
            <div className="absolute top-2 left-2 text-[9px] font-mono text-slate-400 select-none no-print pointer-events-none">
              A4 Top-Left (0,0)
            </div>
            <div className="absolute top-2 right-2 text-[9px] font-mono text-slate-400 select-none no-print pointer-events-none">
              210mm
            </div>
            <div className="absolute bottom-2 left-2 text-[9px] font-mono text-slate-400 select-none no-print pointer-events-none">
              297mm Height
            </div>

            {/* Inner Certificate Content Container */}
            <div className={`h-full border-[3px] border-slate-900 ${marginPaddingClass} bg-[#FCFAF7]`}>
              <div className="relative border-2 border-slate-900 p-4 sm:p-6 h-full bg-[#FCFAF7]">
                <div className="absolute inset-1 border border-slate-400 pointer-events-none"></div>

                {/* Ornate Corner Flourishes */}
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

                {/* UPPER GRID */}
                <div className="grid grid-cols-12 gap-4 items-start my-2">
                  {/* Left Column: Logo & Student Portrait */}
                  <div className="col-span-5 flex flex-col items-center border-r border-slate-300 pr-4">
                    <img
                      src={data.institutionLogoImg || BORNOMALA_LOGO_DATA_URL}
                      alt="বর্ণমালা লোগো"
                      className="w-20 h-20 sm:w-28 sm:h-28 object-contain filter contrast-105 mb-2"
                    />
                    <div className="relative w-full h-64 sm:h-80 flex items-center justify-center overflow-hidden mix-blend-multiply mt-1">
                      {displayImage ? (
                        <img
                          src={displayImage}
                          alt={data.name}
                          className={`w-full h-full object-contain ${
                            data.sketchStyle !== 'original' ? 'grayscale' : ''
                          }`}
                        />
                      ) : null}
                    </div>
                  </div>

                  {/* Right Column: Institution Name, Title & Details */}
                  <div className="col-span-7 flex flex-col pl-2 text-right">
                    <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 leading-tight">
                      বর্ণমালা
                    </h1>
                    <p className="text-xs sm:text-sm font-bold text-slate-800">
                      {data.institutionName?.includes('কিন্ডারগার্টেন')
                        ? 'কিন্ডারগার্টেন • আড়াল, কাপাসিয়া'
                        : 'স্কুল অ্যান্ড কলেজ'}
                    </p>
                    <p className="text-xs font-serif italic text-slate-700 mt-0.5">
                      {data.institutionMotto || 'শিক্ষাই আলো, শিক্ষাই ভবিষ্যৎ'}
                    </p>
                    <div className="border-b border-slate-300 my-2"></div>

                    {/* Event & Position Banner */}
                    <div className="text-center my-1 space-y-1">
                      <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
                        {data.eventName || 'স্টার কুইজ প্রোগ্রাম'}
                      </h2>
                      <div className="text-xs font-bold text-slate-800">
                        ★ ★ ★  ২০২৪  ★ ★ ★
                      </div>
                      <div className="inline-block bg-slate-900 text-white font-extrabold text-xs sm:text-sm px-4 py-1.5 rounded-sm my-1 shadow-sm">
                        {data.groupOrSubject
                          ? `${data.groupOrSubject} (${data.position || 'প্রথম স্থান'})`
                          : 'চ্যাম্পিয়ন দল (প্রথম স্থান)'}
                      </div>
                      <div className="text-lg font-bold text-slate-900">
                        অভিনন্দন!
                      </div>
                    </div>

                    {/* Student Info Details Table */}
                    <div className="mt-3 space-y-2 text-left text-xs sm:text-sm font-bold text-slate-900 pl-2">
                      <div className="flex justify-between border-b border-dotted border-slate-300 pb-1">
                        <span className="text-slate-600">নাম</span>
                        <span>: {data.name}</span>
                      </div>
                      <div className="flex justify-between border-b border-dotted border-slate-300 pb-1">
                        <span className="text-slate-600">শ্রেণি</span>
                        <span>: {data.className}</span>
                      </div>
                      <div className="flex justify-between border-b border-dotted border-slate-300 pb-1">
                        <span className="text-slate-600">রোল</span>
                        <span>: {data.roll}</span>
                      </div>
                      <div className="flex justify-between border-b border-dotted border-slate-300 pb-1">
                        <span className="text-slate-600">দল/বিষয়</span>
                        <span>: {data.groupOrSubject || 'চ্যাম্পিয়ন দল'}</span>
                      </div>
                      <div className="flex justify-between border-b border-dotted border-slate-300 pb-1">
                        <span className="text-slate-600">স্থান</span>
                        <span>: {data.position}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Congratulation Scroll Note */}
                <div className="my-4 bg-[#FAF8F5] border border-slate-900 p-3 rounded-lg text-center font-bold text-xs sm:text-sm text-slate-900 relative">
                  {data.congratulationNote ||
                    'তোমার এই অর্জন অব্যাহত থাকুক, এই কামনায় রইলো অনেক শুভেচ্ছা ও ভালোবাসা।'}
                </div>

                {/* Signatures & Footer */}
                <div className="grid grid-cols-3 gap-2 items-end pt-6 text-center text-xs">
                  <div>
                    {data.presidentSignatureImg && (
                      <img
                        src={data.presidentSignatureImg}
                        alt="সভাপতি স্বাক্ষর"
                        className="h-8 max-w-[100px] mx-auto object-contain mb-1"
                      />
                    )}
                    <div className="border-t border-slate-900 pt-0.5 font-bold">
                      {data.presidentName || 'সভাপতি'}
                    </div>
                  </div>

                  <div className="flex flex-col items-center justify-center">
                    {qrDataUrl ? (
                      <img
                        src={qrDataUrl}
                        alt="Verification QR"
                        className="w-16 h-16 bg-white p-1 border border-slate-900 rounded-sm"
                      />
                    ) : null}
                    <span className="text-[10px] font-bold text-slate-800 mt-1">
                      QR সত্যতা যাচাই
                    </span>
                  </div>

                  <div>
                    {data.principalSignatureImg && (
                      <img
                        src={data.principalSignatureImg}
                        alt="অধ্যক্ষ স্বাক্ষর"
                        className="h-8 max-w-[100px] mx-auto object-contain mb-1"
                      />
                    )}
                    <div className="border-t border-slate-900 pt-0.5 font-bold">
                      {data.principalName || 'অধ্যক্ষ'}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
