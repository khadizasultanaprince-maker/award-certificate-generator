import React from 'react';
import { Sparkles, CheckCircle2, Award, Download, Palette, Layers, Database } from 'lucide-react';

export const UserGuide: React.FC = () => {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8 space-y-8 max-w-4xl mx-auto shadow-sm">
      <div className="border-b border-slate-150 pb-4">
        <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
          <Sparkles className="w-6 h-6 text-amber-500" />
          <span>অ্যাপ ব্যবহারের গাইডলাইন ও দিকনির্দেশনা</span>
        </h2>
        <p className="text-sm text-slate-600 mt-1">
          হাতে আঁকা পেন্সিল স্কেচ সম্মাননা কার্ড জেনারেটরের বৈশিষ্ট্যসমূহ
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="flex gap-4 items-start p-4 bg-slate-50 rounded-xl border border-slate-200/60">
          <div className="w-10 h-10 rounded-lg bg-amber-500 text-slate-950 flex items-center justify-center font-bold shrink-0">
            ১
          </div>
          <div className="space-y-1">
            <h3 className="font-bold text-slate-900 text-base">১. ছবি ও তথ্য ইনপুট</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              ছবি, নাম, শ্রেণি, রোল ও স্থান ইনপুট দিন। সাথে প্রতিষ্ঠান ও ইভেন্টের নাম পরিবর্তন করার সুবিধা রয়েছে।
            </p>
          </div>
        </div>

        <div className="flex gap-4 items-start p-4 bg-slate-50 rounded-xl border border-slate-200/60">
          <div className="w-10 h-10 rounded-lg bg-slate-900 text-white flex items-center justify-center font-bold shrink-0">
            ২
          </div>
          <div className="space-y-1">
            <h3 className="font-bold text-slate-900 text-base">২. হাতে আঁকা স্কেচ ইফেক্ট</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              আপলোড করা ছবি অটোমেটিক ক্যানভাস অ্যালগরিদমের মাধ্যমে আসল হাতে আঁকা পেন্সিল স্কেচ রূপ ধারণ করবে।
            </p>
          </div>
        </div>

        <div className="flex gap-4 items-start p-4 bg-slate-50 rounded-xl border border-slate-200/60">
          <div className="w-10 h-10 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-bold shrink-0">
            ৩
          </div>
          <div className="space-y-1">
            <h3 className="font-bold text-slate-900 text-base">৩. ডাটাবেজে সংরক্ষণ ও গ্যালারি</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              "পাবলিশ ও ডাটাবেজে সংরক্ষণ করুন" বাটনে চাপ দিলেই সার্ভার ডাটাবেজে কার্ড সংরক্ষিত হবে এবং গ্যালারিতে দেখাবে।
            </p>
          </div>
        </div>

        <div className="flex gap-4 items-start p-4 bg-slate-50 rounded-xl border border-slate-200/60">
          <div className="w-10 h-10 rounded-lg bg-emerald-600 text-white flex items-center justify-center font-bold shrink-0">
            ৪
          </div>
          <div className="space-y-1">
            <h3 className="font-bold text-slate-900 text-base">৪. হাই-রেজুলেশন PNG ডাউনলোড</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              এক ক্লিকেই প্রিন্ট করার উপযোগী হাই-রেজুলেশন HD PNG ছবি হিসেবে ফ্রেমসহ ডাউনলোড করতে পারবেন।
            </p>
          </div>
        </div>

        <div className="flex gap-4 items-start p-4 bg-slate-50 rounded-xl border border-slate-200/60 md:col-span-2">
          <div className="w-10 h-10 rounded-lg bg-rose-600 text-white flex items-center justify-center font-bold shrink-0">
            ৫
          </div>
          <div className="space-y-1">
            <h3 className="font-bold text-slate-900 text-base">৫. অনলাইন QR কোড সত্যতা যাচাই</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              প্রত্যেকটি সানন্দপত্র কার্ডে অটোমেটিক একটি অনন্য QR কোড যুক্ত হয়। যেকোনো স্মার্টফোনের ক্যামেরা দিয়ে QR কোডটি স্ক্যান করলে বা লিংক ভিজিট করলে অনলাইনে সানন্দপত্রের আসল সত্যতা ও তথ্য তাৎক্ষণিক যাচাই করা যায়।
            </p>
          </div>
        </div>
      </div>

      <div className="bg-amber-50 rounded-xl border border-amber-200 p-5 space-y-2">
        <h4 className="font-bold text-amber-900 text-sm flex items-center gap-2">
          <Award className="w-4 h-4 text-amber-600" />
          <span>নান্দনিক ফ্রেম ও বর্ডারের বৈশিষ্ট্য:</span>
        </h4>
        <ul className="text-xs text-amber-800 space-y-1.5 list-disc pl-5">
          <li>ভিনটেজ আলংকারিক চারকোনা বর্ডার ও কারুকার্যময় কর্নার ফ্লোরিশ।</li>
          <li>প্রতিষ্ঠান emblem লোগো এবং "শিক্ষাই আলো, শিক্ষাই ভবিষ্যৎ" মোটো।</li>
          <li>চ্যাম্পিয়নশিপ রিবন ব্যাজ ও শুভেচ্ছা বার্তা।</li>
          <li>সভাপতি ও অধ্যক্ষের হাতে লেখা ভেরিফাইড স্বাক্ষর।</li>
        </ul>
      </div>
    </div>
  );
};
