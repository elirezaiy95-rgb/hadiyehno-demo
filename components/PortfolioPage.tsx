'use client';
import { useState } from 'react';

import type { Navigate,Portfolio } from '../lib/types';
export default function PortfolioPage({ portfolioItems, navigateTo }: { portfolioItems: Portfolio[]; navigateTo: Navigate }) {
  const [filterCat, setFilterCat] = useState('همه');
  const cats = ['همه', ...Array.from(new Set(portfolioItems.map((i) => i.category)))];

  const visible = filterCat === 'همه' ? portfolioItems : portfolioItems.filter((i) => i.category === filterCat);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="max-w-2xl space-y-3">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#394635] bg-[#394635]/10 px-3 py-1 rounded-full">
          پروژه‌های مفهومی و کانسپت‌های نمایشی دمو
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#171717]">نمونه کانسپت‌های طراحی و ارائه</h1>
        <p className="text-sm text-[#5C5953] leading-relaxed">
          مجموعه‌ای از کانسپت‌های بصری هدایای سازمانی جهت نمایش ترکیب بافت، رنگ و بسته‌بندی در استودیو هدیه‌نو.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {cats.map((c) => (
          <button
            key={c}
            onClick={() => setFilterCat(c)}
            className={`px-4 py-2 rounded-xl text-xs font-bold ${
              filterCat === c ? 'bg-[#171717] text-[#F8F7F4]' : 'bg-[#F8F7F4] border border-[#E8E1D7] text-[#3A3936]'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {visible.map((item) => (
          <div key={item.id} className="bg-[#F8F7F4] rounded-2xl border border-[#E8E1D7] overflow-hidden flex flex-col">
            <img
              src={item.photoSrc}
              alt={item.alt || item.title}
              loading="lazy"
              className="w-full h-60 object-cover"
            />
            <div className="p-7 flex-1 flex flex-col justify-between space-y-5">
              <div>
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="font-bold text-[#394635]">{item.category}</span>
                  <span className="bg-[#E8E1D7] px-3 py-1 rounded-full font-bold text-[#171717]">تیراژ نمونه: {item.quantity}</span>
                </div>
                <h3 className="text-xl font-extrabold text-[#171717]">{item.title}</h3>
                <p className="text-xs text-[#6E6A63] mt-1">{item.client}</p>
                <p className="text-sm text-[#3A3936] mt-4 leading-relaxed">{item.description}</p>
              </div>
              <button
                onClick={() => navigateTo('studio')}
                className="w-full py-3 rounded-xl border border-[#171717] text-[#171717] hover:bg-[#171717] hover:text-[#F8F7F4] text-xs font-bold transition-colors"
              >
                آزمایش مشابه در استودیو لوگو
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}


