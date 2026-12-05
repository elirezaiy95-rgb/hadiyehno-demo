'use client';
import {
  ArrowLeft,
  Award,
  ChevronLeft,
  Palette,
  Send,
  ShoppingBag
} from 'lucide-react';
import React,{ useState } from 'react';

import { motion,useReducedMotion } from 'motion/react';
import { asset } from '../lib/assets';
import { HERO_PHOTO,MUG_THERMOS_PHOTO,NOTEBOOK_PEN_PHOTO,TOTE_BOX_PHOTO,formatToman } from '../lib/images';
import { requestMetadata } from '../lib/requests';
import type { Blog,Navigate,OpenStudio,Portfolio,Product,Submission } from '../lib/types';
import ProductThumbnail from './ProductThumbnail';
export default function HomePage({ products, portfolioItems, blogPosts, navigateTo, openInStudio, onAddSubmission }: { products: Product[]; portfolioItems: Portfolio[]; blogPosts: Blog[]; navigateTo: Navigate; openInStudio: OpenStudio; onAddSubmission: (value: Submission) => void }) {
  const reduceMotion = useReducedMotion();
  const [quickForm, setQuickForm] = useState({ name: '', company: '', phone: '', message: '' });

  const categories = [
    {
      name: 'دفترچه و نوشت‌افزار',
      count: products.filter(p => p.category === 'دفترچه و نوشت‌افزار').length,
      desc: 'سررسید چرمی و روانویس فلزی',
      photoSrc: NOTEBOOK_PEN_PHOTO,
      alt: 'سررسید چرمی مشکی و روانویس فلزی'
    },
    {
      name: 'ماگ و تراول‌ماگ',
      count: products.filter(p => p.category === 'ماگ و تراول‌ماگ').length,
      desc: 'تراول ماگ و فلاسک مات زیتونی',
      photoSrc: MUG_THERMOS_PHOTO,
      alt: 'تراول ماگ و فلاسک استیل مات زیتونی'
    },
    {
      name: 'ساک و بسته‌بندی',
      count: products.filter(p => p.category === 'ساک و بسته‌بندی').length,
      desc: 'ساک برزنتی و باکس چوب گردو',
      photoSrc: TOTE_BOX_PHOTO,
      alt: 'ساک دستی برزنتی و جعبه هدیه با درب چوب گردو'
    },
    {
      name: 'گجت و تکنولوژی',
      count: products.filter(p => p.category === 'گجت و تکنولوژی').length,
      desc: 'پاوربانک و اکسسوری رومیزی مدیریتی',
      photoSrc: asset('category-04.webp'),
      alt: 'پک هدایای مدیریتی و اکسسوری‌های رومیزی لوکس'
    },
    {
      name: 'ست‌های مدیریتی',
      count: products.filter(p => p.category === 'ست‌های مدیریتی').length,
      desc: 'پک‌های منتخب و هدایای VIP',
      photoSrc: asset('category-05.webp'),
      alt: 'جعبه هدیه سازمانی لوکس، سررسید چرمی زیتونی، خودکار شامپاینی و ماگ استیل'
    },
    {
      name: 'دوستدار محیط زیست',
      count: products.filter(p => p.category === 'دوستدار محیط زیست').length,
      desc: 'بافت‌های طبیعی، چوب و برزنت',
      photoSrc: asset('category-06.webp'),
      alt: 'ساک دستی برزنتی و جعبه هدیه با درب چوب گردو'
    },
  ];

  const featuredProducts = products.slice(0, 4);

  const handleQuickSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!quickForm.name || !quickForm.phone) return;
    onAddSubmission({
      ...requestMetadata('CON'),
      type: 'فرم تماس سریع صفحه اصلی',
      customerName: `${quickForm.name} (${quickForm.company || 'سازمان'})`,
      phone: quickForm.phone,
      productName: 'مشاوره عمومی هدایای سازمانی',
      colorName: '-',
      quantity: 1,
      estimatedTotal: 0,
      notes: quickForm.message || 'درخواست تماس جهت مشاوره'
    });
    setQuickForm({ name: '', company: '', phone: '', message: '' });
  };

  return (
    <div className="space-y-16 lg:space-y-24">
      {/* 1. Full-Width Photographic Hero Banner (Desktop ~700px, Products Left, Persian Headline Right, Mobile Crop) */}
      <section className="relative w-full overflow-hidden border-b border-[#E8E1D7] lg:h-[700px] min-h-[650px] flex items-end lg:items-center bg-[#171717]">
        {/* Background Commercial Photography (Products framed on left side on desktop, dedicated mobile crop) */}
        <div className="absolute inset-0">
          <picture>
            <source media="(max-width: 767px)" srcSet={asset('hero-mobile.webp')} />
          <img
            src={HERO_PHOTO}
            alt="جعبه هدیه سازمانی لوکس، سررسید چرمی زیتونی، خودکار شامپاینی و ماگ استیل"
            loading="eager"
            fetchPriority="high"
            decoding="async"
            className="w-full h-full object-cover object-[18%_55%] sm:object-[22%_50%] lg:object-left"
          />
          </picture>
          {/* Subtle directional overlay ensuring crisp Persian typography contrast on the right */}
          <div className="hidden lg:block absolute inset-0 bg-gradient-to-l from-[#151914] via-[#151914]/65 to-transparent" />
          <div className="lg:hidden absolute inset-0 bg-gradient-to-t from-[#151914] via-[#151914]/75 to-transparent" />
        </div>

        {/* Hero Content Grid: Right-aligned Persian Headline & CTAs, Left side showcases photography */}
        <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-0">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
            <motion.div className="lg:col-span-6 space-y-6"
              initial={reduceMotion ? false : { y: 14 }}
              animate={{ y: 0 }}
              transition={{ duration: 0.55, ease: 'easeOut' }}>
              <h1 className="text-3xl sm:text-5xl lg:text-[58px] font-extrabold text-[#F8F7F4] leading-[1.24] tracking-tight">
                هدایای سازمانی با امضای برند شما
              </h1>

              <p className="text-base sm:text-lg text-[#E8E1D7] leading-relaxed max-w-xl">
                برای مناسبت و بودجه‌تان هدیه انتخاب کنید و پیش‌نمایش چاپ لوگو را روی محصول ببینید.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <button
                  onClick={() => navigateTo('wizard')}
                  className="px-7 py-4 rounded-xl bg-[#B49A72] hover:bg-[#d3ba92] text-[#171717] font-semibold text-sm sm:text-base transition-colors flex items-center gap-2.5"
                >
                  <span>طراحی هوشمند هدیه من</span>
                  <ArrowLeft className="w-4 h-4 text-[#B49A72]" />
                </button>

                <button
                  onClick={() => navigateTo('catalog')}
                  className="px-7 py-4 rounded-xl bg-[#F8F7F4]/95 hover:bg-[#E8E1D7] text-[#171717] border border-[#171717]/20 font-semibold text-sm sm:text-base transition-colors flex items-center gap-2"
                >
                  <ShoppingBag className="w-4 h-4 text-[#394635]" />
                  <span>کشف مجموعه هدایا</span>
                </button>
              </div>
            </motion.div>

            {/* Left Column reserved so the corporate gift set photograph remains prominent */}
            <div className="hidden lg:block lg:col-span-5" />
          </div>
        </div>
      </section>

      {/* 2. Minimal Product Category Navigation & Featured Collections */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10 pb-5 border-b border-[#E8E1D7]">
          <div>
            <span className="text-xs font-bold text-[#394635] block mb-1.5">
              دسته‌بندی محصولات
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#171717]">
              مجموعه‌های برگزیده هدایای سازمانی
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {categories.slice(0, 4).map((cat) => (
              <button
                key={cat.name}
                onClick={() => navigateTo('catalog', cat.name)}
                className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#E8E1D7]/70 hover:bg-[#394635] hover:text-[#F8F7F4] text-[#171717] transition-colors"
              >
                {cat.name}
              </button>
            ))}
            <button
              onClick={() => navigateTo('catalog')}
              className="px-3.5 py-2 rounded-lg text-xs font-bold text-[#394635] hover:text-[#171717] flex items-center gap-1"
            >
              <span>همه دسته‌ها</span>
              <ArrowLeft className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map(cat => (
            <button type="button"
              key={cat.name}
              onClick={() => navigateTo('catalog', cat.name)}
              className="group text-right bg-[#F8F7F4] border border-[#E8E1D7] hover:border-[#394635] rounded-2xl overflow-hidden transition-all"
            >
              <img
                src={cat.photoSrc}
                alt={cat.alt}
                loading="lazy"
                className="w-full h-52 object-cover object-center transition-transform duration-500 group-hover:scale-105"
              />
              <div className="p-5 flex items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold text-[#171717] group-hover:text-[#394635] transition-colors">
                    {cat.name}
                  </h3>
                  <p className="text-xs text-[#5C5953] mt-1">{cat.desc}</p>
                </div>
                <span className="text-xs font-semibold bg-[#E8E1D7] text-[#171717] px-3 py-1 rounded-full shrink-0">
                  {cat.count} مدل
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 3. Asymmetric Editorial Spotlight: Executive Sets & Personalized Gifts */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-[#E8E1D7]/55 border border-[#E8E1D7] rounded-3xl p-6 sm:p-10">
          <div className="lg:col-span-6 space-y-5">
            <span className="text-xs font-bold text-[#394635] uppercase tracking-wide block">
              ست‌های مدیریتی و هدایای اختصاصی برند
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-[#171717] leading-snug">
              ترکیب بافت چرم، فلز برس‌خورده و چوب طبیعی برای جایگاه برند شما
            </h2>
            <p className="text-sm sm:text-base text-[#3A3936] leading-relaxed">
              از سررسید چرمی مشکی و روانویس فلزی تا تراول ماگ مات زیتونی و پاوربانک آلومینیومی؛ هر قطعه با دقت انتخاب می‌شود تا هم در استفاده روزمره کارآمد باشد و هم حس اصالت و دقت سازمان شما را منتقل کند.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                onClick={() => openInStudio(products.find(product => product.category === 'ست‌های مدیریتی') ?? products[0])}
                className="px-6 py-3 rounded-xl bg-[#394635] hover:bg-[#171717] text-[#F8F7F4] text-xs sm:text-sm font-bold transition-colors"
              >
                شخصی‌سازی ست در استودیو لوگو
              </button>
              <button
                onClick={() => navigateTo('wizard')}
                className="px-6 py-3 rounded-xl bg-[#F8F7F4] hover:bg-[#171717] hover:text-[#F8F7F4] text-[#171717] border border-[#171717]/15 text-xs sm:text-sm font-bold transition-colors"
              >
                پیشنهاد بر اساس بودجه
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 grid grid-cols-2 gap-4">
            <img
              src={asset('detail-01.webp')}
              alt="سررسید چرمی مشکی و روانویس فلزی"
              loading="lazy"
              className="w-full h-56 sm:h-64 object-cover rounded-2xl border border-[#E8E1D7]"
            />
            <img
              src={asset('detail-03.webp')}
              alt="تراول ماگ و فلاسک استیل مات زیتونی"
              loading="lazy"
              className="w-full h-56 sm:h-64 object-cover rounded-2xl border border-[#E8E1D7]"
            />
          </div>
        </div>
      </section>

      {/* 4. Featured Products Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <span className="text-xs font-bold text-[#394635] block mb-1.5">منتخب کاتالوگ</span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#171717]">هدایای پرطرفدار قابل شخصی‌سازی</h2>
          </div>
          <span className="text-xs text-[#5C5953] bg-[#E8E1D7]/70 px-3.5 py-2 rounded-full">
            قیمت‌های نمایشی دمو (تومان)
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featuredProducts.map((product) => (
            <div
              key={product.id}
              className="group bg-[#F8F7F4] rounded-2xl border border-[#E8E1D7] overflow-hidden flex flex-col justify-between hover:border-[#394635] transition-all"
            >
              <div>
                <div className="relative">
                  <ProductThumbnail product={product} colorHex={product.colors[0].hex} className="h-52" />
                  <span className="absolute top-3 right-3 bg-[#F8F7F4]/95 text-[#171717] text-[11px] font-semibold px-3 py-1 rounded-full border border-[#E8E1D7]">
                    {product.style}
                  </span>
                </div>
                <div className="p-5">
                  <span className="text-[11px] text-[#394635] font-semibold">{product.category}</span>
                  <h3 className="text-base font-bold text-[#171717] mt-1 line-clamp-1">{product.name}</h3>
                  <p className="text-xs text-[#5C5953] mt-2 line-clamp-2 leading-relaxed">{product.description}</p>

                  <div className="flex items-center gap-1.5 mt-4">
                    {product.colors.map((c, idx) => (
                      <span
                        key={idx}
                        title={c.name}
                        className="w-4 h-4 rounded-full border border-black/15"
                        style={{ backgroundColor: c.hex }}
                      />
                    ))}
                  </div>
                </div>
              </div>

              <div className="p-5 pt-0 space-y-3">
                <div className="pt-3 border-t border-[#E8E1D7] flex items-baseline justify-between">
                  <span className="text-[11px] text-[#5C5953]">قیمت نمایشی واحد:</span>
                  <span className="text-sm font-extrabold text-[#171717]">
                    {formatToman(product.price)} <span className="text-[11px] font-normal">تومان</span>
                  </span>
                </div>
                <button
                  onClick={() => openInStudio(product)}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#171717] hover:bg-[#394635] text-[#F8F7F4] text-xs font-semibold transition-colors flex items-center justify-center gap-2"
                >
                  <Palette className="w-3.5 h-3.5 text-[#B49A72]" />
                  <span>شخصی‌سازی با لوگوی من</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Smart Gift Assistant & Live Logo Customization Showcase */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-4">
            <img
              src={asset('studio.webp')}
              alt="سررسید چرمی مشکی دست‌دوز و روانویس فلزی برس‌خورده"
              loading="lazy"
              className="w-full h-72 sm:h-80 object-cover rounded-2xl border border-[#E8E1D7]"
            />
            <img
              src={asset('detail-02.webp')}
              alt="ساک دستی برزنتی و جعبه هدیه با درب چوب گردو"
              loading="lazy"
              className="w-full h-56 object-cover rounded-2xl border border-[#E8E1D7]"
            />
          </div>

          <div className="lg:col-span-6 space-y-6">
            <span className="text-xs font-bold text-[#394635] block">
              دستیار هوشمند و استودیو چاپ زنده
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-[#171717] leading-snug">
              پیش از تولید، لوگوی خود را روی تصویر مفهومی محصول ببینید
            </h2>
            <p className="text-sm sm:text-base text-[#3A3936] leading-relaxed">
              در استودیو زنده هدیه‌نو می‌توانید لوگوی سازمان را بارگذاری کنید، جایگاه آن را در محدوده مجاز چاپ جابه‌جا کنید، اندازه، زاویه و شفافیت را تنظیم نمایید و خروجی PNG بگیرید یا با دستیار ۹ مرحله‌ای بهترین گزینه را بر اساس بودجه و مناسبت پیدا کنید.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              <div className="p-4 rounded-2xl bg-[#E8E1D7]/60 border border-[#E8E1D7]">
                <span className="text-xs font-extrabold text-[#394635] block mb-1">دستیار ۹ مرحله‌ای</span>
                <p className="text-xs text-[#3A3936]">تطبیق صنعت، مناسبت، مخاطب، تیراژ، بودجه و رنگ سازمانی</p>
              </div>
              <div className="p-4 rounded-2xl bg-[#E8E1D7]/60 border border-[#E8E1D7]">
                <span className="text-xs font-extrabold text-[#394635] block mb-1">استودیو HTML5 Canvas</span>
                <p className="text-xs text-[#3A3936]">جابه‌جایی، چرخش، مقایسه قبل/بعد، تمام‌صفحه و خروجی PNG</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                onClick={() => navigateTo('studio')}
                className="px-6 py-3.5 rounded-xl bg-[#394635] hover:bg-[#171717] text-[#F8F7F4] text-sm font-bold transition-colors"
              >
                ورود به استودیو چاپ لوگو
              </button>
              <button
                onClick={() => navigateTo('wizard')}
                className="px-6 py-3.5 rounded-xl bg-[#171717] hover:bg-[#394635] text-[#F8F7F4] text-sm font-bold transition-colors"
              >
                طراحی هوشمند هدیه من
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Illustrative Portfolio Projects Gallery */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-bold text-[#394635] mb-1.5">
              <Award className="w-4 h-4 text-[#B49A72]" />
              <span>پروژه‌های مفهومی نمایشی (Illustrative Concept Projects)</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#171717]">نمونه کانسپت‌های طراحی سازمانی</h2>
          </div>
          <button
            onClick={() => navigateTo('portfolio')}
            className="text-sm font-bold text-[#171717] hover:text-[#394635] flex items-center gap-1.5"
          >
            <span>مشاهده همه نمونه‌کارها</span>
            <ArrowLeft className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {portfolioItems.slice(0, 2).map((item) => (
            <div key={item.id} className="bg-[#F8F7F4] rounded-2xl border border-[#E8E1D7] overflow-hidden grid grid-cols-1 sm:grid-cols-5">
              <div className="sm:col-span-2">
                <img
                  src={item.photoSrc}
                  alt={item.alt || item.title}
                  loading="lazy"
                  className="w-full h-full min-h-[210px] object-cover"
                />
              </div>
              <div className="sm:col-span-3 p-6 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-[11px] font-semibold text-[#394635] bg-[#E8E1D7] px-2.5 py-1 rounded-full">
                      {item.category}
                    </span>
                    <span className="text-xs font-bold text-[#171717]">{item.quantity}</span>
                  </div>
                  <h3 className="text-lg font-bold text-[#171717] mt-1">{item.title}</h3>
                  <p className="text-xs text-[#6E6A63] mt-1">{item.client}</p>
                  <p className="text-sm text-[#3A3936] mt-3 leading-relaxed">{item.description}</p>
                </div>
                <button
                  onClick={() => navigateTo('portfolio')}
                  className="mt-5 text-xs font-bold text-[#171717] hover:text-[#394635] flex items-center gap-1"
                >
                  <span>مشاهده جزئیات کانسپت</span>
                  <ChevronLeft className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 7. Magazine Section with Commercial Editorial Photography */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-10">
          <div>
            <span className="text-xs font-bold text-[#394635] block mb-1.5">مجله تحلیلی هدیه‌نو</span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#171717]">راهنماها و ترندهای هدیه سازمانی</h2>
          </div>
          <button
            onClick={() => navigateTo('magazine')}
            className="text-sm font-bold text-[#171717] hover:text-[#394635] flex items-center gap-1.5"
          >
            <span>همه مقالات</span>
            <ArrowLeft className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {blogPosts.slice(0, 3).map((post) => (
            <article
              key={post.id}
              onClick={() => navigateTo('magazine')}
              className="cursor-pointer group bg-[#F8F7F4] rounded-2xl border border-[#E8E1D7] overflow-hidden hover:border-[#394635] transition-all flex flex-col justify-between"
            >
              <div>
                <img
                  src={post.photoSrc}
                  alt={post.alt || post.title}
                  loading="lazy"
                  className="w-full h-44 object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="p-6">
                  <div className="flex items-center justify-between text-xs text-[#5C5953] mb-3">
                    <span className="font-semibold text-[#394635]">{post.category}</span>
                    <span>{post.readTime}</span>
                  </div>
                  <h3 className="text-base font-bold text-[#171717] group-hover:text-[#394635] transition-colors leading-snug">
                    {post.title}
                  </h3>
                  <p className="text-xs text-[#5C5953] mt-2.5 leading-relaxed line-clamp-3">
                    {post.excerpt}
                  </p>
                </div>
              </div>
              <div className="px-6 py-4 border-t border-[#E8E1D7] flex items-center justify-between text-xs">
                <span className="text-[#6E6A63]">{post.date}</span>
                <span className="font-bold text-[#171717] flex items-center gap-1">
                  <span>مطالعه مقاله</span>
                  <ChevronLeft className="w-3.5 h-3.5" />
                </span>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 8. Full-Width Cinematic Packaging CTA Banner */}
      <section className="relative w-full overflow-hidden border-y border-[#E8E1D7] min-h-[420px] flex items-center">
        <img
          src={asset('collection.webp')}
          alt="بسته‌بندی دقیق و حرفه‌ای هدیه سازمانی لوکس با سررسید چرمی زیتونی، خودکار شامپاینی و ماگ استیل"
          loading="lazy"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-[#171717]/75" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 w-full grid grid-cols-1 lg:grid-cols-12 gap-10 items-center text-[#F8F7F4]">
          <div className="lg:col-span-6 space-y-5">
            <span className="inline-block text-xs font-bold text-[#B49A72] bg-white/10 px-3.5 py-1.5 rounded-full">
              بسته‌بندی و ارائه اختصاصی
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold leading-tight">
              هدیه بعدی برندتان را متفاوت انتخاب کنید
            </h2>
            <p className="text-sm sm:text-base text-[#E8E1D7] leading-relaxed">
              هر جزئیات در بسته‌بندی و انتخاب هدیه، روایتی از دقت و توجه برند شماست. همین حالا هدیه اختصاصی خود را طراحی کنید یا درخواست مشاوره ثبت نمایید.
            </p>
            <div className="pt-1">
              <button
                onClick={() => navigateTo('wizard')}
                className="px-7 py-3.5 rounded-xl bg-[#B49A72] hover:bg-[#c6ae88] text-[#171717] text-sm font-extrabold transition-colors inline-flex items-center gap-2"
              >
                <span>شروع طراحی هدیه اختصاصی</span>
                <ArrowLeft className="w-4 h-4" />
              </button>
            </div>
          </div>

          <form onSubmit={handleQuickSubmit} className="lg:col-span-6 bg-[#171717]/85 border border-white/15 rounded-2xl p-6 space-y-3.5">
            <p className="text-xs font-bold text-[#B49A72]">ثبت سریع درخواست مشاوره (نسخه دمو)</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <input
                type="text"
                required
                placeholder="نام و نام خانوادگی *"
                value={quickForm.name}
                onChange={(e) => setQuickForm({ ...quickForm, name: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/15 text-[#F8F7F4] placeholder-[#B5AFA5] text-sm focus:outline-none focus:border-[#B49A72]"
              />
              <input
                type="text"
                placeholder="نام سازمان / شرکت"
                value={quickForm.company}
                onChange={(e) => setQuickForm({ ...quickForm, company: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/15 text-[#F8F7F4] placeholder-[#B5AFA5] text-sm focus:outline-none focus:border-[#B49A72]"
              />
            </div>
            <input
              type="tel"
              required
              placeholder="شماره تماس *"
              value={quickForm.phone}
              onChange={(e) => setQuickForm({ ...quickForm, phone: e.target.value })}
              className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/15 text-[#F8F7F4] placeholder-[#B5AFA5] text-sm focus:outline-none focus:border-[#B49A72]"
            />
            <textarea
              rows={2}
              placeholder="مناسبت یا تیراژ تقریبی..."
              value={quickForm.message}
              onChange={(e) => setQuickForm({ ...quickForm, message: e.target.value })}
              className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/15 text-[#F8F7F4] placeholder-[#B5AFA5] text-sm focus:outline-none focus:border-[#B49A72]"
            />
            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-[#394635] hover:bg-[#495944] text-[#F8F7F4] font-bold text-sm transition-colors flex items-center justify-center gap-2"
            >
              <Send className="w-4 h-4 text-[#B49A72]" />
              <span>ارسال درخواست مشاوره</span>
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}

