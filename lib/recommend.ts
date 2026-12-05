import type { Product,WizardData } from './types';

function distance(a: string, b: string) {
  return Math.hypot(...[1, 3, 5].map(index =>
    parseInt(a.slice(index, index + 2), 16) - parseInt(b.slice(index, index + 2), 16)));
}

export function recommend(products: Product[], data: WizardData) {
  const quantity = Math.max(1, Math.floor(data.quantity));
  const unitBudget = data.budgetMode === 'per_unit' ? data.budgetAmount : Math.floor(data.budgetAmount / quantity);

  return products.map(product => {
    const reasons: string[] = [];
    let score = 25;
    if (product.style === data.style) {
      score += 22;
      reasons.push(`هم‌خوان با سبک «${data.style}»`);
    }
    if (product.occasions.includes(data.occasion)) {
      score += 18;
      reasons.push(`مناسب «${data.occasion}»`);
    }
    if (product.audiences.includes(data.audience)) {
      score += 16;
      reasons.push(`مناسب «${data.audience}»`);
    }
    if (product.colors.some(color => [data.primaryColor, data.secondaryColor].some(brand => distance(color.hex, brand) < 72))) {
      score += 6;
      reasons.push('نزدیک به یکی از رنگ‌های سازمانی');
    }
    if (quantity >= 100 && ['اقتصادی', 'کاربردی'].includes(product.style)) {
      score += 5;
      reasons.push('مناسب توزیع در تیراژ بالا');
    }
    const withinBudget = product.price <= unitBudget;
    if (withinBudget) score += 8;
    return {
      ...product,
      withinBudget,
      matchScore: Math.min(99, score),
      rationale: reasons.join(' · ') || product.description,
      budgetFit: withinBudget ? 'در سقف بودجه' : 'خارج از سقف بودجه',
      unitPrice: product.price,
      totalPrice: product.price * quantity,
    };
  }).sort((a, b) => {
    if (a.withinBudget !== b.withinBudget) return Number(b.withinBudget) - Number(a.withinBudget);
    if (!a.withinBudget) return a.price - b.price || b.matchScore - a.matchScore;
    return b.matchScore - a.matchScore || a.price - b.price;
  }).slice(0, 4);
}
