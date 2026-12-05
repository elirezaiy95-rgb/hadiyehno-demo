'use client';
import {
  ArrowLeft,ArrowRight,Check,
  CheckCircle2,
  Info,
  Palette,
  RotateCcw,
  Sparkles
} from 'lucide-react';
import React,{ useMemo,useState } from 'react';

import { asset } from '../lib/assets';
import { formatToman,getProductAlt,getProductPhoto } from '../lib/images';
import { recommend } from '../lib/recommend';
import { requestMetadata } from '../lib/requests';
import type { OpenStudio,Product,Setter,Submission,WizardData } from '../lib/types';
export default function WizardPage({ products, wizardStep, setWizardStep, wizardData, setWizardData, openInStudio, onSaveSubmission }: { products: Product[]; wizardStep: number; setWizardStep: Setter<number>; wizardData: WizardData; setWizardData: Setter<WizardData>; openInStudio: OpenStudio; onSaveSubmission: (value: Submission) => void }) {
  const [validationError, setValidationError] = useState('');
  const [customerContact, setCustomerContact] = useState({ name: '', phone: '' });
  const [savedNotice, setSavedNotice] = useState(false);

  const totalSteps = 9;

  const industries = [
    'فناوری و استارتاپ',
    'بانکی، مالی و بیمه',
    'صنعتی، نفت و پتروشیمی',
    'پزشکی، دارویی و سلامت',
    'بازرگانی و خرده‌فروشی',
    'فرهنگی، هنری و آموزشی',
    'سایر حوزه‌های کسب‌وکار'
  ];

  const occasions = [
    { id: 'نوروز', desc: 'هدایای آغاز سال نو و تبریک نوروزی', photoSrc: asset('wizard-02.webp') },
    { id: 'شب یلدا', desc: 'پک‌های اصیل و گرم شب چله', photoSrc: asset('product-15.webp') },
    { id: 'نمایشگاه', desc: 'هدایای کاربردی برای غرفه‌ها و رویدادها', photoSrc: asset('product-18.webp') },
    { id: 'هدیه سازمانی', desc: 'قدردانی از تیم، مناسبت‌های اداری و آنبوردینگ', photoSrc: asset('product-10.webp') },
    { id: 'هدیه مشتریان ویژه', desc: 'تقدیر از مشتریان کلیدی و وفادار', photoSrc: asset('product-19.webp') },
    { id: 'مناسبت اختصاصی', desc: 'سالگرد تاسیس برند، همایش یا افتتاحیه', photoSrc: asset('product-24.webp') }
  ];

  const audiences = [
    { id: 'کارکنان', desc: 'پرسنل و اعضای تیم سازمان', photoSrc: asset('product-11.webp') },
    { id: 'مدیران', desc: 'مدیران میانی و ارشد سازمان‌ها', photoSrc: asset('product-04.webp') },
    { id: 'مشتریان', desc: 'مشتریان عمومی و بازدیدکنندگان', photoSrc: asset('product-14.webp') },
    { id: 'مشتریان VIP', desc: 'مشتریان سطح اول و استراتژیک', photoSrc: asset('product-19.webp') },
    { id: 'شرکای تجاری', desc: 'تامین‌کنندگان، سرمایه‌گذاران و شرکا', photoSrc: asset('product-17.webp') }
  ];

  const styles = [
    { id: 'لوکس', desc: 'متریال نفیس، چرم طبیعی و بسته‌بندی سلطنتی', photoSrc: asset('category-05.webp') },
    { id: 'مینیمال', desc: 'طراحی ساده، مدرن و الهام‌گرفته از خطوط تمیز', photoSrc: asset('product-12.webp') },
    { id: 'کاربردی', desc: 'محصولات روزمره با بیشترین میزان استفاده', photoSrc: asset('product-06.webp') },
    { id: 'اقتصادی', desc: 'بهینه‌ترین هزینه برای تیراژهای بالا', photoSrc: asset('product-05.webp') },
    { id: 'خلاقانه', desc: 'طراحی متفاوت و غافلگیرکننده برای مخاطب', photoSrc: asset('product-22.webp') },
    { id: 'دوستدار محیط زیست', desc: 'چوب گردو، برزنت و متریال پایدار', photoSrc: asset('category-06.webp') }
  ];

  const stepContextMedia: Record<number, { src: string; caption: string }> = {
    1: { src: asset('wizard-01.webp'), caption: `صنعت انتخاب‌شده: ${wizardData.industry}` },
    2: { src: asset('wizard-02.webp'), caption: `مناسبت: ${wizardData.occasion}` },
    3: { src: asset('wizard-03.webp'), caption: `مخاطب هدف: ${wizardData.audience}` },
    4: { src: asset('wizard-04.webp'), caption: `تیراژ: ${formatToman(wizardData.quantity)} عدد` },
    5: { src: asset('wizard-05.webp'), caption: `بودجه: ${formatToman(wizardData.budgetAmount)} تومان` },
    6: { src: asset('wizard-06.webp'), caption: `سبک طراحی: ${wizardData.style}` },
    7: { src: asset('wizard-07.webp'), caption: 'هماهنگی رنگ‌های سازمانی با محصول' },
    8: { src: asset('wizard-08.webp'), caption: `تحویل مورد انتظار: ${wizardData.deliveryDate || 'تعیین نشده'}` },
    9: { src: asset('wizard-09.webp'), caption: 'پیشنهادهای تطبیق‌یافته شبیه‌ساز دمو' }
  };

  const handleNext = () => {
    setValidationError('');
    if (wizardStep === 1 && !wizardData.industry) {
      setValidationError('لطفاً حوزه فعالیت کسب‌وکار خود را انتخاب کنید.');
      return;
    }
    if (wizardStep === 4 && (!Number.isSafeInteger(wizardData.quantity) || wizardData.quantity < 1 || wizardData.quantity > 100000)) {
      setValidationError('لطفاً تعداد گیرندگان معتبر (۱ تا ۱۰۰٬۰۰۰ عدد) وارد کنید.');
      return;
    }
    if (wizardStep === 5 && (!wizardData.budgetAmount || wizardData.budgetAmount < 50000)) {
      setValidationError('لطفاً مبلغ بودجه معتبر به تومان وارد کنید.');
      return;
    }
    setWizardStep(Math.min(totalSteps, wizardStep + 1));
  };

  const handleBack = () => {
    setValidationError('');
    setWizardStep(Math.max(1, wizardStep - 1));
  };

  const recommendations = useMemo(() => recommend(products, wizardData), [products, wizardData]);

  const handleSaveWizardResult = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const topRec = recommendations[0];
    onSaveSubmission({
      ...requestMetadata('WIZ'),
      type: 'نتیجه دستیار هوشمند هدیه',
      customerName: customerContact.name || 'کاربر دمو دستیار هوشمند',
      phone: customerContact.phone || 'ثبت نشده',
      productName: topRec ? topRec.name : 'پیشنهاد ترکیبی',
      colorName: `${wizardData.primaryColor} / ${wizardData.secondaryColor}`,
      quantity: wizardData.quantity,
      estimatedTotal: topRec ? topRec.totalPrice : 0,
      notes: `حوزه: ${wizardData.industry} | مناسبت: ${wizardData.occasion} | مخاطب: ${wizardData.audience} | سبک: ${wizardData.style} | تحویل: ${wizardData.deliveryDate} | توضیحات: ${wizardData.notes || '-'}`
    });
    setSavedNotice(true);
  };

  const activeMedia = stepContextMedia[wizardStep] || stepContextMedia[1];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Header & Simulation Disclosure */}
      <div className="text-center max-w-2xl mx-auto mb-8 space-y-3">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#394635]/10 text-[#394635] text-xs font-bold">
          <Sparkles className="w-3.5 h-3.5 text-[#B49A72]" />
          <span>شبیه‌ساز تعاملی دستیار هوشمند انتخاب هدیه (نسخه دمو — بدون اتصال به AI خارجی)</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#171717]">
          مشاور هوشمند هدایای سازمانی هدیه‌نو
        </h1>
        <p className="text-sm text-[#5C5953]">
          در ۹ گام کوتاه، مشخصات کمپین هدیه خود را وارد کنید تا موتور تطبیق محلی بهترین گزینه‌ها را پیشنهاد دهد.
        </p>
      </div>

      {/* Progress Indicator */}
      <div className="mb-8 bg-[#F8F7F4] p-5 rounded-2xl border border-[#E8E1D7]">
        <div className="flex items-center justify-between text-xs font-bold mb-2.5">
          <span className="text-[#394635]">گام {wizardStep} از {totalSteps}</span>
          <span className="text-[#5C5953]">{Math.round((wizardStep / totalSteps) * 100)}٪ تکمیل شده</span>
        </div>
        <div className="w-full h-2 bg-[#E8E1D7] rounded-full overflow-hidden">
          <div
            className="h-full bg-[#394635] transition-all duration-500 rounded-full"
            style={{ width: `${(wizardStep / totalSteps) * 100}%` }}
          />
        </div>
        <div className="hidden md:flex items-center justify-between mt-3 text-[11px] text-[#6E6A63]">
          {['صنعت', 'مناسبت', 'مخاطب', 'تعداد', 'بودجه', 'سبک', 'رنگ برند', 'زمان‌بندی', 'نتایج'].map((lbl, idx) => (
            <button
              key={lbl}
              onClick={() => setWizardStep(idx + 1)}
              className={`px-2 py-1 rounded transition-colors ${
                wizardStep === idx + 1
                  ? 'font-bold text-[#171717] bg-[#E8E1D7]'
                  : wizardStep > idx + 1
                  ? 'text-[#394635] font-medium'
                  : ''
              }`}
            >
              {idx + 1}. {lbl}
            </button>
          ))}
        </div>
      </div>

      {/* Wizard Main Grid: Steps 1-8 include Contextual Photographic Side Panel; Step 9 shows Recommendations */}
      {wizardStep < 9 ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Step Controls Card (8 cols) */}
          <div className="lg:col-span-8 bg-[#F8F7F4] rounded-3xl border border-[#E8E1D7] p-6 sm:p-9 min-h-[430px] flex flex-col justify-between">
            <div>
              {/* STEP 1: Business Industry */}
              {wizardStep === 1 && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-2xl font-extrabold text-[#171717]">حوزه فعالیت کسب‌وکار شما چیست؟</h2>
                    <p className="text-sm text-[#5C5953] mt-1">شناخت صنعت شما به انتخاب هدایایی با لحن و کاربری متناسب کمک می‌کند.</p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {industries.map((ind) => (
                      <button
                        key={ind}
                        onClick={() => setWizardData({ ...wizardData, industry: ind })}
                        className={`p-4 rounded-xl border text-right transition-all flex items-center justify-between ${
                          wizardData.industry === ind
                            ? 'border-[#394635] bg-[#394635]/10 text-[#171717] font-bold'
                            : 'border-[#E8E1D7] bg-[#F8F7F4] hover:border-[#B49A72] text-[#171717]'
                        }`}
                      >
                        <span className="text-sm">{ind}</span>
                        {wizardData.industry === ind && <Check className="w-4 h-4 text-[#394635]" />}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* STEP 2: Gift Occasion */}
              {wizardStep === 2 && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-2xl font-extrabold text-[#171717]">هدیه برای چه مناسبتی در نظر گرفته شده است؟</h2>
                    <p className="text-sm text-[#5C5953] mt-1">مناسبت هدیه تعیین‌کننده نوع بسته‌بندی و فضای محصول است.</p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {occasions.map((occ) => (
                      <button
                        key={occ.id}
                        onClick={() => setWizardData({ ...wizardData, occasion: occ.id })}
                        className={`rounded-2xl border text-right overflow-hidden transition-all flex items-center gap-3.5 p-2.5 ${
                          wizardData.occasion === occ.id
                            ? 'border-[#394635] bg-[#394635]/10'
                            : 'border-[#E8E1D7] hover:border-[#B49A72]'
                        }`}
                      >
                        <img
                          src={occ.photoSrc}
                          alt={occ.id}
                          loading="lazy"
                          className="w-16 h-16 rounded-xl object-cover shrink-0"
                        />
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-bold text-[#171717]">{occ.id}</span>
                            {wizardData.occasion === occ.id && <CheckCircle2 className="w-4 h-4 text-[#394635]" />}
                          </div>
                          <p className="text-xs text-[#5C5953] mt-0.5 line-clamp-2">{occ.desc}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* STEP 3: Target Audience */}
              {wizardStep === 3 && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-2xl font-extrabold text-[#171717]">مخاطبان و دریافت‌کنندگان هدیه چه کسانی هستند؟</h2>
                    <p className="text-sm text-[#5C5953] mt-1">سطح پرستیژ و کاربری هدیه بر اساس جایگاه مخاطب تنظیم می‌شود.</p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {audiences.map((aud) => (
                      <button
                        key={aud.id}
                        onClick={() => setWizardData({ ...wizardData, audience: aud.id })}
                        className={`rounded-2xl border text-right overflow-hidden transition-all flex items-center gap-3.5 p-2.5 ${
                          wizardData.audience === aud.id
                            ? 'border-[#394635] bg-[#394635]/10'
                            : 'border-[#E8E1D7] hover:border-[#B49A72]'
                        }`}
                      >
                        <img
                          src={aud.photoSrc}
                          alt={aud.id}
                          loading="lazy"
                          className="w-16 h-16 rounded-xl object-cover shrink-0"
                        />
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-bold text-[#171717]">{aud.id}</span>
                            {wizardData.audience === aud.id && <CheckCircle2 className="w-4 h-4 text-[#394635]" />}
                          </div>
                          <p className="text-xs text-[#5C5953] mt-0.5">{aud.desc}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* STEP 4: Number of Recipients */}
              {wizardStep === 4 && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-2xl font-extrabold text-[#171717]">تعداد تقریبی گیرندگان هدیه چند نفر است؟</h2>
                    <p className="text-sm text-[#5C5953] mt-1">تیراژ سفارش در محاسبه برآورد کل و انتخاب روش چاپ تاثیرگذار است.</p>
                  </div>

                  <div className="space-y-4">
                    <label className="block text-sm font-bold text-[#171717]">تعداد (عدد / پک):</label>
                    <input
                      type="number"
                      min={1}
                      max={50000}
                      value={wizardData.quantity}
                      onChange={(e) => setWizardData({ ...wizardData, quantity: parseInt(e.target.value, 10) || 0 })}
                      className="w-full px-5 py-4 rounded-xl border border-[#D6CFC4] bg-[#F8F7F4] text-2xl font-extrabold text-[#171717] focus:outline-none focus:border-[#394635]"
                    />

                    <div className="flex flex-wrap gap-2.5 pt-2">
                      {[20, 50, 100, 250, 500, 1000].map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => setWizardData({ ...wizardData, quantity: preset })}
                          className={`px-4 py-2 rounded-xl text-xs font-bold border transition-colors ${
                            wizardData.quantity === preset
                              ? 'bg-[#171717] text-[#F8F7F4] border-[#171717]'
                              : 'bg-[#E8E1D7]/60 text-[#171717] border-[#E8E1D7] hover:border-[#394635]'
                          }`}
                        >
                          {formatToman(preset)} عدد
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 5: Budget in Tomans */}
              {wizardStep === 5 && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-2xl font-extrabold text-[#171717]">بودجه مدنظر شما چقدر است؟</h2>
                    <p className="text-sm text-[#5C5953] mt-1">بودجه را به ازای هر نفر یا به صورت کل پروژه وارد کنید (قیمت‌های نمایشی دمو به تومان).</p>
                  </div>

                  <div className="inline-flex p-1.5 rounded-xl bg-[#E8E1D7]">
                    <button
                      type="button"
                      onClick={() => setWizardData({ ...wizardData, budgetMode: 'per_unit', budgetAmount: 1000000 })}
                      className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                        wizardData.budgetMode === 'per_unit'
                          ? 'bg-[#171717] text-[#F8F7F4]'
                          : 'text-[#3A3936]'
                      }`}
                    >
                      بودجه به ازای هر نفر
                    </button>
                    <button
                      type="button"
                      onClick={() => setWizardData({ ...wizardData, budgetMode: 'total', budgetAmount: 50000000 })}
                      className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                        wizardData.budgetMode === 'total'
                          ? 'bg-[#171717] text-[#F8F7F4]'
                          : 'text-[#3A3936]'
                      }`}
                    >
                      بودجه کل پروژه
                    </button>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <label className="text-sm font-bold text-[#171717]">
                        {wizardData.budgetMode === 'per_unit' ? 'مبلغ به ازای هر هدیه (تومان):' : 'مبلغ کل بودجه (تومان):'}
                      </label>
                      <span className="text-xs font-bold text-[#394635]">
                        {formatToman(wizardData.budgetAmount)} تومان
                      </span>
                    </div>
                    <input
                      type="number"
                      step={50000}
                      min={50000}
                      value={wizardData.budgetAmount}
                      onChange={(e) => setWizardData({ ...wizardData, budgetAmount: parseInt(e.target.value, 10) || 0 })}
                      className="w-full px-5 py-4 rounded-xl border border-[#D6CFC4] bg-[#F8F7F4] text-xl font-extrabold text-[#171717] focus:outline-none focus:border-[#394635]"
                    />

                    <div className="flex flex-wrap gap-2 pt-2">
                      {(wizardData.budgetMode === 'per_unit'
                        ? [350000, 650000, 1000000, 1800000, 3000000]
                        : [15000000, 35000000, 75000000, 150000000, 300000000]
                      ).map((amt) => (
                        <button
                          key={amt}
                          type="button"
                          onClick={() => setWizardData({ ...wizardData, budgetAmount: amt })}
                          className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                            wizardData.budgetAmount === amt
                              ? 'bg-[#394635] text-[#F8F7F4] border-[#394635]'
                              : 'bg-[#E8E1D7]/60 text-[#171717] border-[#E8E1D7]'
                          }`}
                        >
                          {formatToman(amt)} تومان
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 6: Preferred Gift Style */}
              {wizardStep === 6 && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-2xl font-extrabold text-[#171717]">چه سبک و رویکردی با شخصیت برند شما هم‌خوان‌تر است؟</h2>
                    <p className="text-sm text-[#5C5953] mt-1">انتخاب سبک، اولویت‌بندی محصولات را در موتور پیشنهادگر هدایت می‌کند.</p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {styles.map((st) => (
                      <button
                        key={st.id}
                        onClick={() => setWizardData({ ...wizardData, style: st.id })}
                        className={`rounded-2xl border text-right overflow-hidden transition-all flex items-center gap-3.5 p-2.5 ${
                          wizardData.style === st.id
                            ? 'border-[#394635] bg-[#394635]/10'
                            : 'border-[#E8E1D7] hover:border-[#B49A72]'
                        }`}
                      >
                        <img
                          src={st.photoSrc}
                          alt={st.id}
                          loading="lazy"
                          className="w-16 h-16 rounded-xl object-cover shrink-0"
                        />
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-bold text-[#171717]">{st.id}</span>
                            {wizardData.style === st.id && <CheckCircle2 className="w-4 h-4 text-[#394635]" />}
                          </div>
                          <p className="text-xs text-[#5C5953] mt-0.5 line-clamp-2">{st.desc}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* STEP 7: Brand Colors */}
              {wizardStep === 7 && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-2xl font-extrabold text-[#171717]">رنگ‌های سازمانی برند خود را انتخاب کنید</h2>
                    <p className="text-sm text-[#5C5953] mt-1">این رنگ‌ها مستقیماً به استودیو چاپ لوگو منتقل می‌شوند تا محصولات را با هویت برند خود ببینید.</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div className="p-5 rounded-2xl border border-[#E8E1D7] bg-[#E8E1D7]/45 space-y-3">
                      <label className="text-sm font-bold text-[#171717] block">رنگ اصلی برند (Primary)</label>
                      <div className="flex items-center gap-4">
                        <input
                          type="color"
                          value={wizardData.primaryColor}
                          onChange={(e) => setWizardData({ ...wizardData, primaryColor: e.target.value })}
                          className="w-14 h-14 rounded-xl cursor-pointer border-0 bg-transparent"
                        />
                        <div>
                          <span className="text-sm font-mono font-bold text-[#171717] uppercase block">{wizardData.primaryColor}</span>
                          <span className="text-xs text-[#5C5953]">انتخاب رنگ اصلی</span>
                        </div>
                      </div>
                    </div>

                    <div className="p-5 rounded-2xl border border-[#E8E1D7] bg-[#E8E1D7]/45 space-y-3">
                      <label className="text-sm font-bold text-[#171717] block">رنگ مکمل / شامپاینی (Accent)</label>
                      <div className="flex items-center gap-4">
                        <input
                          type="color"
                          value={wizardData.secondaryColor}
                          onChange={(e) => setWizardData({ ...wizardData, secondaryColor: e.target.value })}
                          className="w-14 h-14 rounded-xl cursor-pointer border-0 bg-transparent"
                        />
                        <div>
                          <span className="text-sm font-mono font-bold text-[#171717] uppercase block">{wizardData.secondaryColor}</span>
                          <span className="text-xs text-[#5C5953]">انتخاب رنگ مکمل</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div>
                    <span className="text-xs font-bold text-[#5C5953] block mb-2.5">پالت‌های پیشنهادی سریع:</span>
                    <div className="flex flex-wrap gap-2.5">
                      {[
                        { name: 'زیتونی عمیق و شامپاینی', p: '#394635', s: '#B49A72' },
                        { name: 'ذغالی و شامپاینی', p: '#171717', s: '#B49A72' },
                        { name: 'سرمه‌ای و عاجی', p: '#1E3048', s: '#E8E1D7' },
                        { name: 'گردویی و عاجی', p: '#5C3D28', s: '#E8E1D7' }
                      ].map((pal) => (
                        <button
                          key={pal.name}
                          type="button"
                          onClick={() => setWizardData({ ...wizardData, primaryColor: pal.p, secondaryColor: pal.s })}
                          className="flex items-center gap-2 px-3.5 py-2 rounded-xl border border-[#E8E1D7] hover:border-[#171717] bg-[#F8F7F4] text-xs font-medium"
                        >
                          <span className="w-4 h-4 rounded-full" style={{ backgroundColor: pal.p }} />
                          <span className="w-4 h-4 rounded-full -mr-2 border border-white" style={{ backgroundColor: pal.s }} />
                          <span>{pal.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 8: Delivery Date & Additional Notes */}
              {wizardStep === 8 && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-2xl font-extrabold text-[#171717]">زمان تحویل و توضیحات تکمیلی</h2>
                    <p className="text-sm text-[#5C5953] mt-1">تاریخ مورد نظر یا نیازهای خاص بسته‌بندی و ارسال را ثبت کنید.</p>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-bold text-[#171717] mb-2">بازه یا تاریخ تحویل مورد انتظار:</label>
                      <input
                        type="text"
                        placeholder="مثلاً: نیمه دوم اسفند یا ۲۰ روز کاری آینده"
                        value={wizardData.deliveryDate}
                        onChange={(e) => setWizardData({ ...wizardData, deliveryDate: e.target.value })}
                        className="w-full px-4 py-3.5 rounded-xl border border-[#D6CFC4] bg-[#F8F7F4] text-sm focus:outline-none focus:border-[#394635]"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-bold text-[#171717] mb-2">نیازها و ملاحظات اختصاصی (اختیاری):</label>
                      <textarea
                        rows={4}
                        placeholder="توضیحات تکمیلی درباره چاپ، بسته‌بندی یا ارسال..."
                        value={wizardData.notes}
                        onChange={(e) => setWizardData({ ...wizardData, notes: e.target.value })}
                        className="w-full px-4 py-3.5 rounded-xl border border-[#D6CFC4] bg-[#F8F7F4] text-sm focus:outline-none focus:border-[#394635]"
                      />
                    </div>
                  </div>
                </div>
              )}

              {validationError && (
                <div className="mt-6 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center gap-2">
                  <Info className="w-4 h-4 shrink-0" />
                  <span>{validationError}</span>
                </div>
              )}
            </div>

            {/* Step Navigation Buttons */}
            <div className="mt-8 pt-6 border-t border-[#E8E1D7] flex items-center justify-between">
              {wizardStep > 1 ? (
                <button
                  type="button"
                  onClick={handleBack}
                  className="px-6 py-3 rounded-xl border border-[#D6CFC4] text-[#171717] hover:bg-[#E8E1D7]/60 text-sm font-bold flex items-center gap-2 transition-colors"
                >
                  <ArrowRight className="w-4 h-4" />
                  <span>مرحله قبل</span>
                </button>
              ) : (
                <div />
              )}

              <button
                type="button"
                onClick={handleNext}
                className="px-8 py-3.5 rounded-xl bg-[#171717] hover:bg-[#394635] text-[#F8F7F4] text-sm font-bold flex items-center gap-2 transition-colors"
              >
                <span>{wizardStep === 8 ? 'مشاهده پیشنهادهای هوشمند' : 'مرحله بعد'}</span>
                <ArrowLeft className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Contextual Photographic Side Panel (4 cols) */}
          <aside className="lg:col-span-4 bg-[#E8E1D7]/55 rounded-3xl border border-[#E8E1D7] overflow-hidden">
            <img
              src={activeMedia.src}
              alt={activeMedia.caption}
              loading="lazy"
              className="w-full h-64 object-cover"
            />
            <div className="p-6 space-y-3">
              <span className="text-[11px] font-bold text-[#394635] block">راهنمای مرحله {wizardStep}</span>
              <h3 className="text-base font-extrabold text-[#171717]">{activeMedia.caption}</h3>
              <p className="text-xs text-[#5C5953] leading-relaxed">
                انتخاب‌های شما در تمام مراحل حفظ می‌شود و در مرحله نهم با کاتالوگ ۲۴ محصول هدیه‌نو تطبیق داده خواهد شد.
              </p>
              <div className="pt-2 border-t border-[#D6CFC4] text-xs space-y-1.5 text-[#3A3936]">
                <div className="flex justify-between"><span>مناسبت:</span><strong>{wizardData.occasion}</strong></div>
                <div className="flex justify-between"><span>مخاطب:</span><strong>{wizardData.audience}</strong></div>
                <div className="flex justify-between"><span>تیراژ:</span><strong>{formatToman(wizardData.quantity)} عدد</strong></div>
                <div className="flex justify-between"><span>سبک:</span><strong>{wizardData.style}</strong></div>
              </div>
            </div>
          </aside>
        </div>
      ) : (
        /* STEP 9: Personalized Recommendations Output */
        <div className="bg-[#F8F7F4] rounded-3xl border border-[#E8E1D7] p-6 sm:p-10 space-y-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#E8E1D7]">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#394635] bg-[#394635]/10 px-3 py-1 rounded-full mb-2">
                <Sparkles className="w-3.5 h-3.5 text-[#B49A72]" />
                <span>شبیه‌سازی پیشنهادی بر اساس معیارهای واردشده (نسخه دمو — قیمت‌ها و امتیازها نمایشی هستند)</span>
              </span>
              <h2 className="text-2xl font-extrabold text-[#171717]">
                پیشنهادهای تطبیق‌یافته برای «{wizardData.industry}»
              </h2>
              <p className="text-xs text-[#5C5953] mt-1">
                مناسبت: {wizardData.occasion} • مخاطب: {wizardData.audience} • تیراژ: {formatToman(wizardData.quantity)} عدد • سبک: {wizardData.style}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-[#5C5953]">رنگ‌های برند شما:</span>
              <span className="w-6 h-6 rounded-full border border-black/15" style={{ backgroundColor: wizardData.primaryColor }} title="رنگ اصلی" />
              <span className="w-6 h-6 rounded-full border border-black/15" style={{ backgroundColor: wizardData.secondaryColor }} title="رنگ مکمل" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {recommendations.map((rec, index) => (
              <div
                key={rec.id}
                className={`rounded-2xl border overflow-hidden flex flex-col justify-between transition-all ${
                  index === 0
                    ? 'border-[#394635] bg-[#E8E1D7]/35'
                    : 'border-[#E8E1D7] bg-[#F8F7F4]'
                }`}
              >
                <div>
                  <img
                    src={getProductPhoto(rec)}
                    alt={getProductAlt(rec)}
                    loading="lazy"
                    className="w-full h-52 object-cover"
                  />
                  <div className="p-5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold text-[#394635]">{rec.category}</span>
                      <span className="text-xs font-extrabold bg-[#171717] text-[#B49A72] px-2.5 py-1 rounded-full">
                        {rec.matchScore}٪ تطبیق (شبیه‌سازی)
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-[#171717] mt-1.5">{rec.name}</h3>
                    <p className="text-xs text-[#3A3936] mt-2 leading-relaxed">
                      <strong>علت پیشنهاد: </strong>
                      {rec.rationale}
                    </p>
                    <p className="text-[11px] text-[#394635] font-semibold mt-1.5">
                      وضعیت بودجه: {rec.budgetFit}
                    </p>

                    <div className="mt-4 pt-4 border-t border-[#E8E1D7] grid grid-cols-2 gap-3 text-xs">
                      <div className="bg-[#E8E1D7]/55 p-3 rounded-xl">
                        <span className="text-[#5C5953] block">برآورد واحد (نمایشی دمو):</span>
                        <span className="text-sm font-extrabold text-[#171717] mt-0.5 block">
                          {formatToman(rec.unitPrice)} تومان
                        </span>
                      </div>
                      <div className="bg-[#E8E1D7]/55 p-3 rounded-xl">
                        <span className="text-[#5C5953] block">برآورد کل ({formatToman(wizardData.quantity)} عدد):</span>
                        <span className="text-sm font-extrabold text-[#394635] mt-0.5 block">
                          {formatToman(rec.totalPrice)} تومان
                        </span>
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] text-[#5C5953]">شخصی‌سازی:</span>
                      {rec.methods.map((m) => (
                        <span key={m} className="text-[11px] bg-[#E8E1D7] text-[#171717] px-2 py-0.5 rounded-md font-medium">
                          {m}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="p-5 pt-0">
                  <button
                    onClick={() => openInStudio(rec, [wizardData.primaryColor, wizardData.secondaryColor])}
                    className="w-full py-3.5 px-4 rounded-xl bg-[#171717] hover:bg-[#394635] text-[#F8F7F4] text-sm font-bold transition-colors flex items-center justify-center gap-2"
                  >
                    <Palette className="w-4 h-4 text-[#B49A72]" />
                    <span>شخصی‌سازی با لوگوی من</span>
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Save Wizard Submission Locally for Demo */}
          <div className="bg-[#E8E1D7]/60 rounded-2xl p-6 border border-[#E8E1D7] flex flex-col md:flex-row items-center justify-between gap-4">
            <div>
              <h4 className="text-base font-bold text-[#171717]">ذخیره این پروپوزال در کارتابل دمو</h4>
              <p className="text-xs text-[#5C5953] mt-1">این اطلاعات به صورت محلی در پنل مدیریت دمو ذخیره می‌شود.</p>
            </div>
            {savedNotice ? (
              <div className="flex items-center gap-2 text-sm font-bold text-[#394635]">
                <CheckCircle2 className="w-5 h-5" />
                <span>پروپوزال در پنل مدیریت دمو ذخیره شد</span>
              </div>
            ) : (
              <form onSubmit={handleSaveWizardResult} className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 w-full md:w-auto">
                <input
                  type="text"
                  required
                  placeholder="نام شما / سازمان"
                  value={customerContact.name}
                  onChange={(e) => setCustomerContact({ ...customerContact, name: e.target.value })}
                  className="px-3.5 py-2.5 rounded-xl bg-[#F8F7F4] border border-[#D6CFC4] text-xs w-full sm:w-44"
                />
                <input
                  type="tel"
                  required
                  placeholder="شماره تماس"
                  value={customerContact.phone}
                  onChange={(e) => setCustomerContact({ ...customerContact, phone: e.target.value })}
                  className="px-3.5 py-2.5 rounded-xl bg-[#F8F7F4] border border-[#D6CFC4] text-xs w-full sm:w-40"
                />
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-xl bg-[#394635] text-[#F8F7F4] text-xs font-bold hover:bg-[#171717] whitespace-nowrap"
                >
                  ثبت پروپوزال دمو
                </button>
              </form>
            )}
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-[#E8E1D7]">
            <button
              type="button"
              onClick={handleBack}
              className="px-5 py-2.5 rounded-xl border border-[#D6CFC4] text-xs font-bold text-[#171717] flex items-center gap-2"
            >
              <ArrowRight className="w-4 h-4" />
              <span>بازگشت به مرحله قبل</span>
            </button>
            <button
              type="button"
              onClick={() => setWizardStep(1)}
              className="px-5 py-2.5 rounded-xl border border-[#D6CFC4] text-xs font-bold text-[#5C5953] hover:text-[#171717] flex items-center gap-2"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>شروع مجدد دستیار</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

