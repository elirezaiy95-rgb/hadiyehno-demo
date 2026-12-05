'use client';

import { HERO_PHOTO } from '../lib/images';
import type { Navigate } from '../lib/types';
export default function AboutPage({ navigateTo }: { navigateTo: Navigate }) {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-14">
      <div className="bg-[#F8F7F4] rounded-3xl border border-[#E8E1D7] overflow-hidden">
        <img
          src={HERO_PHOTO}
          alt="بسته‌بندی دقیق و حرفه‌ای هدیه سازمانی لوکس با سررسید چرمی زیتونی، خودکار شامپاینی و ماگ استیل"
          className="w-full h-64 sm:h-72 object-cover"
        />
        <div className="p-8 sm:p-12 space-y-6">
          <span className="text-xs font-bold text-[#394635]">درباره استودیو هدیه‌نو</span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#171717] leading-tight">
            بازتعریف مفهوم هدیه سازمانی با ترکیب طراحی مینیمال و شخصی‌سازی زنده
          </h1>
          <p className="text-base text-[#3A3936] leading-loose">
            «هدیه‌نو» با هدف ارائه تجربه‌ای شفاف و دقیق در انتخاب هدایای سازمانی طراحی شده است. به جای انتخاب‌های پراکنده، مجموعه‌ای منسجم از محصولات با بافت‌های واقعی چرم، فلز، چوب و پارچه را در کنار دستیار ۹ مرحله‌ای و استودیو چاپ زنده لوگو فراهم کرده‌ایم.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 pt-4">
            <div className="p-5 rounded-2xl bg-[#E8E1D7]/55 border border-[#E8E1D7]">
              <h3 className="font-bold text-[#171717] mb-1.5">کیفیت متریال</h3>
              <p className="text-xs text-[#5C5953] leading-relaxed">توجه به بافت واقعی، دوخت تمیز و کارایی روزمره هدایا.</p>
            </div>
            <div className="p-5 rounded-2xl bg-[#E8E1D7]/55 border border-[#E8E1D7]">
              <h3 className="font-bold text-[#171717] mb-1.5">پیش‌نمایش زنده</h3>
              <p className="text-xs text-[#5C5953] leading-relaxed">مشاهده جایگاه و مقیاس لوگو روی محصول در استودیو آنلاین.</p>
            </div>
            <div className="p-5 rounded-2xl bg-[#E8E1D7]/55 border border-[#E8E1D7]">
              <h3 className="font-bold text-[#171717] mb-1.5">بسته‌بندی منسجم</h3>
              <p className="text-xs text-[#5C5953] leading-relaxed">هماهنگی رنگ، سبک و پیام برند در ارائه نهایی هدیه.</p>
            </div>
          </div>
          <div className="pt-4">
            <button
              onClick={() => navigateTo('wizard')}
              className="px-7 py-3.5 rounded-xl bg-[#171717] hover:bg-[#394635] text-[#F8F7F4] text-sm font-bold transition-colors"
            >
              طراحی هوشمند هدیه من
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}


