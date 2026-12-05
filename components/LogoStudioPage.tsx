'use client';
import {
  Check,
  CheckCircle2,
  Download,
  Maximize2,Move,
  Palette,
  RotateCcw,
  RotateCw,Sun,
  Upload,
  X
} from 'lucide-react';
import React,{ useEffect,useMemo,useRef,useState } from 'react';

import { SAMPLE_LOGOS } from '../lib/data';
import { drawProductBaseOnCanvas,formatToman,getProductPhoto,productMask } from '../lib/images';
import { requestMetadata } from '../lib/requests';
import type { Product,Setter,Submission } from '../lib/types';
export default function LogoStudioPage({
  products,
  selectedProductId,
  setSelectedProductId,
  selectedColorHex,
  setSelectedColorHex,
  brandColors,
  onSaveOrder
}: { products: Product[]; selectedProductId: string; setSelectedProductId: Setter<string>; selectedColorHex: string; setSelectedColorHex: Setter<string>; brandColors: string[]; onSaveOrder: (value: Submission) => void }) {
  const activeProduct = useMemo(
    () => products.find((p) => p.id === selectedProductId) || products[0],
    [products, selectedProductId]
  );

  const chooseProduct = (id: string) => {
    const product = products.find(item => item.id === id);
    if (!product) return;
    setSelectedProductId(id);
    setSelectedColorHex(product.colors[0].hex);
  };

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const tintRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const stageContainerRef = useRef<HTMLDivElement>(null);
  const [photo, setPhoto] = useState<HTMLImageElement | null>(null);
  const [mask, setMask] = useState<HTMLImageElement | null>(null);
  const [logo, setLogo] = useState<HTMLImageElement | null>(null);
  const [mediaError, setMediaError] = useState('');
  const [uploadError, setUploadError] = useState('');
  const uploadVersion = useRef(0);

  const [logoSrc, setLogoSrc] = useState(() => {
    const encoded = encodeURIComponent(SAMPLE_LOGOS[0].svg);
    return `data:image/svg+xml;utf8,${encoded}`;
  });
  const [logoName, setLogoName] = useState(SAMPLE_LOGOS[0].name);
  const [logoPos, setLogoPos] = useState({ x: 0.5, y: 0.48 });
  const [logoScale, setLogoScale] = useState(0.22);
  const [logoRotation, setLogoRotation] = useState(0);
  const [logoOpacity, setLogoOpacity] = useState(0.92);
  const [printFinish, setPrintFinish] = useState('standard');
  const [showGuides, setShowGuides] = useState(true);
  const [showBeforeOriginal, setShowBeforeOriginal] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const [isDragging, setIsDragging] = useState(false);
  const dragOffsetRef = useRef({ dx: 0, dy: 0 });

  const [orderModalOpen, setOrderModalOpen] = useState(false);
  const [orderForm, setOrderForm] = useState({ name: '', phone: '', quantity: 50, notes: '' });

  const area = activeProduct.printArea;

  useEffect(() => {
    setLogoPos({ x: area.x + area.w / 2, y: area.y + area.h / 2 });
    setLogoScale(Math.min(0.22, area.w * 0.85));
    setPhoto(null);
    setMask(null);
    setMediaError('');
    const image = new Image();
    image.onload = () => setPhoto(image);
    image.onerror = () => setMediaError('بارگیری عکس محصول ممکن نشد.');
    image.src = getProductPhoto(activeProduct);
    const maskImage = new Image();
    const maskSrc = productMask(activeProduct);
    if (maskSrc) {
      maskImage.onload = () => setMask(maskImage);
      maskImage.src = maskSrc;
    }
    return () => {
      image.onload = image.onerror = null;
      maskImage.onload = null;
    };
  }, [activeProduct, area]);

  useEffect(() => {
    setLogo(null);
    const image = new Image();
    image.onload = () => setLogo(image);
    image.onerror = () => setUploadError('فایل لوگو قابل نمایش نیست.');
    image.src = logoSrc;
    return () => { image.onload = image.onerror = null; };
  }, [logoSrc]);

  useEffect(() => {
    const syncFullscreen = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', syncFullscreen);
    return () => document.removeEventListener('fullscreenchange', syncFullscreen);
  }, []);

  const renderCanvas = (canvas: HTMLCanvasElement, includeGuides: boolean, beforeOnly: boolean) => {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const { width: W, height: H } = canvas;
    tintRef.current ??= document.createElement('canvas');
    const photoReady = photo && photo.src === new URL(getProductPhoto(activeProduct), location.href).href;
    const maskSrc = productMask(activeProduct);
    const maskReady = mask && maskSrc && mask.src === new URL(maskSrc, location.href).href;
    drawProductBaseOnCanvas(ctx, W, H, photoReady ? photo : null, beforeOnly ? undefined : selectedColorHex, maskReady ? mask : null, tintRef.current);

    if (beforeOnly) return;

    const pa = activeProduct.printArea || { x: 0.32, y: 0.32, w: 0.36, h: 0.36 };
    const paX = pa.x * W;
    const paY = pa.y * H;
    const paW = pa.w * W;
    const paH = pa.h * H;

    if (includeGuides) {
      ctx.save();
      ctx.strokeStyle = 'rgba(180, 154, 114, 0.9)';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 5]);
      ctx.strokeRect(paX, paY, paW, paH);

      ctx.fillStyle = 'rgba(23, 23, 23, 0.78)';
      ctx.beginPath();
      ctx.roundRect(paX + paW / 2 - 48, paY - 24, 96, 19, 6);
      ctx.fill();
      ctx.fillStyle = '#F8F7F4';
      ctx.font = '600 10px Vazirmatn, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('محدوده مجاز چاپ', paX + paW / 2, paY - 11);
      ctx.restore();
    }

    const img = logo;
    if (img) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(paX, paY, paW, paH);
      ctx.clip();

      const cx = logoPos.x * W;
      const cy = logoPos.y * H;
      const aspect = img.width / Math.max(1, img.height);
      const drawW = W * logoScale;
      const drawH = drawW / aspect;

      ctx.translate(cx, cy);
      ctx.rotate((logoRotation * Math.PI) / 180);
      ctx.globalAlpha = logoOpacity;

      if (printFinish === 'gold') {
        ctx.filter = 'sepia(100%) saturate(320%) brightness(95%) hue-rotate(6deg)';
      } else if (printFinish === 'silver') {
        ctx.filter = 'grayscale(100%) brightness(140%) contrast(115%)';
      } else if (printFinish === 'engrave') {
        ctx.globalCompositeOperation = 'multiply';
        ctx.filter = 'grayscale(100%) contrast(145%) brightness(78%)';
      }

      ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
      ctx.restore();

      if (includeGuides) {
        const aspect2 = img.width / Math.max(1, img.height);
        const drawW2 = W * logoScale;
        const drawH2 = drawW2 / aspect2;
        ctx.save();
        ctx.translate(logoPos.x * W, logoPos.y * H);
        ctx.rotate((logoRotation * Math.PI) / 180);
        ctx.strokeStyle = isDragging ? '#394635' : 'rgba(23,23,23,0.4)';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(-drawW2 / 2 - 4, -drawH2 / 2 - 4, drawW2 + 8, drawH2 + 8);
        ctx.restore();
      }
    }
  };

  useEffect(() => {
    if (canvasRef.current) renderCanvas(canvasRef.current, showGuides, showBeforeOriginal);
  });

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.currentTarget.files?.[0];
    e.currentTarget.value = '';
    if (!file) return;
    const version = ++uploadVersion.current;
    setUploadError('');
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || file.size > 8 * 1024 * 1024) {
      setUploadError('فایل PNG، JPG یا WebP با حجم حداکثر ۸ مگابایت انتخاب کنید.');
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => {
      if (version === uploadVersion.current) setUploadError('خواندن فایل لوگو ممکن نشد.');
    };
    reader.onload = () => {
      const data = reader.result;
      if (typeof data !== 'string') return;
      const preview = new Image();
      preview.onerror = () => {
        if (version === uploadVersion.current) setUploadError('فایل لوگو قابل نمایش نیست.');
      };
      preview.onload = () => {
        if (version !== uploadVersion.current) return;
        setLogoSrc(data);
        setLogoName(file.name);
        setShowBeforeOriginal(false);
        handleResetLogoPosition();
      };
      preview.src = data;
    };
    reader.readAsDataURL(file);
  };

  const handleSelectSampleLogo = (sample: (typeof SAMPLE_LOGOS)[number]) => {
    uploadVersion.current += 1;
    setUploadError('');
    setLogoSrc(`data:image/svg+xml;utf8,${encodeURIComponent(sample.svg)}`);
    setLogoName(sample.name);
    setShowBeforeOriginal(false);
  };

  const handleResetLogoPosition = () => {
    const pa = activeProduct.printArea || { x: 0.34, y: 0.34, w: 0.32, h: 0.32 };
    setLogoPos({ x: pa.x + pa.w / 2, y: pa.y + pa.h / 2 });
    setLogoScale(Math.min(0.22, pa.w * 0.85));
    setLogoRotation(0);
    setLogoOpacity(0.92);
  };

  const handleToggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement && stageContainerRef.current?.requestFullscreen) {
        await stageContainerRef.current.requestFullscreen();
        setIsFullscreen(true);
      } else if (document.fullscreenElement && document.exitFullscreen) {
        await document.exitFullscreen();
        setIsFullscreen(false);
      } else {
        setIsFullscreen((prev) => !prev);
      }
    } catch {
      setIsFullscreen((prev) => !prev);
    }
  };

  const getNormalizedCoords = (clientX: number, clientY: number) => {
    const rect = canvasRef.current!.getBoundingClientRect();
    return {
      nx: (clientX - rect.left) / rect.width,
      ny: (clientY - rect.top) / rect.height
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (showBeforeOriginal) return;
    const clientX = e.clientX;
    const clientY = e.clientY;
    const { nx, ny } = getNormalizedCoords(clientX, clientY);

    const dist = Math.hypot(nx - logoPos.x, ny - logoPos.y);
    if (dist < Math.max(0.24, logoScale)) {
      e.currentTarget.setPointerCapture(e.pointerId);
      setIsDragging(true);
      dragOffsetRef.current = { dx: nx - logoPos.x, dy: ny - logoPos.y };
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDragging) return;
    if (e.cancelable) e.preventDefault();
    const clientX = e.clientX;
    const clientY = e.clientY;
    const { nx, ny } = getNormalizedCoords(clientX, clientY);

    const pa = activeProduct.printArea || { x: 0.3, y: 0.3, w: 0.4, h: 0.4 };
    const clampedX = Math.min(pa.x + pa.w, Math.max(pa.x, nx - dragOffsetRef.current.dx));
    const clampedY = Math.min(pa.y + pa.h, Math.max(pa.y, ny - dragOffsetRef.current.dy));

    setLogoPos({ x: clampedX, y: clampedY });
  };

  const handlePointerUp = () => {
    setIsDragging(false);
  };

  const handleDownloadPNG = () => {
    if (!photo || !logo) return;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 640;
    renderCanvas(canvas, false, false);
    const link = document.createElement('a');
    link.download = `HadiyehNo-${activeProduct.id}-Preview.png`;
    link.href = canvas.toDataURL('image/png');
    document.body.append(link);
    link.click();
    link.remove();
  };

  const handleConfirmOrder = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const colorObj = activeProduct.colors.find((c) => c.hex === selectedColorHex);
    onSaveOrder({
      ...requestMetadata('STD'),
      type: 'سفارش شخصی‌سازی استودیو لوگو',
      customerName: orderForm.name,
      phone: orderForm.phone,
      productName: activeProduct.name,
      colorName: colorObj ? colorObj.name : selectedColorHex,
      quantity: orderForm.quantity,
      estimatedTotal: activeProduct.price * orderForm.quantity,
      notes: `لوگو: ${logoName} | تکنیک: ${printFinish} | مقیاس: ${Math.round(logoScale * 100)}٪ | توضیحات: ${orderForm.notes || '-'}`
    });
    setOrderModalOpen(false);
    setOrderForm({ name: '', phone: '', quantity: 50, notes: '' });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Studio Top Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-bold text-[#394635] mb-1">
            <Palette className="w-4 h-4 text-[#B49A72]" />
            <span>استودیو زنده طراحی و شبیه‌سازی چاپ روی تصویر محصول (پردازش محلی در مرورگر)</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#171717]">
            شخصی‌سازی محصول با لوگوی سازمان شما
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={handleDownloadPNG}
            disabled={!photo || !logo}
            className="px-5 py-3 rounded-xl bg-[#F8F7F4] hover:bg-[#E8E1D7] text-[#171717] border border-[#D6CFC4] text-sm font-bold flex items-center gap-2 transition-colors"
          >
            <Download className="w-4 h-4 text-[#394635]" />
            <span>دانلود پیش‌نمایش PNG</span>
          </button>

          <button
            onClick={() => setOrderModalOpen(true)}
            className="px-5 py-3 rounded-xl bg-[#171717] hover:bg-[#394635] text-[#F8F7F4] text-sm font-bold flex items-center gap-2 transition-colors"
          >
            <CheckCircle2 className="w-4 h-4 text-[#B49A72]" />
            <span>ثبت پیش‌نمایش و استعلام قیمت</span>
          </button>
        </div>
      </div>

      {/* Quick Product Type Switcher Pills */}
      <div className="mb-6 flex items-center gap-2 overflow-x-auto pb-2">
        <span className="text-xs font-bold text-[#5C5953] shrink-0 ml-2">انتخاب سریع محصول:</span>
        {products.slice(0, 8).map((prod) => (
          <button
            key={prod.id}
            onClick={() => chooseProduct(prod.id)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap border transition-all ${
              prod.id === activeProduct.id
                ? 'bg-[#171717] text-[#F8F7F4] border-[#171717]'
                : 'bg-[#F8F7F4] text-[#3A3936] border-[#E8E1D7] hover:border-[#394635]'
            }`}
          >
            {prod.name}
          </button>
        ))}
      </div>

      {/* Split-Screen Studio Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* LEFT/MAIN: Interactive Live Canvas Preview Stage (7 cols) */}
        <div
          ref={stageContainerRef}
          className={`lg:col-span-7 bg-[#F8F7F4] rounded-3xl border border-[#E8E1D7] p-5 sm:p-7 space-y-4 ${
            isFullscreen ? 'fixed inset-0 z-50 rounded-none overflow-y-auto flex flex-col justify-center' : ''
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5C5953]">
            <span className="flex items-center gap-1.5 font-medium">
              <Move className="w-4 h-4 text-[#394635]" />
              <span>لوگو را مستقیماً روی محصول بکشید یا لمس کنید</span>
            </span>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setShowBeforeOriginal((prev) => !prev)}
                className={`px-3 py-1.5 rounded-lg border text-xs font-bold transition-colors ${
                  showBeforeOriginal
                    ? 'bg-[#394635] text-[#F8F7F4] border-[#394635]'
                    : 'bg-[#E8E1D7]/70 text-[#171717] border-[#D6CFC4]'
                }`}
              >
                {showBeforeOriginal ? 'نمایش با لوگو (بعد)' : 'مقایسه قبل از چاپ'}
              </button>

              <button
                type="button"
                onClick={handleToggleFullscreen}
                className="px-3 py-1.5 rounded-lg border border-[#D6CFC4] bg-[#E8E1D7]/50 hover:bg-[#E8E1D7] text-[#171717] text-xs font-bold flex items-center gap-1"
              >
                <Maximize2 className="w-3.5 h-3.5 text-[#394635]" />
                <span>{isFullscreen ? 'خروج از تمام‌صفحه' : 'تمام‌صفحه'}</span>
              </button>

              <label className="inline-flex items-center gap-1.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={showGuides}
                  onChange={(e) => setShowGuides(e.target.checked)}
                  className="accent-[#394635] rounded"
                />
                <span>خطوط چاپ</span>
              </label>
            </div>
          </div>

          {(mediaError || uploadError) && <p className="text-sm text-red-700" role="alert">{mediaError || uploadError}</p>}
          <div className="relative w-full aspect-square max-w-[600px] mx-auto rounded-2xl overflow-hidden border border-[#E8E1D7] bg-[#E8E1D7] touch-none select-none">
            <canvas
              tabIndex={0}
              onKeyDown={event => {
                const offsets: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
                const offset = offsets[event.key];
                if (!offset || showBeforeOriginal) return;
                event.preventDefault();
                setLogoPos(previous => ({
                  x: Math.min(area.x + area.w, Math.max(area.x, previous.x + offset[0] * 0.015)),
                  y: Math.min(area.y + area.h, Math.max(area.y, previous.y + offset[1] * 0.015)),
                }));
              }}
              ref={canvasRef}
              width={640}
              height={640}
              aria-label="پیش‌نمایش چاپ لوگو"
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              onLostPointerCapture={handlePointerUp}
              className={`w-full h-full block ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
            />

            <div className="absolute bottom-3 right-3 left-3 flex items-center justify-between bg-[#F8F7F4]/95 px-4 py-2.5 rounded-xl border border-[#E8E1D7] text-xs">
              <div>
                <span className="font-bold text-[#171717]">{activeProduct.name}</span>
                <span className="text-[#5C5953] mr-2">({formatToman(activeProduct.price)} تومان دمو)</span>
              </div>
              <button
                onClick={handleResetLogoPosition}
                className="text-[#394635] hover:text-[#171717] font-bold flex items-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>بازنشانی جایگاه</span>
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT: Precision Control Panel (5 cols) */}
        <div className="lg:col-span-5 bg-[#F8F7F4] rounded-3xl border border-[#E8E1D7] p-6 sm:p-7 space-y-6">
          <div className="space-y-2">
            <label className="text-xs font-bold text-[#171717] block">۱. انتخاب محصول از کاتالوگ ({products.length} مدل):</label>
            <select
              value={activeProduct.id}
              onChange={(e) => chooseProduct(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-[#D6CFC4] bg-[#E8E1D7]/45 text-sm font-semibold text-[#171717] focus:outline-none focus:border-[#394635]"
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} — {formatToman(p.price)} تومان
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2.5 pt-2 border-t border-[#E8E1D7]">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-[#171717]">۲. رنگ / تم رنگی محصول:</label>
              <span className="text-[11px] text-[#5C5953]">
                {activeProduct.colors.find((c) => c.hex === selectedColorHex)?.name || 'رنگ سفارشی برند'}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              {activeProduct.colors.map((c) => (
                <button
                  key={c.hex}
                  type="button"
                  onClick={() => setSelectedColorHex(c.hex)}
                  title={c.name}
                  aria-label={c.name}
                  aria-pressed={selectedColorHex === c.hex}
                  className={`w-9 h-9 rounded-full transition-transform flex items-center justify-center border-2 ${
                    selectedColorHex === c.hex ? 'border-[#B49A72] scale-110' : 'border-black/15'
                  }`}
                  style={{ backgroundColor: c.hex }}
                >
                  {selectedColorHex === c.hex && <Check className="w-4 h-4 text-white" />}
                </button>
              ))}

              {brandColors && brandColors.length > 0 && (
                <>
                  <span className="text-[10px] text-[#394635] font-bold mr-1">رنگ‌های برند شما:</span>
                  {brandColors.map((hex, i) => (
                    <button
                      key={`brand-${i}`}
                      type="button"
                      onClick={() => setSelectedColorHex(hex)}
                      className={`w-9 h-9 rounded-full border-2 ${
                        selectedColorHex === hex ? 'border-[#171717] scale-110' : 'border-dashed border-[#394635]'
                      }`}
                      style={{ backgroundColor: hex }}
                      title="رنگ انتخاب‌شده در دستیار هوشمند"
                    />
                  ))}
                </>
              )}
            </div>
          </div>

          <div className="space-y-3 pt-2 border-t border-[#E8E1D7]">
            <label className="text-xs font-bold text-[#171717] block">۳. بارگذاری لوگو (PNG, JPG, WebP):</label>
            <input
              ref={fileInputRef}
              type="file"
              aria-label="فایل لوگو"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleFileUpload}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-full py-3.5 px-4 rounded-xl border-2 border-dashed border-[#394635]/50 hover:border-[#394635] bg-[#394635]/5 text-[#171717] text-xs font-bold flex items-center justify-center gap-2 transition-colors"
            >
              <Upload className="w-4 h-4 text-[#394635]" />
              <span className="break-all">آپلود فایل لوگوی شما (فایل فعال: {logoName})</span>
            </button>

            <div>
              <span className="text-[11px] text-[#5C5953] block mb-2">یا آزمایش سریع با لوگوهای آماده دمو:</span>
              <div className="grid grid-cols-2 gap-2">
                {SAMPLE_LOGOS.map((sample) => (
                  <button
                    key={sample.id}
                    type="button"
                    onClick={() => handleSelectSampleLogo(sample)}
                    className={`px-3 py-2 rounded-xl border text-[11px] font-medium text-right truncate transition-colors ${
                      logoName === sample.name
                        ? 'border-[#171717] bg-[#171717] text-[#F8F7F4]'
                        : 'border-[#E8E1D7] hover:border-[#394635] text-[#171717]'
                    }`}
                  >
                    {sample.name}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-2.5 pt-2 border-t border-[#E8E1D7]">
            <label className="text-xs font-bold text-[#171717] block">۴. شبیه‌سازی تکنیک چاپ / حکاکی:</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { id: 'standard', label: 'چاپ رنگی UV' },
                { id: 'gold', label: 'طلاکوب' },
                { id: 'silver', label: 'نقره‌کوب' },
                { id: 'engrave', label: 'حکاکی لیزر' }
              ].map((fin) => (
                <button
                  key={fin.id}
                  type="button"
                  onClick={() => setPrintFinish(fin.id)}
                  className={`py-2 px-2.5 rounded-xl text-xs font-semibold border transition-all ${
                    printFinish === fin.id
                      ? 'bg-[#394635] text-[#F8F7F4] border-[#394635]'
                      : 'bg-[#E8E1D7]/50 text-[#171717] border-[#E8E1D7]'
                  }`}
                >
                  {fin.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4 pt-2 border-t border-[#E8E1D7]">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="font-bold text-[#171717] flex items-center gap-1">
                  <Maximize2 className="w-3.5 h-3.5 text-[#394635]" />
                  <span>اندازه لوگو (Scale)</span>
                </span>
                <span className="text-[#5C5953] font-mono">{Math.round(logoScale * 100)}٪</span>
              </div>
              <input
                type="range"
                aria-label="اندازه لوگو"
                min={0.02}
                max={Math.min(0.45, area.w)}
                step={0.01}
                value={logoScale}
                onChange={(e) => setLogoScale(parseFloat(e.target.value))}
                className="w-full accent-[#394635]"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="font-bold text-[#171717] flex items-center gap-1">
                  <RotateCw className="w-3.5 h-3.5 text-[#394635]" />
                  <span>زاویه چرخش (Rotation)</span>
                </span>
                <span className="text-[#5C5953] font-mono">{logoRotation}°</span>
              </div>
              <input
                type="range"
                aria-label="زاویه لوگو"
                min={-180}
                max={180}
                step={1}
                value={logoRotation}
                onChange={(e) => setLogoRotation(parseInt(e.target.value, 10))}
                className="w-full accent-[#394635]"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="font-bold text-[#171717] flex items-center gap-1">
                  <Sun className="w-3.5 h-3.5 text-[#394635]" />
                  <span>شفافیت / شدت چاپ (Opacity)</span>
                </span>
                <span className="text-[#5C5953] font-mono">{Math.round(logoOpacity * 100)}٪</span>
              </div>
              <input
                type="range"
                aria-label="شفافیت لوگو"
                min={0.2}
                max={1}
                step={0.05}
                value={logoOpacity}
                onChange={(e) => setLogoOpacity(parseFloat(e.target.value))}
                className="w-full accent-[#394635]"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Order & Quote Modal */}
      {orderModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#F8F7F4] rounded-3xl max-w-md w-full p-6 sm:p-8 space-y-5 shadow-2xl border border-[#E8E1D7]">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-extrabold text-[#171717]">ثبت پیش‌نمایش و استعلام قیمت</h3>
              <button onClick={() => setOrderModalOpen(false)} className="p-1.5 rounded-lg hover:bg-[#E8E1D7]">
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-[#5C5953] leading-relaxed">
              اطلاعات پیکربندی شما شامل محصول <strong>{activeProduct.name}</strong> و تنظیمات لوگو در پنل مدیریت دمو ثبت خواهد شد.
            </p>
            <form onSubmit={handleConfirmOrder} className="space-y-4">
              <div>
                <label className="block text-xs font-bold mb-1">نام و نام خانوادگی / سازمان *</label>
                <input
                  type="text"
                  required
                  value={orderForm.name}
                  onChange={(e) => setOrderForm({ ...orderForm, name: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#D6CFC4] bg-white text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold mb-1">شماره تماس *</label>
                  <input
                    type="tel"
                    required
                    value={orderForm.phone}
                    onChange={(e) => setOrderForm({ ...orderForm, phone: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-[#D6CFC4] bg-white text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">تیراژ مورد نظر</label>
                  <input
                    type="number"
                    min={1}
                    value={orderForm.quantity}
                    onChange={(e) => setOrderForm({ ...orderForm, quantity: parseInt(e.target.value, 10) || 1 })}
                    className="w-full px-4 py-2.5 rounded-xl border border-[#D6CFC4] bg-white text-sm"
                  />
                </div>
              </div>
              <div className="p-3 rounded-xl bg-[#E8E1D7]/60 border border-[#E8E1D7] flex justify-between text-xs">
                <span>برآورد کل (قیمت نمایشی دمو):</span>
                <span className="font-extrabold text-[#394635]">
                  {formatToman(activeProduct.price * orderForm.quantity)} تومان
                </span>
              </div>
              <button
                type="submit"
                className="w-full py-3.5 rounded-xl bg-[#171717] hover:bg-[#394635] text-[#F8F7F4] text-sm font-bold transition-colors"
              >
                ثبت نهایی در سیستم دمو
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

