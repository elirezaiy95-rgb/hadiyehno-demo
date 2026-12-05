'use client';
import {
  Eye,
  Palette,
  Search,
  X
} from 'lucide-react';
import { useMemo,useState } from 'react';

import { formatToman,getProductAlt,getProductPhoto } from '../lib/images';
import type { OpenStudio,Product } from '../lib/types';
import ProductThumbnail from './ProductThumbnail';
export default function CatalogPage({ products, openInStudio, initialCategory }: { products: Product[]; openInStudio: OpenStudio; initialCategory: string }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedStyle, setSelectedStyle] = useState('همه');
  const ceiling = Math.max(4000000, ...products.map(product => product.price));
  const [priceLimit, setMaxPrice] = useState<number | null>(null);
  const maxPrice = priceLimit ?? ceiling;
  const [selectedColors, setSelectedColors] = useState<Record<string, string>>({});
  const [detailProduct, setDetailProduct] = useState<Product | null>(null);

  const categories = ['همه', ...Array.from(new Set(products.map((p) => p.category)))];
  const styles = ['همه', 'لوکس', 'مینیمال', 'کاربردی', 'اقتصادی', 'خلاقانه', 'دوستدار محیط زیست'];

  const normalize = (text: string) => text.toLocaleLowerCase('fa').replace(/[يى]/g, 'ی').replace(/ك/g, 'ک').replace(/‌/g, ' ').replace(/\s+/g, ' ').trim();
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchesSearch =
        normalize(`${p.name} ${p.description} ${p.category}`).includes(normalize(searchQuery));
      const matchesCategory = selectedCategory === 'همه' || p.category === selectedCategory;
      const matchesStyle = selectedStyle === 'همه' || p.style === selectedStyle;
      const matchesPrice = p.price <= maxPrice;
      return matchesSearch && matchesCategory && matchesStyle && matchesPrice;
    });
  }, [products, searchQuery, selectedCategory, selectedStyle, maxPrice]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold text-[#394635] block mb-1.5">کاتالوگ جامع محصولات</span>
          <h1 className="text-3xl font-extrabold text-[#171717]">هدایای سازمانی قابل شخصی‌سازی</h1>
        </div>
        <span className="text-xs bg-[#E8E1D7]/60 px-3.5 py-2 rounded-full border border-[#E8E1D7] text-[#5C5953]">
          نمایش {filteredProducts.length} از {products.length} محصول • قیمت‌های نمایشی دمو (تومان)
        </span>
      </div>

      {/* Filters Toolbar */}
      <div className="bg-[#F8F7F4] rounded-3xl border border-[#E8E1D7] p-5 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-[#6E6A63] absolute right-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="جستجو در نام محصول، ویژگی یا کاربرد..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pr-11 pl-4 py-3 rounded-xl bg-[#E8E1D7]/40 border border-[#E8E1D7] text-sm focus:outline-none focus:border-[#394635]"
            />
          </div>

          <div className="md:col-span-3">
            <select
              aria-label="سبک طراحی"
              value={selectedStyle}
              onChange={(e) => setSelectedStyle(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-[#E8E1D7]/40 border border-[#E8E1D7] text-sm font-medium focus:outline-none focus:border-[#394635]"
            >
              {styles.map((st) => (
                <option key={st} value={st}>
                  {st === 'همه' ? 'سبک طراحی: همه سبک‌ها' : `سبک: ${st}`}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-4 bg-[#E8E1D7]/40 px-4 py-2.5 rounded-xl border border-[#E8E1D7]">
            <div className="flex justify-between text-xs mb-1">
              <span className="text-[#5C5953]">سقف قیمت واحد:</span>
              <span className="font-bold text-[#171717]">{formatToman(maxPrice)} تومان</span>
            </div>
            <input
              type="range"
              aria-label="سقف قیمت واحد"
              min={0}
              max={ceiling}
              step={50000}
              value={maxPrice}
              onChange={(e) => setMaxPrice(parseInt(e.target.value, 10))}
              className="w-full accent-[#394635]"
            />
          </div>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                selectedCategory === cat
                  ? 'bg-[#171717] text-[#F8F7F4]'
                  : 'bg-[#E8E1D7]/55 text-[#3A3936] hover:bg-[#E8E1D7]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Product Grid */}
      {filteredProducts.length === 0 ? (
        <div className="bg-[#F8F7F4] rounded-3xl border border-[#E8E1D7] p-16 text-center space-y-3">
          <p className="text-lg font-bold text-[#171717]">محصولی با این فیلترها یافت نشد</p>
          <button
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('همه');
              setSelectedStyle('همه');
              setMaxPrice(null);
            }}
            className="px-5 py-2.5 rounded-xl bg-[#394635] text-[#F8F7F4] text-xs font-bold"
          >
            پاک کردن فیلترها
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredProducts.map((product) => {
            const activeHex = selectedColors[product.id] || product.colors[0]?.hex || '#171717';
            return (
              <div
                key={product.id}
                className="group bg-[#F8F7F4] rounded-2xl border border-[#E8E1D7] overflow-hidden flex flex-col justify-between hover:border-[#394635] transition-all"
              >
                <div>
                  <div className="relative">
                    <ProductThumbnail product={product} colorHex={activeHex} className="h-52" />
                    <span className="absolute top-3 right-3 bg-[#F8F7F4]/95 text-[#171717] text-[11px] font-semibold px-3 py-1 rounded-full border border-[#E8E1D7]">
                      {product.style}
                    </span>
                    <button
                      onClick={() => setDetailProduct(product)}
                      title="مشاهده جزئیات فنی"
                      className="absolute top-3 left-3 w-8 h-8 rounded-full bg-[#F8F7F4]/95 hover:bg-[#171717] hover:text-[#F8F7F4] text-[#171717] flex items-center justify-center border border-[#E8E1D7] transition-colors"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="p-5">
                    <span className="text-[11px] font-semibold text-[#394635]">{product.category}</span>
                    <h3
                      onClick={() => setDetailProduct(product)}
                      className="text-base font-bold text-[#171717] mt-1 cursor-pointer hover:text-[#394635] transition-colors"
                    >
                      {product.name}
                    </h3>
                    <p className="text-xs text-[#5C5953] mt-2 line-clamp-2 leading-relaxed">{product.description}</p>

                    <div className="flex items-center justify-between mt-4">
                      <div className="flex items-center gap-1.5">
                        {product.colors.map((c) => (
                          <button
                            key={c.hex}
                            type="button"
                            title={c.name}
                            onClick={() => setSelectedColors({ ...selectedColors, [product.id]: c.hex })}
                            className={`w-5 h-5 rounded-full border transition-transform ${
                              activeHex === c.hex ? 'border-[#B49A72] scale-110 ring-2 ring-[#B49A72]/40' : 'border-black/20'
                            }`}
                            style={{ backgroundColor: c.hex }}
                          />
                        ))}
                      </div>
                      <span className="text-[11px] text-[#6E6A63]">{product.methods[0]}</span>
                    </div>
                  </div>
                </div>

                <div className="p-5 pt-0 space-y-3">
                  <div className="pt-3 border-t border-[#E8E1D7] flex items-baseline justify-between">
                    <span className="text-[11px] text-[#5C5953]">قیمت نمایشی دمو:</span>
                    <span className="text-sm font-extrabold text-[#171717]">
                      {formatToman(product.price)} <span className="text-[11px] font-normal">تومان</span>
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => setDetailProduct(product)}
                      className="py-2.5 px-3 rounded-xl border border-[#D6CFC4] hover:bg-[#E8E1D7]/60 text-[#171717] text-xs font-bold transition-colors"
                    >
                      مشخصات
                    </button>
                    <button
                      onClick={() => openInStudio(product, [activeHex])}
                      className="py-2.5 px-3 rounded-xl bg-[#171717] hover:bg-[#394635] text-[#F8F7F4] text-xs font-bold transition-colors flex items-center justify-center gap-1.5"
                    >
                      <Palette className="w-3.5 h-3.5 text-[#B49A72]" />
                      <span>چاپ لوگو</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Product Detail Modal */}
      {detailProduct && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#F8F7F4] rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl grid grid-cols-1 md:grid-cols-2 border border-[#E8E1D7]">
            <img
              src={getProductPhoto(detailProduct)}
              alt={getProductAlt(detailProduct)}
              className="w-full h-64 md:h-full object-cover"
            />
            <div className="p-6 sm:p-8 flex flex-col justify-between space-y-6">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#394635]">{detailProduct.category}</span>
                  <button onClick={() => setDetailProduct(null)} className="p-1.5 rounded-lg hover:bg-[#E8E1D7]">
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <h3 className="text-xl font-extrabold text-[#171717] mt-2">{detailProduct.name}</h3>
                <p className="text-sm text-[#3A3936] mt-3 leading-relaxed">{detailProduct.description}</p>

                <div className="mt-5 space-y-2.5 text-xs">
                  <div className="flex justify-between py-2 border-b border-[#E8E1D7]">
                    <span className="text-[#5C5953]">سبک طراحی:</span>
                    <span className="font-bold">{detailProduct.style}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-[#E8E1D7]">
                    <span className="text-[#5C5953]">روش‌های چاپ و حک:</span>
                    <span className="font-bold">{detailProduct.methods.join('، ')}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-[#E8E1D7]">
                    <span className="text-[#5C5953]">مخاطبان پیشنهادی:</span>
                    <span className="font-bold">{detailProduct.audiences.join('، ')}</span>
                  </div>
                  <div className="flex justify-between py-2">
                    <span className="text-[#5C5953]">قیمت واحد (نمایشی دمو):</span>
                    <span className="font-extrabold text-[#394635] text-sm">{formatToman(detailProduct.price)} تومان</span>
                  </div>
                </div>
              </div>

              <button
                onClick={() => {
                  const p = detailProduct;
                  setDetailProduct(null);
                  openInStudio(p, selectedColors[p.id] ? [selectedColors[p.id]] : []);
                }}
                className="w-full py-3.5 rounded-2xl bg-[#171717] hover:bg-[#394635] text-[#F8F7F4] text-sm font-bold flex items-center justify-center gap-2 transition-colors"
              >
                <Palette className="w-4 h-4 text-[#B49A72]" />
                <span>شخصی‌سازی با لوگوی من در استودیو</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

