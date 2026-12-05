'use client';
import {
  Mail,MapPin
} from 'lucide-react';
import React,{ useState } from 'react';

import { requestMetadata } from '../lib/requests';
import type { Submission } from '../lib/types';
export default function ContactPage({ onSubmitContact }: { onSubmitContact: (value: Submission) => void }) {
  const [form, setForm] = useState({ name: '', company: '', phone: '', subject: 'مشاوره هدایای نوروزی', message: '' });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    onSubmitContact({
      ...requestMetadata('MSG'),
      type: 'پیام صفحه تماس با ما',
      customerName: `${form.name} (${form.company || 'سازمان'})`,
      phone: form.phone,
      productName: form.subject,
      colorName: '-',
      quantity: 1,
      estimatedTotal: 0,
      notes: form.message
    });
    setForm({ name: '', company: '', phone: '', subject: 'مشاوره هدایای نوروزی', message: '' });
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5 space-y-6">
          <span className="text-xs font-bold text-[#394635]">تماس با استودیو هدیه‌نو</span>
          <h1 className="text-3xl font-extrabold text-[#171717]">ثبت درخواست مشاوره و بررسی نیاز سازمانی</h1>
          <p className="text-sm text-[#3A3936] leading-relaxed">
            در این نسخه دمو، پیام‌های ثبت‌شده به صورت محلی در مرورگر شما ذخیره می‌شوند تا جریان کاری بررسی درخواست‌ها قابل آزمایش باشد.
          </p>
          <div className="space-y-4 pt-2 text-sm">
            <div className="p-4 rounded-2xl bg-[#F8F7F4] border border-[#E8E1D7] flex items-start gap-3">
              <MapPin className="w-5 h-5 text-[#394635] shrink-0 mt-0.5" />
              <div>
                <strong className="block text-[#171717]">واحد مشاوره هدایای سازمانی:</strong>
                <span className="text-xs text-[#5C5953]">دفتر مرکزی استودیو هدیه‌نو (نمایشی دمو)</span>
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-[#F8F7F4] border border-[#E8E1D7] flex items-start gap-3">
              <Mail className="w-5 h-5 text-[#394635] shrink-0 mt-0.5" />
              <div>
                <strong className="block text-[#171717]">پست الکترونیک دمو:</strong>
                <span className="text-xs text-[#5C5953]" dir="auto">نشانی آزمایشی: demo@hadiyehno.example</span>
              </div>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="lg:col-span-7 bg-[#F8F7F4] rounded-3xl border border-[#E8E1D7] p-7 sm:p-10 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold mb-1.5">نام و نام خانوادگی *</label>
              <input
                type="text"
                required
                aria-label="نام و نام خانوادگی"
                autoComplete="name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-[#E8E1D7]/40 border border-[#E8E1D7] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1.5">نام سازمان / شرکت</label>
              <input
                type="text"
                value={form.company}
                onChange={(e) => setForm({ ...form, company: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-[#E8E1D7]/40 border border-[#E8E1D7] text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold mb-1.5">شماره تماس *</label>
              <input
                type="tel"
                aria-label="شماره تماس"
                autoComplete="tel"
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-[#E8E1D7]/40 border border-[#E8E1D7] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1.5">موضوع درخواست</label>
              <select
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-[#E8E1D7]/40 border border-[#E8E1D7] text-sm"
              >
                <option>مشاوره هدایای نوروزی</option>
                <option>درخواست بررسی نمونه‌ها</option>
                <option>طراحی پک اختصاصی VIP</option>
                <option>سایر موارد</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold mb-1.5">شرح درخواست *</label>
            <textarea
              rows={4}
              aria-label="شرح درخواست"
              required
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              className="w-full px-4 py-3 rounded-xl bg-[#E8E1D7]/40 border border-[#E8E1D7] text-sm"
            />
          </div>

          <button
            type="submit"
            className="w-full py-4 rounded-xl bg-[#171717] hover:bg-[#394635] text-[#F8F7F4] text-sm font-bold transition-colors"
          >
            ثبت درخواست در این مرورگر
          </button>
        </form>
      </div>
    </div>
  );
}

