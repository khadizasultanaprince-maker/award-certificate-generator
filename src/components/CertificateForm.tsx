import React, { useState, useEffect, useRef } from 'react';
import { WinnerData, SketchStyle, SketchOption, BengaliFontStyle } from '../types';
import { generateSketch } from '../utils/sketchFilter';
import { BORNOMALA_LOGO_DATA_URL } from '../assets/bornomalaLogo';
import defaultStudentPhoto from '../assets/images/bangladeshi_school_student_1784886746181.jpg';
import {
  Upload,
  Sparkles,
  Wand2,
  Image as ImageIcon,
  Palette,
  User,
  GraduationCap,
  Award,
  BookOpen,
  Building2,
  CheckCircle2,
  Camera,
  RefreshCw,
  Type,
  Sun,
  SlidersHorizontal,
  Contrast,
  RotateCcw
} from 'lucide-react';

interface CertificateFormProps {
  initialData?: WinnerData;
  onSubmit: (data: WinnerData) => void;
  onPreviewChange: (data: WinnerData, sketchImgUrl: string) => void;
  isSaving: boolean;
}

const SKETCH_OPTIONS: SketchOption[] = [
  { id: 'pencil', name: '✏️ সফট গ্রাফাইট পেন্সিল (Soft Graphite Pencil)', description: 'মানসম্মত সফট গ্রাফাইট পেন্সিল পোর্ট্রেট স্কেচ (স্মুথ শেডিং)', icon: '✏️' },
  { id: 'charcoal', name: '✒️ ডার্ক চারকোল ড্রয়িং (Deep Charcoal Art)', description: 'গাঢ় চারকোল শেড, ড্রামাটিক কনট্রাস্ট ও আর্ট স্ট্রোক', icon: '✒️' },
  { id: 'lineart', name: '📐 ক্লিন লাইন আর্ট (Clean Line Art / Contour)', description: 'পরিষ্কার আউটলাইন ও সাবজেক্ট কনট্যুর ড্রয়িং', icon: '📐' },
  { id: 'crosshatch', name: '🖋️ ফাইন ক্রস-হ্যাচিং (Fine Cross-Hatching)', description: 'সূক্ষ্ম কলমের কোণাকুণি হ্যাচিং লাইন ও শৈল্পিক শেড', icon: '🖋️' },
  { id: 'ink', name: '🖌️ ভিনটেজ ইনক আর্ট (Vintage Ink Pen)', description: 'গাঢ় কালি ও পেনের হাই-কনট্রাস্ট ড্রয়িং', icon: '🖌️' },
  { id: 'sepia', name: '🎨 সেপিয়া ভিনটেজ স্কেচ (Antique Sepia)', description: 'ভিক্টোরিয়ান আমেজযুক্ত উষ্ঞ সেপিয়া স্কেচ', icon: '🎨' },
  { id: 'original', name: '📷 মূল কালার ছবি (Original Color Photo)', description: 'ফিল্টার ছাড়া আসল রঙিন ছবি', icon: '📷' },
];

const FONT_OPTIONS: { id: BengaliFontStyle; name: string; description: string; sample: string; badge?: string }[] = [
  {
    id: 'kalpurush',
    name: 'কালপুরুষ (Kalpurush)',
    description: 'বিশ্বখ্যাত ট্র্যাডিশনাল বাংলা টাইপফেস (প্রফেশনাল পাবলিশারদের পছন্দের ফন্ট)',
    sample: 'বর্ণমালা স্কুল অ্যান্ড কলেজ',
    badge: 'পাবলিশার চয়েস'
  },
  {
    id: 'classic-serif',
    name: 'টিরো বাংলা (Tiro Serif)',
    description: 'অভিজাত ও ফরমাল ক্লাসিক্যাল বাংলা শরীফ টাইপফেস',
    sample: 'স্টার কুইজ প্রোগ্রাম ২০২৪'
  },
  {
    id: 'modern-sans',
    name: 'হিন্দ শিলিগুড়ি (Modern Sans)',
    description: 'পরিস্কার, আধুনিক ও ক্লিন বাংলা সংসেফ ফন্ট',
    sample: 'অভিনন্দন! তোমার এই অর্জন...'
  }
];

const SAMPLE_AVATARS = [
  {
    name: 'তানভীর আহমেদ',
    url: defaultStudentPhoto,
    role: 'ছেলে শিক্ষার্থী (কুইজ ১ম)'
  },
  {
    name: 'সুমাইয়া রহমান',
    url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=500',
    role: 'মেয়ে শিক্ষার্থী (বিজ্ঞান ১ম)'
  },
  {
    name: 'রাফি আল হাসান',
    url: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=500',
    role: 'বালক চ্যাম্পিয়ন (খেলাধুলা)'
  }
];

export const CertificateForm: React.FC<CertificateFormProps> = ({
  initialData,
  onSubmit,
  onPreviewChange,
  isSaving
}) => {
  const [formData, setFormData] = useState<WinnerData>(
    initialData || {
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
      sketchIntensity: 5,
      fontStyle: 'kalpurush',
      originalImage: SAMPLE_AVATARS[0].url,
    }
  );

  const [sketchUrl, setSketchUrl] = useState<string>('');
  const [isProcessingSketch, setIsProcessingSketch] = useState<boolean>(false);
  const [isAiGeneratingWish, setIsAiGeneratingWish] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);
  const presidentSigInputRef = useRef<HTMLInputElement>(null);
  const principalSigInputRef = useRef<HTMLInputElement>(null);

  // Handle Logo PNG Upload
  const handleLogoUpload = (file: File) => {
    if (!file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string;
      const updated = {
        ...formData,
        institutionLogoImg: dataUrl
      };
      setFormData(updated);
      onPreviewChange(updated, sketchUrl);
    };
    reader.readAsDataURL(file);
  };

  // Handle Signature PNG Uploads
  const handleSignatureUpload = (file: File, type: 'president' | 'principal') => {
    if (!file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string;
      const updated = {
        ...formData,
        [type === 'president' ? 'presidentSignatureImg' : 'principalSignatureImg']: dataUrl
      };
      setFormData(updated);
      onPreviewChange(updated, sketchUrl);
    };
    reader.readAsDataURL(file);
  };

  // Update sketch processing whenever image, sketchStyle or sketchIntensity changes
  useEffect(() => {
    let isMounted = true;

    async function processImage() {
      if (!formData.originalImage) return;
      setIsProcessingSketch(true);
      try {
        const resultUrl = await generateSketch(
          formData.originalImage,
          formData.sketchStyle,
          {
            intensity: formData.sketchIntensity ?? 5,
            brightness: formData.sketchBrightness ?? 0,
            contrast: formData.sketchContrast ?? 0
          }
        );
        if (isMounted) {
          setSketchUrl(resultUrl);
          onPreviewChange(formData, resultUrl);
        }
      } catch (err) {
        console.error("Sketch processing error:", err);
      } finally {
        if (isMounted) setIsProcessingSketch(false);
      }
    }

    processImage();

    return () => {
      isMounted = false;
    };
  }, [formData.originalImage, formData.sketchStyle, formData.sketchIntensity, formData.sketchBrightness, formData.sketchContrast]);

  // Notify parent of form text changes
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    const updated = { ...formData, [name]: value };
    setFormData(updated);
    onPreviewChange(updated, sketchUrl);
  };

  // Handle File Upload
  const handleImageUpload = (file: File) => {
    if (!file.type.startsWith('image/')) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string;
      const updated = { ...formData, originalImage: dataUrl };
      setFormData(updated);
    };
    reader.readAsDataURL(file);
  };

  // AI Wish Generator using Gemini endpoint
  const handleGenerateAiWish = async () => {
    setIsAiGeneratingWish(true);
    try {
      const res = await fetch('/api/convert-sketch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: formData.originalImage,
          promptText: `Create a brief 1-2 sentence inspiring Bengali congratulatory wish for a student named "${formData.name}", class "${formData.className}", who achieved "${formData.position}" in "${formData.eventName}". Keep it warm, elegant, and inspiring.`
        })
      });
      const resData = await res.json();
      if (resData.analysis) {
        // Clean up string
        const cleanWish = resData.analysis.replace(/^["']|["']$/g, '').trim();
        const updated = { ...formData, congratulationNote: cleanWish };
        setFormData(updated);
        onPreviewChange(updated, sketchUrl);
      } else {
        const fallbackWish = `${formData.name}-এর এই গৌরবময় সাফল্য প্রতিষ্ঠানকে গর্বিত করেছে। ভবিষ্যতের উজ্জ্বল যাত্রায় অনেক শুভকামনা!`;
        const updated = { ...formData, congratulationNote: fallbackWish };
        setFormData(updated);
        onPreviewChange(updated, sketchUrl);
      }
    } catch (e) {
      const fallbackWish = `${formData.name}-এর এই গৌরবময় সাফল্য প্রতিষ্ঠানকে গর্বিত করেছে। ভবিষ্যতের উজ্জ্বল যাত্রায় শুভকামনা!`;
      const updated = { ...formData, congratulationNote: fallbackWish };
      setFormData(updated);
      onPreviewChange(updated, sketchUrl);
    } finally {
      setIsAiGeneratingWish(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      ...formData,
      sketchImage: sketchUrl
    });
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-lg border border-slate-200/80 p-5 sm:p-7 space-y-6">
      <div className="flex items-center justify-between border-b border-slate-150 pb-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Award className="w-6 h-6 text-amber-600" />
            <span>বিজয়ীর তথ্য ইনপুট ফরম</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            ছবি ও তথ্য ইনপুট দিয়ে হাতে আঁকা স্কেচ বিশিষ্ট সম্মাননা কার্ড বানিয়ে পাবলিশ করুন
          </p>
        </div>
      </div>

      {/* SECTION 1: PHOTO UPLOAD & SKETCH FILTER */}
      <div className="space-y-4">
        <label className="block text-sm font-bold text-slate-800 flex items-center gap-2">
          <Camera className="w-4 h-4 text-slate-600" />
          <span>১. বিজয়ীর ছবি এবং পেন্সিল স্কেচ ইফেক্ট নির্বাচন</span>
        </label>

        {/* Dropzone & Sample Images */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-start">
          {/* File Upload Area */}
          <div className="sm:col-span-7">
            <div
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-slate-300 hover:border-slate-800 rounded-xl p-5 text-center cursor-pointer bg-slate-50/50 hover:bg-slate-100/50 transition-all flex flex-col items-center justify-center min-h-[160px] group"
            >
              <input
                type="file"
                ref={fileInputRef}
                accept="image/*"
                className="hidden"
                onChange={(e) => e.target.files?.[0] && handleImageUpload(e.target.files[0])}
              />
              <div className="w-12 h-12 rounded-full bg-slate-200/80 group-hover:bg-slate-900 group-hover:text-white flex items-center justify-center text-slate-700 transition-colors mb-2">
                <Upload className="w-6 h-6" />
              </div>
              <p className="text-sm font-semibold text-slate-800">
                বিজয়ীর ছবি এখানে ড্রাগ করুন বা ক্লিক করে সিলেক্ট করুন
              </p>

            </div>
          </div>

          {/* Sample Photos for Quick Testing */}
          <div className="sm:col-span-5 bg-stone-50 p-3 rounded-xl border border-stone-200 space-y-2">
            <span className="text-xs font-bold text-slate-700 block">স্যাম্পল ছবি বেছে নিন:</span>
            <div className="grid grid-cols-3 gap-2">
              {SAMPLE_AVATARS.map((avatar, idx) => (
                <button
                  type="button"
                  key={idx}
                  onClick={() => {
                    const updated = { ...formData, name: avatar.name, originalImage: avatar.url };
                    setFormData(updated);
                  }}
                  className={`relative rounded-lg overflow-hidden border-2 transition-all cursor-pointer ${
                    formData.originalImage === avatar.url ? 'border-amber-600 ring-2 ring-amber-200 scale-105' : 'border-transparent opacity-80 hover:opacity-100'
                  }`}
                >
                  <img src={avatar.url} alt={avatar.name} className="w-full h-16 object-cover" />
                  <span className="absolute bottom-0 inset-x-0 bg-slate-900/80 text-[9px] text-white text-center py-0.5 truncate px-1">
                    {avatar.name.split(' ')[0]}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Sketch Style Selector: Dropdown Menu & Quick Cards */}
        <div className="space-y-3 pt-2">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <label htmlFor="sketch-style-dropdown" className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
              <Palette className="w-4 h-4 text-indigo-600" />
              <span>পেন্সিল স্কেচ আর্টিস্টিক ফিল্টার নির্বাচন (Pencil Sketch Filter Style):</span>
            </label>
            <span className="text-[11px] font-medium text-slate-500">
              সাবজেক্ট অনুযায়ী প্রফেশনাল আর্ট ড্রপডাউন:
            </span>
          </div>

          {/* Primary Dropdown Menu */}
          <div className="relative">
            <select
              id="sketch-style-dropdown"
              value={formData.sketchStyle || 'pencil'}
              onChange={(e) => {
                const newStyle = e.target.value as SketchStyle;
                const updated = { ...formData, sketchStyle: newStyle };
                setFormData(updated);
                onPreviewChange(updated, sketchUrl);
              }}
              className="w-full bg-slate-900 text-white font-semibold text-xs sm:text-sm px-4 py-3 rounded-xl border border-slate-800 shadow-md focus:ring-2 focus:ring-amber-500 focus:outline-none cursor-pointer appearance-none pr-10"
            >
              {SKETCH_OPTIONS.map((style) => (
                <option key={style.id} value={style.id} className="bg-slate-900 text-white py-2">
                  {style.name} — {style.description}
                </option>
              ))}
            </select>
            <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-amber-400">
              ▼
            </div>
          </div>

          {/* Selected Style Active Info Badge */}
          {(() => {
            const currentOpt = SKETCH_OPTIONS.find((o) => o.id === (formData.sketchStyle || 'pencil'));
            return currentOpt ? (
              <div className="bg-slate-100 border border-slate-200 rounded-lg p-2.5 flex items-center justify-between text-xs text-slate-700">
                <span className="font-bold flex items-center gap-1.5 text-slate-900">
                  <span>{currentOpt.icon}</span>
                  <span>{currentOpt.name}</span>
                </span>
                <span className="text-[11px] text-slate-600 italic">
                  {currentOpt.description}
                </span>
              </div>
            ) : null;
          })()}

          {/* Quick-Select Buttons */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2 pt-1">
            {SKETCH_OPTIONS.map((style) => (
              <button
                type="button"
                key={style.id}
                onClick={() => {
                  const updated = { ...formData, sketchStyle: style.id };
                  setFormData(updated);
                  onPreviewChange(updated, sketchUrl);
                }}
                className={`p-2 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                  formData.sketchStyle === style.id
                    ? 'border-slate-900 bg-slate-900 text-white shadow-md ring-2 ring-amber-400/50'
                    : 'border-slate-200 bg-white hover:border-slate-400 text-slate-800'
                }`}
              >
                <div className="font-bold text-[11px] flex items-center justify-between gap-1">
                  <span className="truncate">{style.icon} {style.id === 'pencil' ? 'Soft Graphite' : style.id === 'charcoal' ? 'Charcoal' : style.id === 'lineart' ? 'Line Art' : style.id === 'crosshatch' ? 'Cross-Hatch' : style.id === 'ink' ? 'Vintage Ink' : style.id === 'sepia' ? 'Sepia' : 'Original'}</span>
                  {formData.sketchStyle === style.id && <CheckCircle2 className="w-3.5 h-3.5 text-amber-400 shrink-0" />}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Sketch Fine-Tuning Controls: Intensity, Brightness, Contrast */}
        {formData.sketchStyle !== 'original' && (
          <div className="bg-amber-50/70 border border-amber-200/90 p-4 rounded-xl space-y-4 mt-3">
            {/* Header & Reset Button */}
            <div className="flex items-center justify-between border-b border-amber-200/60 pb-2.5">
              <span className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                <SlidersHorizontal className="w-4 h-4 text-amber-700" />
                <span>স্কেচ ফিল্টার অ্যাডজাস্টমেন্ট (Sketch Brightness & Contrast):</span>
              </span>
              {(formData.sketchBrightness || formData.sketchContrast || (formData.sketchIntensity && formData.sketchIntensity !== 5)) ? (
                <button
                  type="button"
                  onClick={() => {
                    const updated = {
                      ...formData,
                      sketchIntensity: 5,
                      sketchBrightness: 0,
                      sketchContrast: 0
                    };
                    setFormData(updated);
                    onPreviewChange(updated, sketchUrl);
                  }}
                  className="flex items-center gap-1 text-[11px] font-bold text-amber-800 hover:text-amber-950 bg-amber-200/60 hover:bg-amber-200 px-2 py-0.5 rounded-md transition-all cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>রিসেট (Reset)</span>
                </button>
              ) : null}
            </div>

            {/* 1. Sketch Intensity Slider */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-800">
                <span className="flex items-center gap-1 text-slate-700">
                  <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                  <span>শেডিং এর তীব্রতা (Intensity):</span>
                </span>
                <span className="bg-amber-600 text-white px-2 py-0.5 rounded text-[11px] font-mono">
                  {formData.sketchIntensity ?? 5} / ১০
                </span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-[10px] font-medium text-slate-500 shrink-0">হালকা</span>
                <input
                  type="range"
                  min="1"
                  max="10"
                  step="1"
                  value={formData.sketchIntensity ?? 5}
                  onChange={(e) => {
                    const val = parseInt(e.target.value, 10);
                    const updated = { ...formData, sketchIntensity: val };
                    setFormData(updated);
                    onPreviewChange(updated, sketchUrl);
                  }}
                  className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-amber-600"
                />
                <span className="text-[10px] font-medium text-slate-500 shrink-0">গাঢ়</span>
              </div>
            </div>

            {/* 2. Brightness Adjustment Slider */}
            <div className="space-y-1.5 border-t border-amber-200/50 pt-2.5">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-800">
                <span className="flex items-center gap-1 text-slate-700">
                  <Sun className="w-3.5 h-3.5 text-amber-600" />
                  <span>ছবি ও কাগজের উজ্জ্বলতা (Brightness):</span>
                </span>
                <span className={`px-2 py-0.5 rounded text-[11px] font-mono font-bold ${
                  (formData.sketchBrightness ?? 0) > 0
                    ? 'bg-emerald-600 text-white'
                    : (formData.sketchBrightness ?? 0) < 0
                    ? 'bg-slate-700 text-white'
                    : 'bg-slate-200 text-slate-800'
                }`}>
                  {(formData.sketchBrightness ?? 0) > 0 ? `+${formData.sketchBrightness}` : formData.sketchBrightness ?? 0}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-[10px] font-medium text-slate-500 shrink-0">গাঢ় ছায়া (-30)</span>
                <input
                  type="range"
                  min="-30"
                  max="30"
                  step="2"
                  value={formData.sketchBrightness ?? 0}
                  onChange={(e) => {
                    const val = parseInt(e.target.value, 10);
                    const updated = { ...formData, sketchBrightness: val };
                    setFormData(updated);
                    onPreviewChange(updated, sketchUrl);
                  }}
                  className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-amber-600"
                />
                <span className="text-[10px] font-medium text-slate-500 shrink-0">সাদা কাগজ (+30)</span>
              </div>
            </div>

            {/* 3. Contrast / Clarity Slider */}
            <div className="space-y-1.5 border-t border-amber-200/50 pt-2.5">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-800">
                <span className="flex items-center gap-1 text-slate-700">
                  <Contrast className="w-3.5 h-3.5 text-amber-600" />
                  <span>পেন্সিল দাগের স্পষ্টতা ও বৈপরীত্য (Contrast / Crispness):</span>
                </span>
                <span className={`px-2 py-0.5 rounded text-[11px] font-mono font-bold ${
                  (formData.sketchContrast ?? 0) > 0
                    ? 'bg-amber-600 text-white'
                    : (formData.sketchContrast ?? 0) < 0
                    ? 'bg-slate-700 text-white'
                    : 'bg-slate-200 text-slate-800'
                }`}>
                  {(formData.sketchContrast ?? 0) > 0 ? `+${formData.sketchContrast}` : formData.sketchContrast ?? 0}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-[10px] font-medium text-slate-500 shrink-0">কোমল (-30)</span>
                <input
                  type="range"
                  min="-30"
                  max="30"
                  step="2"
                  value={formData.sketchContrast ?? 0}
                  onChange={(e) => {
                    const val = parseInt(e.target.value, 10);
                    const updated = { ...formData, sketchContrast: val };
                    setFormData(updated);
                    onPreviewChange(updated, sketchUrl);
                  }}
                  className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-amber-600"
                />
                <span className="text-[10px] font-medium text-slate-500 shrink-0">ঝকঝকে (+30)</span>
              </div>
            </div>
          </div>
        )}

        {/* Font Style Selector (বাংলা টাইপফেস নির্বাচন - কালপুরুষ / টিরো শরীফ / সংসেফ) */}
        <div className="space-y-2 pt-3 border-t border-slate-200 mt-3">
          <label className="text-xs font-bold text-slate-800 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <Type className="w-4 h-4 text-emerald-700" />
              <span>বাংলা ফন্ট টাইপফেস সিলেক্টর (Font Selector):</span>
            </span>
            <span className="text-[10px] text-emerald-800 bg-emerald-100 font-semibold px-2 py-0.5 rounded-md">
              কালপুরুষ ফন্ট অন্তর্ভুক্ত
            </span>
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {FONT_OPTIONS.map((font) => {
              const isSelected = (formData.fontStyle || 'kalpurush') === font.id;
              return (
                <button
                  type="button"
                  key={font.id}
                  onClick={() => {
                    const updated = { ...formData, fontStyle: font.id };
                    setFormData(updated);
                    onPreviewChange(updated, sketchUrl);
                  }}
                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer relative flex flex-col justify-between ${
                    isSelected
                      ? 'border-emerald-700 bg-slate-900 text-white shadow-md ring-2 ring-emerald-500/30'
                      : 'border-slate-200 bg-white hover:border-slate-300 text-slate-800'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-1 mb-1">
                      <span className="font-bold text-xs truncate">{font.name}</span>
                      {font.badge && (
                        <span className={`text-[9px] px-1.5 py-0.2 rounded-full font-bold ${isSelected ? 'bg-amber-400 text-slate-950' : 'bg-emerald-100 text-emerald-800'}`}>
                          {font.badge}
                        </span>
                      )}
                    </div>
                    <p className={`text-[10px] leading-tight mb-2 ${isSelected ? 'text-slate-300' : 'text-slate-500'}`}>
                      {font.description}
                    </p>
                  </div>
                  <div className={`p-1.5 rounded-lg text-xs font-bold text-center border ${
                    isSelected ? 'bg-slate-800 border-slate-700 text-amber-300' : 'bg-stone-50 border-slate-200 text-slate-800'
                  } ${font.id === 'kalpurush' ? 'font-kalpurush' : font.id === 'classic-serif' ? 'font-serif-bengali' : 'font-sans-bengali'}`}>
                    {font.sample}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* SECTION 2: REQUIRED TEXT INPUTS (নাম, শ্রেণি, রোল, স্থান) */}
      <div className="space-y-4 pt-3 border-t border-slate-150">
        <label className="block text-sm font-bold text-slate-800 flex items-center gap-2">
          <User className="w-4 h-4 text-slate-600" />
          <span>২. বিজয়ীর মূল তথ্যাবলি (নাম, শ্রেণি, রোল, স্থান)</span>
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Winner Name */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              বিজয়ীর নাম (Name) <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="name"
              required
              value={formData.name}
              onChange={handleChange}
              placeholder="যেমন: তানভীর আহমেদ"
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-slate-900 focus:border-slate-900 text-sm font-medium outline-none transition-all"
            />
          </div>

          {/* Class / Grade */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              শ্রেণি (Class) <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="className"
              required
              value={formData.className}
              onChange={handleChange}
              placeholder="যেমন: সপ্তম / ১০ম"
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-slate-900 focus:border-slate-900 text-sm font-medium outline-none transition-all"
            />
          </div>

          {/* Roll Number */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              রোল নম্বর (Roll) <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="roll"
              required
              value={formData.roll}
              onChange={handleChange}
              placeholder="যেমন: ১২"
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-slate-900 focus:border-slate-900 text-sm font-medium outline-none transition-all"
            />
          </div>

          {/* Position / Rank */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              স্থান / অর্জন (Rank / Position) <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="position"
              required
              value={formData.position}
              onChange={handleChange}
              placeholder="যেমন: প্রথম / ১ম স্থান / চ্যাম্পিয়ন"
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-slate-900 focus:border-slate-900 text-sm font-medium outline-none transition-all"
            />
          </div>

          {/* Group / Subject */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              দল / বিভাগ / বিষয়
            </label>
            <input
              type="text"
              name="groupOrSubject"
              value={formData.groupOrSubject}
              onChange={handleChange}
              placeholder="যেমন: চ্যাম্পিয়ন দল / বিজ্ঞান বিভাগ"
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-slate-900 focus:border-slate-900 text-sm font-medium outline-none transition-all"
            />
          </div>

          {/* Event / Program Name */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              অনুষ্ঠানের নাম / প্রতিযোগিতা
            </label>
            <input
              type="text"
              name="eventName"
              value={formData.eventName}
              onChange={handleChange}
              placeholder="যেমন: স্টার কুইজ প্রোগ্রাম ২০২৪"
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-slate-900 focus:border-slate-900 text-sm font-medium outline-none transition-all"
            />
          </div>
        </div>
      </div>

      {/* SECTION 3: INSTITUTION & MESSAGE */}
      <div className="space-y-4 pt-3 border-t border-slate-150">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              প্রতিষ্ঠানের নাম
            </label>
            <input
              type="text"
              name="institutionName"
              value={formData.institutionName}
              onChange={handleChange}
              placeholder="বর্ণমালা স্কুল অ্যান্ড কলেজ"
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-slate-900 focus:border-slate-900 text-sm font-medium outline-none transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              নীতিবাক্য / স্নোগান
            </label>
            <input
              type="text"
              name="institutionMotto"
              value={formData.institutionMotto}
              onChange={handleChange}
              placeholder="শিক্ষাই আলো, শিক্ষাই ভবিষ্যৎ"
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-slate-900 focus:border-slate-900 text-sm font-medium outline-none transition-all"
            />
          </div>
        </div>

        {/* Custom Institution Logo Upload Box */}
        <div className="p-3 bg-stone-50 border border-slate-200 rounded-xl space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
              <Building2 className="w-4 h-4 text-slate-600" />
              <span>প্রতিষ্ঠানের লোগো (Custom Logo / Emblem PNG/JPG)</span>
            </span>
            {formData.institutionLogoImg && (
              <button
                type="button"
                onClick={() => {
                  const updated = { ...formData, institutionLogoImg: undefined };
                  setFormData(updated);
                  onPreviewChange(updated, sketchUrl);
                }}
                className="text-[10px] text-red-600 hover:underline font-semibold"
              >
                ডিফল্ট 'বর্ণমালা' লোগোতে ফিরুন
              </button>
            )}
          </div>
          <div className="flex items-center gap-3">
            <input
              type="file"
              ref={logoInputRef}
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                if (e.target.files?.[0]) handleLogoUpload(e.target.files[0]);
              }}
            />
            <button
              type="button"
              onClick={() => logoInputRef.current?.click()}
              className="px-3 py-1.5 bg-white border border-slate-300 hover:border-slate-400 text-slate-700 rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-2xs transition-all cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5 text-slate-600" />
              <span>{formData.institutionLogoImg ? 'নতুন লোগো আপলোড' : 'লোগো ছবি আপলোড করুন'}</span>
            </button>
            {formData.institutionLogoImg ? (
              <div className="flex items-center gap-2 bg-white px-2 py-1 rounded-md border border-slate-200">
                <img src={formData.institutionLogoImg} alt="Logo preview" className="w-7 h-7 object-contain" />
                <span className="text-[11px] text-emerald-700 font-bold">কাস্টম লোগো যুক্ত হয়েছে</span>
              </div>
            ) : (
              <span className="text-[11px] text-slate-500 italic">
                (আপলোড না করলে ক্লাসিক 'বর্ণমালা' সানবাার্স্ট লোগো প্রদর্শিত হবে)
              </span>
            )}
          </div>
        </div>

        {/* Congratulatory Wish & AI Assistant button */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="block text-xs font-bold text-slate-700">
              শুভেচ্ছা বার্তা (Congratulatory Message)
            </label>
            <button
              type="button"
              onClick={handleGenerateAiWish}
              disabled={isAiGeneratingWish}
              className="flex items-center gap-1.5 text-xs text-indigo-700 font-bold hover:text-indigo-900 transition-colors cursor-pointer bg-indigo-50 px-2.5 py-1 rounded-md border border-indigo-200"
            >
              <Sparkles className="w-3.5 h-3.5 text-indigo-600 animate-spin" />
              <span>{isAiGeneratingWish ? 'AI দিয়ে লেখা হচ্ছে...' : 'AI শুভেচ্ছা বার্তা জেনারেট'}</span>
            </button>
          </div>
          <textarea
            name="congratulationNote"
            rows={2}
            value={formData.congratulationNote}
            onChange={handleChange}
            placeholder="তোমার এই অর্জন অব্যাহত থাকুক, এই কামনায় রইলো অনেক শুভেচ্ছা ও ভালোবাসা।"
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-slate-900 focus:border-slate-900 text-sm font-medium outline-none transition-all"
          />
        </div>
      </div>

      {/* SECTION 4: SIGNATURE PNG FILE UPLOADS */}
      <div className="space-y-4 pt-3 border-t border-slate-150">
        <label className="block text-sm font-bold text-slate-800 flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-emerald-600" />
          <span>৩. স্বাক্ষর সংযোজন (সভাপতি ও অধ্যক্ষের মূল স্বাক্ষরের PNG ফাইল আপলোড)</span>
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* President Signature Upload */}
          <div className="p-3 bg-stone-50 border border-slate-200 rounded-xl space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800">সভাপতি স্বাক্ষর (PNG)</span>
              {formData.presidentSignatureImg && (
                <button
                  type="button"
                  onClick={() => {
                    const updated = { ...formData, presidentSignatureImg: undefined };
                    setFormData(updated);
                    onPreviewChange(updated, sketchUrl);
                  }}
                  className="text-[10px] text-red-600 hover:underline font-semibold"
                >
                  রিমুভ করুন
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <input
                type="file"
                ref={presidentSigInputRef}
                accept="image/png,image/*"
                className="hidden"
                onChange={(e) => e.target.files?.[0] && handleSignatureUpload(e.target.files[0], 'president')}
              />
              <button
                type="button"
                onClick={() => presidentSigInputRef.current?.click()}
                className="flex-1 py-2 px-3 border border-slate-300 bg-white hover:bg-slate-100 rounded-lg text-xs font-bold text-slate-800 flex items-center justify-center gap-1.5 transition-all cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5 text-slate-600" />
                <span>{formData.presidentSignatureImg ? 'নতুন PNG আপলোড' : 'পিএনজি স্বাক্ষর আপলোড'}</span>
              </button>
            </div>

            {formData.presidentSignatureImg ? (
              <div className="h-10 bg-white border border-slate-200 rounded p-1 flex items-center justify-center">
                <img src={formData.presidentSignatureImg} alt="সভাপতি" className="h-full object-contain" />
              </div>
            ) : (
              <p className="text-[10px] text-slate-500 italic">আপলোড না করলে স্যাম্পল ফন্ট স্বাক্ষর প্রদর্শিত হবে</p>
            )}

            <div>
              <label className="block text-[10px] font-bold text-slate-600 mb-0.5">পদবি/নাম</label>
              <input
                type="text"
                name="presidentName"
                value={formData.presidentName}
                onChange={handleChange}
                className="w-full px-2.5 py-1.5 text-xs rounded border border-slate-300 font-medium"
              />
            </div>
          </div>

          {/* Principal Signature Upload */}
          <div className="p-3 bg-stone-50 border border-slate-200 rounded-xl space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800">অধ্যক্ষ স্বাক্ষর (PNG)</span>
              {formData.principalSignatureImg && (
                <button
                  type="button"
                  onClick={() => {
                    const updated = { ...formData, principalSignatureImg: undefined };
                    setFormData(updated);
                    onPreviewChange(updated, sketchUrl);
                  }}
                  className="text-[10px] text-red-600 hover:underline font-semibold"
                >
                  রিমুভ করুন
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <input
                type="file"
                ref={principalSigInputRef}
                accept="image/png,image/*"
                className="hidden"
                onChange={(e) => e.target.files?.[0] && handleSignatureUpload(e.target.files[0], 'principal')}
              />
              <button
                type="button"
                onClick={() => principalSigInputRef.current?.click()}
                className="flex-1 py-2 px-3 border border-slate-300 bg-white hover:bg-slate-100 rounded-lg text-xs font-bold text-slate-800 flex items-center justify-center gap-1.5 transition-all cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5 text-slate-600" />
                <span>{formData.principalSignatureImg ? 'নতুন PNG আপলোড' : 'পিএনজি স্বাক্ষর আপলোড'}</span>
              </button>
            </div>

            {formData.principalSignatureImg ? (
              <div className="h-10 bg-white border border-slate-200 rounded p-1 flex items-center justify-center">
                <img src={formData.principalSignatureImg} alt="অধ্যক্ষ" className="h-full object-contain" />
              </div>
            ) : (
              <p className="text-[10px] text-slate-500 italic">আপলোড না করলে স্যাম্পল ফন্ট স্বাক্ষর প্রদর্শিত হবে</p>
            )}

            <div>
              <label className="block text-[10px] font-bold text-slate-600 mb-0.5">পদবি/নাম</label>
              <input
                type="text"
                name="principalName"
                value={formData.principalName}
                onChange={handleChange}
                className="w-full px-2.5 py-1.5 text-xs rounded border border-slate-300 font-medium"
              />
            </div>
          </div>
        </div>
      </div>

      {/* SUBMIT BUTTON */}
      <div className="pt-2">
        <button
          type="submit"
          disabled={isSaving || isProcessingSketch}
          className="w-full py-3.5 px-6 bg-slate-900 hover:bg-slate-800 active:bg-slate-950 text-white font-bold rounded-xl shadow-lg hover:shadow-xl transition-all cursor-pointer flex items-center justify-center gap-2 text-base"
        >
          {isSaving ? (
            <>
              <RefreshCw className="w-5 h-5 animate-spin" />
              <span>পাবলিশ ও সেভ করা হচ্ছে...</span>
            </>
          ) : (
            <>
              <Wand2 className="w-5 h-5 text-amber-400" />
              <span>পাবলিশ ও ডাটাবেজে সংরক্ষণ করুন</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
};
