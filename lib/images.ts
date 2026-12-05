import { asset } from './assets';
import type { Product } from './types';
export const formatToman = (num: unknown) => {
  return new Intl.NumberFormat('fa-IR').format(Math.round(Number(num) || 0));
};

export const HERO_PHOTO = asset('hero.webp');
export const NOTEBOOK_PEN_PHOTO = asset('category-01.webp');
export const MUG_THERMOS_PHOTO = asset('category-02.webp');
export const TOTE_BOX_PHOTO = asset('category-03.webp');

export const getProductPhoto = (productOrShape: Product | string | undefined) => {
  if (typeof productOrShape === 'object' && productOrShape?.photoSrc) {
    return productOrShape.photoSrc;
  }
  switch (productOrShape) {
    case 'notebook':
    case 'pen':
      return NOTEBOOK_PEN_PHOTO;
    case 'mug':
    case 'bottle':
      return MUG_THERMOS_PHOTO;
    case 'bag':
    case 'coaster':
      return TOTE_BOX_PHOTO;
    case 'tech':
    case 'box':
    default:
      return HERO_PHOTO;
  }
};

export const getProductAlt = (productOrShape: Product | string | undefined, fallbackTitle = 'محصول هدیه سازمانی هدیه‌نو') => {
  if (typeof productOrShape === 'object' && productOrShape?.name) {
    return `${productOrShape.name} — تصویر مفهومی هدیه‌نو`;
  }
  switch (productOrShape) {
    case 'notebook':
    case 'pen':
      return 'سررسید چرمی مشکی و روانویس فلزی';
    case 'mug':
    case 'bottle':
      return 'تراول ماگ و فلاسک استیل مات زیتونی';
    case 'bag':
    case 'coaster':
      return 'ساک دستی برزنتی و جعبه هدیه با درب چوب گردو';
    case 'tech':
      return 'پاوربانک و شارژر بی‌سیم رومیزی روی میز کار';
    default:
      return fallbackTitle;
  }
};

export function productMask(product: Product) {
  const match = product.id.match(/^prod-(0[1-9]|1[0-9]|2[0-4])$/);
  return match ? asset(`mask-${match[1]}.webp`) : undefined;
}

export function drawProductBaseOnCanvas(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  photo: HTMLImageElement | null,
  colorHex?: string,
  mask?: HTMLImageElement | null,
  layer?: HTMLCanvasElement | null,
) {
  ctx.fillStyle = '#F8F7F4';
  ctx.fillRect(0, 0, width, height);
  if (!photo?.naturalWidth) return;
  ctx.drawImage(photo, 0, 0, width, height);
  const tint = layer?.getContext('2d');
  if (!colorHex || !mask || !layer || !tint) return;

  if (layer.width !== width || layer.height !== height) {
    layer.width = width;
    layer.height = height;
  }
  tint.clearRect(0, 0, width, height);
  tint.save();
  tint.drawImage(photo, 0, 0, width, height);
  tint.globalCompositeOperation = 'color';
  tint.globalAlpha = 0.82;
  tint.fillStyle = colorHex;
  tint.fillRect(0, 0, width, height);
  tint.globalCompositeOperation = 'soft-light';
  tint.globalAlpha = 0.42;
  tint.fillRect(0, 0, width, height);
  tint.globalAlpha = 1;
  tint.globalCompositeOperation = 'destination-in';
  tint.drawImage(mask, 0, 0, width, height);
  tint.restore();
  ctx.drawImage(layer, 0, 0);
}
