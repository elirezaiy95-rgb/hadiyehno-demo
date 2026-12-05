'use client';
import {
  ChevronLeft,
  X
} from 'lucide-react';
import { useState } from 'react';

import type { Blog,Navigate } from '../lib/types';
export default function MagazinePage({ blogPosts, navigateTo }: { blogPosts: Blog[]; navigateTo: Navigate }) {
  const [activeArticle, setActiveArticle] = useState<Blog | null>(null);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="max-w-2xl space-y-2">
        <span className="text-xs font-bold text-[#394635]">مجله تخصصی هدیه‌نو</span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#171717]">ایده‌ها، راهنماهای چاپ و ترندهای هدایای سازمانی</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
        {blogPosts.map((post) => (
          <article key={post.id} className="bg-[#F8F7F4] rounded-2xl border border-[#E8E1D7] overflow-hidden flex flex-col justify-between hover:border-[#394635] transition-all">
            <div>
              <img
                src={post.photoSrc}
                alt={post.alt || post.title}
                loading="lazy"
                className="w-full h-48 object-cover"
              />
              <div className="p-6">
                <div className="flex items-center justify-between text-xs text-[#5C5953] mb-3">
                  <span className="font-bold text-[#394635] bg-[#394635]/10 px-3 py-1 rounded-full">{post.category}</span>
                  <span>{post.readTime}</span>
                </div>
                <h2 className="text-lg font-extrabold text-[#171717] leading-snug">{post.title}</h2>
                <p className="text-sm text-[#5C5953] mt-3 leading-relaxed">{post.excerpt}</p>
              </div>
            </div>
            <div className="px-6 py-4 border-t border-[#E8E1D7] flex items-center justify-between">
              <span className="text-xs text-[#6E6A63]">{post.date}</span>
              <button
                onClick={() => setActiveArticle(post)}
                className="text-xs font-bold text-[#171717] hover:text-[#394635] flex items-center gap-1"
              >
                <span>مطالعه کامل</span>
                <ChevronLeft className="w-4 h-4" />
              </button>
            </div>
          </article>
        ))}
      </div>

      {activeArticle && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#F8F7F4] rounded-3xl max-w-2xl w-full p-7 sm:p-10 space-y-6 max-h-[85vh] overflow-y-auto shadow-2xl border border-[#E8E1D7]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#394635]">{activeArticle.category} • {activeArticle.date}</span>
              <button onClick={() => setActiveArticle(null)} className="p-2 rounded-xl hover:bg-[#E8E1D7]">
                <X className="w-5 h-5" />
              </button>
            </div>
            <img
              src={activeArticle.photoSrc}
              alt={activeArticle.alt || activeArticle.title}
              className="w-full h-56 object-cover rounded-2xl"
            />
            <h2 className="text-2xl font-extrabold text-[#171717] leading-snug">{activeArticle.title}</h2>
            <p className="text-base text-[#2E2D2A] leading-loose">{activeArticle.content}</p>
            <div className="pt-4 border-t border-[#E8E1D7] flex justify-between items-center">
              <button
                onClick={() => {
                  setActiveArticle(null);
                  navigateTo('wizard');
                }}
                className="px-5 py-2.5 rounded-xl bg-[#394635] text-[#F8F7F4] text-xs font-bold"
              >
                طراحی هوشمند هدیه من
              </button>
              <button onClick={() => setActiveArticle(null)} className="text-xs font-bold text-[#5C5953]">
                بستن مقاله
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}


