import React, { useState, useEffect, useRef } from 'react';
import { WinnerData, SketchStyle, SketchOption, BengaliFontStyle, TemplateStyle, PaperTexture } from '../types';
import { generateSketch } from '../utils/sketchFilter';
import { BORNOMALA_LOGO_DATA_URL } from '../assets/bornomalaLogo';
import defaultStudentPhoto from '../assets/images/bangladeshi_school_student_1784886746181.jpg';
import { SignaturePadModal } from './SignaturePadModal';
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
  RotateCcw,
  LayoutTemplate,
  PenTool,
  FileSignature,
  ScrollText,
  MessageSquareQuote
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

const TEMPLATE_OPTIONS: {
  id: TemplateStyle;
  name: string;
  subtitle: string;
  description: string;
  badge: string;
  icon: string;
  themeColor: string;
  previewBg: string;
  previewBorder: string;
}[] = [
  {
    id: 'classical',
    name: '👑 ক্লাসিক্যাল রাজকীয় (Classical Royal)',
    subtitle: 'ঐতিহ্যবাহী স্বর্ণাভ পার্চমেন্ট বর্ডার',
    description: 'ট্র্যাডিশনাল অলঙ্কৃত ডাবল বর্ডার, রাজকীয় পার্চমেন্ট টোন ও কর্নার অলঙ্কার',
    badge: 'ডিফল্ট রাজকীয়',
    icon: '🏛️',
    themeColor: 'amber',
    previewBg: 'bg-[#FCFAF7]',
    previewBorder: 'border-amber-700'
  },
  {
    id: 'modern',
    name: '⚡ মডার্ন জিওমেট্রিক (Modern Geometric)',
    subtitle: 'আধুনিক ইন্ডিগো ও স্লিক ফ্রেম',
    description: 'আধুনিক জিওমেট্রিক বর্ডার, ইন্ডিগো ফ্রেম, ক্লিন রিবন ও স্মার্ট ডিজিটাল লুক',
    badge: 'স্মার্ট ও ট্রেন্ডি',
    icon: '✨',
    themeColor: 'indigo',
    previewBg: 'bg-slate-50',
    previewBorder: 'border-indigo-600'
  },
  {
    id: 'minimalist',
    name: '💎 মিনিমালিস্ট ফাইন আর্ট (Minimalist Art)',
    subtitle: 'সূক্ষ্ম হেয়ারলাইন ও ক্লিন স্পেস',
    description: 'অতি-পরিচ্ছন্ন হেয়ারলাইন বর্ডার, অঢেল হোয়াইট স্পেস ও এলিগ্যান্ট ফাইন আর্ট ফিল',
    badge: 'সূক্ষ্ম ও এলিগ্যান্ট',
    icon: '🌿',
    themeColor: 'emerald',
    previewBg: 'bg-white',
    previewBorder: 'border-slate-800'
  }
];

const PAPER_TEXTURE_OPTIONS: {
  id: PaperTexture;
  name: string;
  subtitle: string;
  description: string;
  icon: string;
  bgClass: string;
  borderClass: string;
}[] = [
  {
    id: 'parchment',
    name: '📜 ভিনটেজ পার্চমেন্ট (Parchment Antique)',
    subtitle: 'উষ্ণ পার্চমেন্ট ও প্রাচীন অ্যান্টিক ফিল',
    description: 'ঐতিহ্যবাহী প্রাচীন সনদপত্রের উষ্ঞ পার্চমেন্ট টোন ও সূক্ষ্ম ক্যানভাস ফাইবারের আমেজ',
    icon: '📜',
    bgClass: 'bg-[#F9F3EB]',
    borderClass: 'border-amber-300'
  },
  {
    id: 'offwhite',
    name: '📄 অফ-হোয়াইট আইভরি (Off-White Canvas)',
    subtitle: 'মৃদু আইভরি ও রাজকীয় ক্যানভাস',
    description: 'চোখের জন্য স্বস্তিদায়ক প্রিমিয়াম আইভরি অফ-হোয়াইট বেস ও নরম ক্যানভাস ফিনিশ',
    icon: '📄',
    bgClass: 'bg-[#FAF8F5]',
    borderClass: 'border-stone-300'
  },
  {
    id: 'grain',
    name: '🎨 প্রিমিয়াম আর্ট গ্রেইন (Fine Art Grain)',
    subtitle: 'দানাদার টেক্সচারড ওয়াটারকালার পেপার',
    description: 'উচ্চমানের হাত-আঁকা ওয়াটারকালার পেপারের আর্ট গ্রেইন ও প্রিন্টেড আর্ট অনুভূতি',
    icon: '🎨',
    bgClass: 'bg-[#F5F5F0]',
    borderClass: 'border-slate-300'
  },
  {
    id: 'smooth',
    name: '✨ ক্লিন স্মুথ ম্যাট (Clean Smooth Matte)',
    subtitle: 'একদম পরিচ্ছন্ন আধুনিক ম্যাট পেপার',
    description: 'কোনো অতিরিক্ত টেক্সচার ছাড়া শতভাগ পরিষ্কার ও ক্রিস্প ডিজিট্যাল ম্যাট ফিনিশ',
    icon: '✨',
    bgClass: 'bg-white',
    borderClass: 'border-slate-200'
  }
];

const CONGRATULATORY_TEMPLATES = [
  {
    id: 'academic',
    title: '🎓 মেধা ও একাডেমিক উৎকর্ষ (Academic Excellence)',
    shortLabel: 'একাডেমিক',
    text: 'তোমার অসাধারণ মেধা ও শিক্ষাগত সাফল্য আমাদের গর্বিত করেছে। ভবিষ্যৎ জীবনে তোমার এই গৌরবময় পথচলা অব্যাহত থাকুক এবং তুমি সাফল্যের আরও উচ্চশিখরে আরোহণ করো।'
  },
  {
    id: 'sports',
    title: '🏆 ক্রীড়া ও চ্যাম্পিয়নশিপ (Sports Championship)',
    shortLabel: 'ক্রীড়া',
    text: 'ক্রীড়া ক্ষেত্রে তোমার অনন্য নৈপুণ্য, অদম্য গতিশীলতা ও অসাধারণ নেতৃত্বমূলক পারফরম্যান্স প্রশংসনীয়। খেলামুখী এই উদ্দীপনা নিয়ে এগিয়ে যাও বিজয়ের স্বর্ণশিখরে।'
  },
  {
    id: 'cultural',
    title: '🎨 সাংস্কৃতিক ও শিল্পকলা (Cultural & Fine Arts)',
    shortLabel: 'সাংস্কৃতিক',
    text: 'শিল্পকলা ও সাংস্কৃতিক প্রতিযোগিতায় তোমার নন্দনভরা পরিবেশনা ও অসাধারণ সৃজনশীলতা আমাদের মুগ্ধ করেছে। তোমার শৈল্পিক চর্চা ও মেধা দিনদিন আরও প্রস্ফুটিত হোক।'
  },
  {
    id: 'science',
    title: '🔬 বিজ্ঞান ও উদ্ভাবনী মেলা (Science & Innovation)',
    shortLabel: 'বিজ্ঞান মেলা',
    text: 'বিজ্ঞান, গবেষণা ও উদ্ভাবনী চিন্তাধারায় তোমার এই উজ্জ্বল প্রজ্ঞা ও অনন্য মেধার স্বীকৃতিস্বরূপ এই সনদপত্র প্রদান করা হলো। প্রযুক্তি ও জ্ঞানের নতুন দিগন্তে তুমি সদা অগ্রগামী থাকো।'
  },
  {
    id: 'general_merit',
    title: '🎖️ সাধারণ মেধা ও বিশেষ কৃতিত্ব (General Merit Award)',
    shortLabel: 'সাধারণ মেধা',
    text: 'তোমার অনন্য সাধারণ মেধা, নিয়মনিষ্ঠতা ও অর্জিত কৃতিত্বময় সাফল্যের স্বীকৃতিস্বরূপ এই মেধা সনদপত্রটি সগৌরবে প্রদান করা হলো। তোমার সফলতা অবিরত থাকুক।'
  },
  {
    id: 'ethics',
    title: '⭐ নৈতিকতা ও শ্রেষ্ঠ শৃঙ্খলা (Ethics & Citizenship)',
    shortLabel: 'নৈতিকতা',
    text: 'উচ্চ নৈতিকতা, অনুকরণীয় শৃঙ্খলা ও সততার মাধ্যমে প্রতিষ্ঠানে বিশেষ অবদান রাখায় এই সম্মানসূচক মেধা সনদপত্র সগৌরবে প্রদান করা হলো।'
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
  const [activeSigPad, setActiveSigPad] = useState<'president' | 'principal' | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);
  const presidentSigInputRef = useRef<HTMLInputElement>(null);
  const principalSigInputRef = useRef<HTMLInputElement>(null);

  // Generate Sample SVG Signature
  const createSampleSignatureSvg = (text: string, color: string = '#1E1B4B') => {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="280" height="90" viewBox="0 0 280 90">
      <path d="M 15 50 Q 35 10, 65 45 T 105 35 Q 125 70, 155 25 T 195 55 Q 225 15, 260 45 M 20 68 Q 130 80, 265 60" fill="none" stroke="${color}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
      <text x="45" y="80" font-family="'Brush Script MT', 'Alex Brush', cursive, sans-serif" font-size="16" font-weight="bold" fill="${color}">${text}</text>
    </svg>`;
    return `data:image/svg+xml;base64,${btoa(unescape(encodeURIComponent(svg)))}`;
  };

  const handleApplySampleSignature = (type: 'president' | 'principal') => {
    const label = type === 'president' ? (formData.presidentName || 'President') : (formData.principalName || 'Principal');
    const color = type === 'president' ? '#1E1B4B' : '#0F172A';
    const sampleDataUrl = createSampleSignatureSvg(label, color);
    const fieldName = type === 'president' ? 'presidentSignatureImg' : 'principalSignatureImg';
    const updated = { ...formData, [fieldName]: sampleDataUrl };
    setFormData(updated);
    onPreviewChange(updated, sketchUrl);
  };

  const handlePadSaveSignature = (dataUrl: string) => {
    if (!activeSigPad) return;
    const fieldName = activeSigPad === 'president' ? 'presidentSignatureImg' : 'principalSignatureImg';
    const updated = { ...formData, [fieldName]: dataUrl };
    setFormData(updated);
    onPreviewChange(updated, sketchUrl);
  };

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

        {/* Template Style Selector (৩টি স্বতন্ত্র বর্ডার ও ব্যাকগ্রাউন্ড টেমপ্লেট: Classical, Modern, Minimalist) */}
        <div className="space-y-2 pt-3 border-t border-slate-200 mt-3">
          <label className="text-xs font-bold text-slate-800 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <LayoutTemplate className="w-4 h-4 text-indigo-700" />
              <span>কার্ড ডিজাইন টেমপ্লেট নির্বাচন (Design Template Selection):</span>
            </span>
            <span className="text-[10px] text-indigo-800 bg-indigo-100 font-semibold px-2 py-0.5 rounded-md">
              ৩ টি স্বতন্ত্র নক্সা
            </span>
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {TEMPLATE_OPTIONS.map((tmpl) => {
              const isSelected = (formData.templateStyle || 'classical') === tmpl.id;
              return (
                <button
                  type="button"
                  key={tmpl.id}
                  onClick={() => {
                    const updated = { ...formData, templateStyle: tmpl.id };
                    setFormData(updated);
                    onPreviewChange(updated, sketchUrl);
                  }}
                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer relative flex flex-col justify-between group ${
                    isSelected
                      ? 'border-indigo-600 bg-slate-900 text-white shadow-lg ring-2 ring-indigo-500/30'
                      : 'border-slate-200 bg-white hover:border-slate-400 text-slate-800'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-1 mb-1">
                      <span className="font-bold text-xs truncate">{tmpl.name}</span>
                      {isSelected && <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />}
                    </div>
                    <p className={`text-[10px] leading-tight mb-2.5 ${isSelected ? 'text-slate-300' : 'text-slate-500'}`}>
                      {tmpl.description}
                    </p>
                  </div>

                  {/* Mini Template Border Preview Box */}
                  <div className={`p-2 rounded-lg border-2 ${tmpl.previewBg} ${tmpl.previewBorder} flex items-center justify-between text-[11px] font-bold`}>
                    <span className={isSelected ? 'text-amber-300' : 'text-slate-800'}>
                      {tmpl.subtitle}
                    </span>
                    <span className="text-xs">{tmpl.icon}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Paper Texture Overlay Selection (Paper Texture Overlay: Parchment, Off-White, Premium Grain, Smooth) */}
        <div className="space-y-2 pt-3 border-t border-slate-200 mt-3">
          <label className="text-xs font-bold text-slate-800 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <ScrollText className="w-4 h-4 text-amber-700" />
              <span>কাগজের টেক্সচার ও প্রিন্ট ফিনিশ নির্বাচন (Paper Texture Overlay):</span>
            </span>
            <span className="text-[10px] text-amber-900 bg-amber-100 font-semibold px-2 py-0.5 rounded-md">
              ৪ টি ফাইন আর্ট টেক্সচার
            </span>
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {PAPER_TEXTURE_OPTIONS.map((tex) => {
              const isSelected = (formData.paperTexture || 'parchment') === tex.id;
              return (
                <button
                  type="button"
                  key={tex.id}
                  onClick={() => {
                    const updated = { ...formData, paperTexture: tex.id };
                    setFormData(updated);
                    onPreviewChange(updated, sketchUrl);
                  }}
                  className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer relative flex flex-col justify-between group ${
                    isSelected
                      ? 'border-amber-600 bg-amber-950 text-white shadow-md ring-2 ring-amber-500/30'
                      : 'border-slate-200 bg-white hover:border-slate-400 text-slate-800'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-1 mb-1">
                      <span className="font-bold text-xs truncate">{tex.name}</span>
                      {isSelected && <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />}
                    </div>
                    <p className={`text-[10px] leading-tight mb-2 ${isSelected ? 'text-amber-200' : 'text-slate-500'}`}>
                      {tex.description}
                    </p>
                  </div>

                  {/* Swatch Preview */}
                  <div className={`p-1.5 rounded-lg border ${tex.bgClass} ${tex.borderClass} flex items-center justify-between text-[10px] font-bold shadow-2xs`}>
                    <span className="text-slate-800">{tex.subtitle}</span>
                    <span className="text-xs">{tex.icon}</span>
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

        {/* Congratulatory Wish, Pre-written Templates & AI Assistant */}
        <div className="space-y-2.5 bg-slate-50/80 p-3.5 border border-slate-200 rounded-2xl">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
              <MessageSquareQuote className="w-4 h-4 text-indigo-700" />
              <span>শুভেচ্ছা বার্তা ও প্রাক-লিখিত প্রসস্থিপত্র (Congratulatory Message):</span>
            </label>
            <button
              type="button"
              onClick={handleGenerateAiWish}
              disabled={isAiGeneratingWish}
              className="flex items-center gap-1.5 text-xs text-indigo-700 font-bold hover:text-indigo-900 transition-colors cursor-pointer bg-indigo-50 hover:bg-indigo-100 px-2.5 py-1 rounded-lg border border-indigo-200 shadow-2xs"
            >
              <Sparkles className={`w-3.5 h-3.5 text-indigo-600 ${isAiGeneratingWish ? 'animate-spin' : ''}`} />
              <span>{isAiGeneratingWish ? 'AI দিয়ে লেখা হচ্ছে...' : '✨ AI শুভেচ্ছা বার্তা জেনারেট'}</span>
            </button>
          </div>

          {/* Pre-written Formal Template Dropdown Selection */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-600">
                ফরমাল প্রাক-লিখিত বার্তা নির্বাচন করুন (Formal Templates):
              </span>
            </div>
            <select
              value=""
              onChange={(e) => {
                const selected = CONGRATULATORY_TEMPLATES.find(t => t.id === e.target.value);
                if (selected) {
                  const updated = { ...formData, congratulationNote: selected.text };
                  setFormData(updated);
                  onPreviewChange(updated, sketchUrl);
                }
              }}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-800 focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 outline-none cursor-pointer shadow-2xs"
            >
              <option value="" disabled>-- পুরস্কারের ধরন অনুযায়ী ফরমাল বার্তা বেছে নিন (Select Template) --</option>
              {CONGRATULATORY_TEMPLATES.map((tmpl) => (
                <option key={tmpl.id} value={tmpl.id}>
                  {tmpl.title}
                </option>
              ))}
            </select>

            {/* Quick Template Chips */}
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <span className="text-[10px] text-slate-500 font-bold">এক ক্লিকে প্রয়োগ:</span>
              {CONGRATULATORY_TEMPLATES.map((tmpl) => (
                <button
                  type="button"
                  key={tmpl.id}
                  onClick={() => {
                    const updated = { ...formData, congratulationNote: tmpl.text };
                    setFormData(updated);
                    onPreviewChange(updated, sketchUrl);
                  }}
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full border transition-all cursor-pointer ${
                    formData.congratulationNote === tmpl.text
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-2xs'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400 hover:bg-slate-100'
                  }`}
                >
                  {tmpl.shortLabel}
                </button>
              ))}
            </div>
          </div>

          {/* Text Area */}
          <div>
            <textarea
              name="congratulationNote"
              rows={2}
              value={formData.congratulationNote}
              onChange={handleChange}
              placeholder="তোমার এই অর্জন অব্যাহত থাকুক, এই কামনায় রইলো অনেক শুভেচ্ছা ও ভালোবাসা।"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white focus:ring-2 focus:ring-slate-900 focus:border-slate-900 text-xs font-medium outline-none transition-all shadow-inner"
            />
          </div>
        </div>
      </div>

      {/* SECTION 4: DIGITAL SIGNATURE CAPTURE & FILE UPLOADS */}
      <div className="space-y-4 pt-4 border-t border-slate-200">
        <div>
          <label className="block text-sm font-bold text-slate-800 flex items-center justify-between">
            <span className="flex items-center gap-2">
              <FileSignature className="w-4 h-4 text-indigo-700" />
              <span>৩. সভাপতি ও অধ্যক্ষের ডিজিটাল স্বাক্ষর সংযুক্তকরণ (Digital Signatures):</span>
            </span>
            <span className="text-[10px] text-indigo-800 bg-indigo-100 font-semibold px-2 py-0.5 rounded-md">
              আঁকুন, আপলোড বা স্যাম্পল প্রয়োগ করুন
            </span>
          </label>
          <p className="text-[11px] text-slate-500 mt-0.5">
            সনদপত্রে প্রাতিষ্ঠানিক আনুষ্ঠানিকতা দিতে সভাপতি ও অধ্যক্ষের স্বাক্ষর ড্রয়িং প্যাডে আঁকুন বা স্ক্যান করা ছবি আপলোড করুন।
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* President Signature Card */}
          <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl space-y-3 relative group">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <span>সভাপতি স্বাক্ষর (President Signature)</span>
                {formData.presidentSignatureImg && (
                  <span className="text-[9px] bg-emerald-100 text-emerald-800 font-bold px-1.5 py-0.5 rounded-full flex items-center gap-0.5">
                    <CheckCircle2 className="w-2.5 h-2.5 text-emerald-600" />
                    সক্রিয়
                  </span>
                )}
              </span>
              {formData.presidentSignatureImg && (
                <button
                  type="button"
                  onClick={() => {
                    const updated = { ...formData, presidentSignatureImg: undefined };
                    setFormData(updated);
                    onPreviewChange(updated, sketchUrl);
                  }}
                  className="text-[10px] text-red-600 hover:text-red-800 hover:underline font-semibold cursor-pointer"
                >
                  রিমুভ
                </button>
              )}
            </div>

            {/* Signature Input Options: Draw Pad | Upload | Sample */}
            <div className="grid grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={() => setActiveSigPad('president')}
                className="py-1.5 px-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border border-indigo-200 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 transition-all cursor-pointer shadow-2xs"
              >
                <PenTool className="w-3 h-3 text-indigo-600" />
                <span>প্যাডে আঁকুন</span>
              </button>

              <input
                type="file"
                ref={presidentSigInputRef}
                accept="image/png,image/jpeg,image/webp,image/*"
                className="hidden"
                onChange={(e) => e.target.files?.[0] && handleSignatureUpload(e.target.files[0], 'president')}
              />
              <button
                type="button"
                onClick={() => presidentSigInputRef.current?.click()}
                className="py-1.5 px-2 bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 transition-all cursor-pointer shadow-2xs"
              >
                <Upload className="w-3 h-3 text-slate-600" />
                <span>আপলোড</span>
              </button>

              <button
                type="button"
                onClick={() => handleApplySampleSignature('president')}
                className="py-1.5 px-2 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 transition-all cursor-pointer shadow-2xs"
              >
                <Sparkles className="w-3 h-3 text-amber-600" />
                <span>স্যাম্পল</span>
              </button>
            </div>

            {/* Signature Display Box */}
            <div className="h-14 bg-white border border-slate-200 rounded-xl p-1.5 flex items-center justify-center overflow-hidden relative shadow-inner">
              {formData.presidentSignatureImg ? (
                <img
                  src={formData.presidentSignatureImg}
                  alt="সভাপতি স্বাক্ষর"
                  className="h-full max-w-full object-contain filter contrast-120 drop-shadow-xs"
                />
              ) : (
                <div className="text-center text-[10px] text-slate-400 font-medium">
                  স্বাক্ষর যুক্ত হয়নি (প্যাডে আঁকুন, আপলোড বা স্যাম্পল প্রয়োগ করুন)
                </div>
              )}
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-600 mb-0.5">পদবি / নাম</label>
              <input
                type="text"
                name="presidentName"
                value={formData.presidentName}
                onChange={handleChange}
                placeholder="সভাপতি"
                className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 font-medium focus:ring-1 focus:ring-slate-800"
              />
            </div>
          </div>

          {/* Principal Signature Card */}
          <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl space-y-3 relative group">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <span>অধ্যক্ষ স্বাক্ষর (Principal Signature)</span>
                {formData.principalSignatureImg && (
                  <span className="text-[9px] bg-emerald-100 text-emerald-800 font-bold px-1.5 py-0.5 rounded-full flex items-center gap-0.5">
                    <CheckCircle2 className="w-2.5 h-2.5 text-emerald-600" />
                    সক্রিয়
                  </span>
                )}
              </span>
              {formData.principalSignatureImg && (
                <button
                  type="button"
                  onClick={() => {
                    const updated = { ...formData, principalSignatureImg: undefined };
                    setFormData(updated);
                    onPreviewChange(updated, sketchUrl);
                  }}
                  className="text-[10px] text-red-600 hover:text-red-800 hover:underline font-semibold cursor-pointer"
                >
                  রিমুভ
                </button>
              )}
            </div>

            {/* Signature Input Options: Draw Pad | Upload | Sample */}
            <div className="grid grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={() => setActiveSigPad('principal')}
                className="py-1.5 px-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border border-indigo-200 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 transition-all cursor-pointer shadow-2xs"
              >
                <PenTool className="w-3 h-3 text-indigo-600" />
                <span>প্যাডে আঁকুন</span>
              </button>

              <input
                type="file"
                ref={principalSigInputRef}
                accept="image/png,image/jpeg,image/webp,image/*"
                className="hidden"
                onChange={(e) => e.target.files?.[0] && handleSignatureUpload(e.target.files[0], 'principal')}
              />
              <button
                type="button"
                onClick={() => principalSigInputRef.current?.click()}
                className="py-1.5 px-2 bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 transition-all cursor-pointer shadow-2xs"
              >
                <Upload className="w-3.5 h-3.5 text-slate-600" />
                <span>আপলোড</span>
              </button>

              <button
                type="button"
                onClick={() => handleApplySampleSignature('principal')}
                className="py-1.5 px-2 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 transition-all cursor-pointer shadow-2xs"
              >
                <Sparkles className="w-3 h-3 text-amber-600" />
                <span>স্যাম্পল</span>
              </button>
            </div>

            {/* Signature Display Box */}
            <div className="h-14 bg-white border border-slate-200 rounded-xl p-1.5 flex items-center justify-center overflow-hidden relative shadow-inner">
              {formData.principalSignatureImg ? (
                <img
                  src={formData.principalSignatureImg}
                  alt="অধ্যক্ষ স্বাক্ষর"
                  className="h-full max-w-full object-contain filter contrast-120 drop-shadow-xs"
                />
              ) : (
                <div className="text-center text-[10px] text-slate-400 font-medium">
                  স্বাক্ষর যুক্ত হয়নি (প্যাডে আঁকুন, আপলোড বা স্যাম্পল প্রয়োগ করুন)
                </div>
              )}
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-600 mb-0.5">পদবি / নাম</label>
              <input
                type="text"
                name="principalName"
                value={formData.principalName}
                onChange={handleChange}
                placeholder="অধ্যক্ষ"
                className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 font-medium focus:ring-1 focus:ring-slate-800"
              />
            </div>
          </div>
        </div>
      </div>

      {/* DIGITAL SIGNATURE CANVAS DRAWING MODAL */}
      <SignaturePadModal
        isOpen={activeSigPad !== null}
        onClose={() => setActiveSigPad(null)}
        onSave={handlePadSaveSignature}
        title={
          activeSigPad === 'president'
            ? 'সভাপতি স্বাক্ষর ডিজিটাল প্যাড (President Signature Pad)'
            : 'অধ্যক্ষ স্বাক্ষর ডিজিটাল প্যাড (Principal Signature Pad)'
        }
      />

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
