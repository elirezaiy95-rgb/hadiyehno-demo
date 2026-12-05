'use client';
import {
  BookOpen,
  Compass,
  Edit3,
  FileText,
  LayoutDashboard,Package,
  Plus,
  RefreshCw,
  Trash2
} from 'lucide-react';
import React,{ useState } from 'react';

import { asset } from '../lib/assets';
import { INITIAL_PORTFOLIO } from '../lib/data';
import { formatToman,getProductPhoto } from '../lib/images';
import type { Blog,Portfolio,Product,Setter,Submission } from '../lib/types';
export default function AdminDashboardPage({
  products,
  setProducts,
  submissions,
  setSubmissions,
  portfolioItems,
  setPortfolioItems,
  blogPosts,
  setBlogPosts,
  onResetDemoData,
  showToast
}: { products: Product[]; setProducts: Setter<Product[]>; submissions: Submission[]; setSubmissions: Setter<Submission[]>; portfolioItems: Portfolio[]; setPortfolioItems: Setter<Portfolio[]>; blogPosts: Blog[]; setBlogPosts: Setter<Blog[]>; onResetDemoData: () => void; showToast: (message: string) => void }) {
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [editingArticle, setEditingArticle] = useState<Blog | null>(null);
  const [editingPortfolio, setEditingPortfolio] = useState<Portfolio | null>(null);
  const blankPortfolio = { title: '', quantity: '', description: '', category: 'ست‌های مدیریتی', photoSrc: asset('portfolio-01.webp') };
  const [project, setProject] = useState(blankPortfolio);
  const inputClass = 'w-full rounded-xl border border-[#D6CFC4] bg-white px-3 py-2 text-sm';

  const [adminTab, setAdminTab] = useState('overview');
  const [newProd, setNewProd] = useState({
    name: '',
    category: 'ست‌های مدیریتی',
    shape: 'box',
    price: 950000,
    style: 'لوکس',
    colorName: 'سبز زیتونی',
    colorHex: '#394635',
    printW: 0.36,
    printH: 0.36
  });

  const [newBlog, setNewBlog] = useState({ title: '', category: 'استراتژی برندینگ', excerpt: '', content: '' });

  const totalPipelineValue = submissions.reduce((acc, s) => acc + (Number(s.estimatedTotal) || 0), 0);

  const handleAddProduct = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!newProd.name.trim()) return;
    const item: Product = {
      id: editingProduct?.id ?? `prod-${Date.now()}`,
      name: newProd.name.trim(),
      category: newProd.category,
      shape: newProd.shape,
      photoSrc: editingProduct?.photoSrc ?? getProductPhoto(newProd.shape),
      price: Math.max(0, Math.round(newProd.price)),
      style: newProd.style,
      occasions: editingProduct?.occasions ?? ['نوروز', 'هدیه سازمانی'],
      audiences: editingProduct?.audiences ?? ['مدیران', 'مشتریان'],
      colors: [
        { name: newProd.colorName, hex: newProd.colorHex },
        ...(editingProduct?.colors.slice(1) ?? [{ name: 'مشکی کلاسیک', hex: '#171717' }]).filter(color => color.hex !== newProd.colorHex)
      ],
      methods: editingProduct?.methods ?? ['حکاکی لیزر', 'طلاکوب'],
      printArea: {
        x: editingProduct?.printArea.x ?? (1 - Number(newProd.printW)) / 2,
        y: editingProduct?.printArea.y ?? (1 - Number(newProd.printH)) / 2,
        w: Math.min(1 - (editingProduct?.printArea.x ?? 0), Number(newProd.printW)),
        h: Math.min(1 - (editingProduct?.printArea.y ?? 0), Number(newProd.printH))
      },
      description: editingProduct?.description ?? 'محصول افزوده‌شده از طریق پنل مدیریت دمو با قابلیت شخصی‌سازی زنده لوگو.'
    };
    setProducts(previous => editingProduct ? previous.map(row => row.id === item.id ? item : row) : [item, ...previous]);
    setEditingProduct(null);
    setNewProd({ ...newProd, name: '' });
    showToast('کاتالوگ دمو به‌روزرسانی شد.');
  };

  const handleDeleteProduct = (id: string) => {
    if (products.length <= 1) return;
    setProducts(products.filter((p) => p.id !== id));
    showToast('محصول از لیست حذف شد.');
  };

  const handleUpdatePrice = (id: string, newPrice: string) => {
    setProducts(products.map((p) => (p.id === id ? { ...p, price: Math.max(0, Math.round(Number(newPrice) || 0)) } : p)));
  };

  const handleAddBlog = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!newBlog.title.trim()) return;
    const article: Blog = {
      id: editingArticle?.id ?? `blog-${Date.now()}`,
      ...newBlog,
      title: newBlog.title.trim(),
      date: editingArticle?.date ?? 'امروز (دمو)',
      readTime: editingArticle?.readTime ?? '۴ دقیقه مطالعه',
      photoSrc: editingArticle?.photoSrc ?? asset('article-01.webp'),
      alt: newBlog.title,
    };
    setBlogPosts(previous => editingArticle ? previous.map(row => row.id === article.id ? article : row) : [article, ...previous]);
    setEditingArticle(null);
    setNewBlog({ title: '', category: 'استراتژی برندینگ', excerpt: '', content: '' });
    showToast('مجله دمو به‌روزرسانی شد.');
  };

  const saveProject = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!project.title.trim()) return;
    const entry: Portfolio = {
      ...project,
      title: project.title.trim(),
      id: editingPortfolio?.id ?? `port-${Date.now()}`,
      client: 'پروژه مفهومی دمو',
      alt: project.title,
      accentColor: editingPortfolio?.accentColor ?? '#394635',
    };
    setPortfolioItems(previous => editingPortfolio ? previous.map(row => row.id === entry.id ? entry : row) : [entry, ...previous]);
    setEditingPortfolio(null);
    setProject(blankPortfolio);
    showToast('نمونه‌کارهای دمو به‌روزرسانی شدند.');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="bg-[#171717] text-[#F8F7F4] rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-bold text-[#B49A72] mb-1">
            <LayoutDashboard className="w-4 h-4" />
            <span>پنل مدیریت نمایشی (ذخیره‌سازی محلی LocalStorage — بدون سرور واقعی)</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold">داشبورد مدیریت پلتفرم هدیه‌نو</h1>
        </div>
        <button
          onClick={onResetDemoData}
          className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold flex items-center gap-2 self-start md:self-auto"
        >
          <RefreshCw className="w-3.5 h-3.5 text-[#B49A72]" />
          <span>بازنشانی داده‌های پیش‌فرض دمو</span>
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          { id: 'overview', label: 'آمار و نمای کلی', icon: Compass },
          { id: 'products', label: `مدیریت محصولات (${products.length})`, icon: Package },
          { id: 'submissions', label: `درخواست‌ها و خروجی‌های دمو (${submissions.length})`, icon: FileText },
          { id: 'content', label: 'مدیریت مجله و نمونه‌کارها', icon: BookOpen }
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setAdminTab(tab.id)}
              className={`px-5 py-3 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
                adminTab === tab.id
                  ? 'bg-[#394635] text-[#F8F7F4]'
                  : 'bg-[#F8F7F4] text-[#171717] border border-[#E8E1D7] hover:border-[#394635]'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {adminTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="bg-[#F8F7F4] p-6 rounded-2xl border border-[#E8E1D7]">
              <span className="text-xs text-[#5C5953]">تعداد محصولات فعال کاتالوگ</span>
              <p className="text-3xl font-extrabold text-[#171717] mt-2">{products.length} مدل</p>
            </div>
            <div className="bg-[#F8F7F4] p-6 rounded-2xl border border-[#E8E1D7]">
              <span className="text-xs text-[#5C5953]">درخواست‌های ثبت‌شده در دمو</span>
              <p className="text-3xl font-extrabold text-[#394635] mt-2">{submissions.length} مورد</p>
            </div>
            <div className="bg-[#F8F7F4] p-6 rounded-2xl border border-[#E8E1D7]">
              <span className="text-xs text-[#5C5953]">ارزش برآوردی استعلام‌ها (دمو)</span>
              <p className="text-2xl font-extrabold text-[#171717] mt-2">{formatToman(totalPipelineValue)} تومان</p>
            </div>
            <div className="bg-[#F8F7F4] p-6 rounded-2xl border border-[#E8E1D7]">
              <span className="text-xs text-[#5C5953]">مقالات و نمونه‌کارها</span>
              <p className="text-3xl font-extrabold text-[#B49A72] mt-2">{blogPosts.length + portfolioItems.length} آیتم</p>
            </div>
          </div>

          <div className="bg-[#F8F7F4] rounded-2xl border border-[#E8E1D7] p-6">
            <h3 className="text-base font-bold text-[#171717] mb-4">آخرین فعالیت‌های ثبت‌شده توسط کاربر در این مرورگر</h3>
            <div className="space-y-3">
              {submissions.slice(0, 5).map((sub) => (
                <div key={sub.id} className="p-4 rounded-xl bg-[#E8E1D7]/45 border border-[#E8E1D7] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                  <div>
                    <span className="font-bold text-[#394635] ml-2">[{sub.type}]</span>
                    <span className="font-bold text-[#171717]">{sub.customerName}</span>
                    <span className="text-[#5C5953] mr-2">— {sub.productName} ({sub.quantity} عدد)</span>
                  </div>
                  <span className="text-[#6E6A63]">{sub.date}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {adminTab === 'products' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form onSubmit={handleAddProduct} className="lg:col-span-4 bg-[#F8F7F4] rounded-2xl border border-[#E8E1D7] p-6 space-y-4 h-fit">
            <h3 className="text-base font-extrabold text-[#171717] flex items-center gap-2">
              <Plus className="w-4 h-4 text-[#394635]" />
              <span>{editingProduct ? 'ویرایش محصول' : 'افزودن محصول جدید به کاتالوگ'}</span>
            </h3>

            <div>
              <label className="block text-xs font-bold mb-1">نام محصول *</label>
              <input
                type="text"
                required
                placeholder="مثلاً: فلاسک چرمی سفارشی"
                value={newProd.name}
                onChange={(e) => setNewProd({ ...newProd, name: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#E8E1D7]/40 border border-[#E8E1D7] text-xs"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold mb-1">دسته‌بندی</label>
                <select
                  value={newProd.category}
                  onChange={(e) => setNewProd({ ...newProd, category: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl bg-[#E8E1D7]/40 border border-[#E8E1D7] text-xs"
                >
                  <option>ست‌های مدیریتی</option>
                  <option>دفترچه و نوشت‌افزار</option>
                  <option>ماگ و تراول‌ماگ</option>
                  <option>گجت و تکنولوژی</option>
                  <option>ساک و بسته‌بندی</option>
                  <option>دوستدار محیط زیست</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">نوع تصویر محصول</label>
                <select
                  value={newProd.shape}
                  onChange={(e) => setNewProd({ ...newProd, shape: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl bg-[#E8E1D7]/40 border border-[#E8E1D7] text-xs"
                >
                  <option value="box">باکس و ست هدیه</option>
                  <option value="notebook">دفترچه و روانویس</option>
                  <option value="mug">تراول ماگ و فلاسک</option>
                  <option value="bag">ساک و باکس چوب گردو</option>
                  <option value="tech">پاوربانک و شارژر</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold mb-1">قیمت نمایشی (تومان)</label>
                <input
                  type="number"
                  value={newProd.price}
                  onChange={(e) => setNewProd({ ...newProd, price: Number(e.target.value) })}
                  className="w-full px-3 py-2.5 rounded-xl bg-[#E8E1D7]/40 border border-[#E8E1D7] text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">رنگ پیش‌فرض</label>
                <input
                  type="color"
                  value={newProd.colorHex}
                  onChange={(e) => setNewProd({ ...newProd, colorHex: e.target.value })}
                  className="w-full h-9 rounded-xl cursor-pointer"
                />
              </div>
            </div>

            <div className="pt-2 border-t border-[#E8E1D7]">
              <span className="text-xs font-bold block mb-2">ابعاد ناحیه مجاز چاپ در استودیو (نسبی):</span>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="text-[#5C5953] block">عرض چاپ: {Math.round(newProd.printW * 100)}٪</label>
                  <input
                    type="range"
                    min={0.02}
                    max={0.6}
                    step={0.01}
                    value={newProd.printW}
                    onChange={(e) => setNewProd({ ...newProd, printW: parseFloat(e.target.value) })}
                    className="w-full accent-[#394635]"
                  />
                </div>
                <div>
                  <label className="text-[#5C5953] block">ارتفاع چاپ: {Math.round(newProd.printH * 100)}٪</label>
                  <input
                    type="range"
                    min={0.02}
                    max={0.6}
                    step={0.01}
                    value={newProd.printH}
                    onChange={(e) => setNewProd({ ...newProd, printH: parseFloat(e.target.value) })}
                    className="w-full accent-[#394635]"
                  />
                </div>
              </div>
            </div>

            <button type="submit" className="w-full py-3 rounded-xl bg-[#171717] hover:bg-[#394635] text-[#F8F7F4] text-xs font-bold">
              {editingProduct ? 'ذخیره تغییرات محصول' : 'افزودن به کاتالوگ زنده'}
            </button>
          </form>

          <div className="lg:col-span-8 bg-[#F8F7F4] rounded-2xl border border-[#E8E1D7] p-6 overflow-x-auto">
            <h3 className="text-base font-extrabold text-[#171717] mb-4">لیست محصولات و ویرایش سریع قیمت</h3>
            <table className="w-full text-right text-xs">
              <thead>
                <tr className="border-b border-[#E8E1D7] text-[#5C5953]">
                  <th className="pb-3 font-bold">نام محصول</th>
                  <th className="pb-3 font-bold">دسته‌بندی</th>
                  <th className="pb-3 font-bold">قیمت نمایشی (تومان)</th>
                  <th className="pb-3 font-bold">ناحیه چاپ</th>
                  <th className="pb-3 font-bold">عملیات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8E1D7]">
                {products.map((p) => (
                  <tr key={p.id} className="hover:bg-[#E8E1D7]/35">
                    <td className="py-3 font-bold text-[#171717]">{p.name}</td>
                    <td className="py-3 text-[#5C5953]">{p.category}</td>
                    <td className="py-3">
                      <input
                        type="number"
                        step={10000}
                        value={p.price}
                        onChange={(e) => handleUpdatePrice(p.id, e.target.value)}
                        className="w-28 px-2.5 py-1.5 rounded-lg border border-[#D6CFC4] bg-white font-bold text-[#171717]"
                      />
                    </td>
                    <td className="py-3 text-[#5C5953] font-mono">
                      {Math.round((p.printArea?.w || 0.3) * 100)}×{Math.round((p.printArea?.h || 0.3) * 100)}٪
                    </td>
                    <td className="py-3">
                      <button type="button" title="ویرایش محصول" className="p-1.5 text-[#394635]" onClick={() => {
                        setEditingProduct(p);
                        setNewProd({ ...p, colorName: p.colors[0].name, colorHex: p.colors[0].hex, printW: p.printArea.w, printH: p.printArea.h });
                      }}><Edit3 className="w-4 h-4" /></button>
                      <button
                        onClick={() => handleDeleteProduct(p.id)}
                        className="p-1.5 rounded-lg text-red-600 hover:bg-red-50"
                        title="حذف محصول"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {adminTab === 'submissions' && (
        <div className="bg-[#F8F7F4] rounded-2xl border border-[#E8E1D7] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-extrabold text-[#171717]">درخواست‌های ثبت‌شده از دستیار هوشمند، استودیو لوگو و فرم تماس</h3>
            {submissions.length > 0 && (
              <button
                onClick={() => { if (window.confirm('همه درخواست‌های محلی حذف شوند؟')) setSubmissions([]); }}
                className="text-xs text-red-600 font-bold hover:underline"
              >
                پاک کردن تاریخچه دمو
              </button>
            )}
          </div>

          {submissions.length === 0 ? (
            <p className="text-sm text-[#5C5953] py-8 text-center">هنوز درخواستی در این نشست ثبت نشده است.</p>
          ) : (
            <div className="space-y-4">
              {submissions.map((sub) => (
                <div key={sub.id} className="p-5 rounded-2xl bg-[#E8E1D7]/45 border border-[#E8E1D7] space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold bg-[#171717] text-[#F8F7F4] px-2.5 py-0.5 rounded">{sub.id}</span>
                      <span className="text-xs font-bold text-[#394635]">{sub.type}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-[#6E6A63]">{sub.date}</span>
                      <select aria-label="وضعیت درخواست" className={inputClass} value={sub.status ?? 'new'} onChange={event => {
                        const status = event.target.value as Submission['status'];
                        setSubmissions(previous => previous.map(row => row.id === sub.id ? { ...row, status } : row));
                      }}><option value="new">جدید</option><option value="reviewed">بررسی‌شده</option><option value="closed">بسته‌شده</option></select>
                      <button type="button" aria-label="حذف درخواست" onClick={() => setSubmissions(previous => previous.filter(row => row.id !== sub.id))} className="p-2 text-red-700"><Trash2 size={16} /></button>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs pt-1">
                    <div><strong>مشتری:</strong> {sub.customerName}</div>
                    <div><strong>شماره تماس:</strong> {sub.phone}</div>
                    <div><strong>محصول / موضوع:</strong> {sub.productName}</div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                    <div><strong>تعداد:</strong> {formatToman(sub.quantity)} عدد</div>
                    <div><strong>رنگ / پالت:</strong> {sub.colorName}</div>
                    <div><strong>برآورد کل:</strong> {sub.estimatedTotal ? `${formatToman(sub.estimatedTotal)} تومان` : '-'}</div>
                  </div>
                  <p className="text-xs text-[#3A3936] bg-[#F8F7F4] p-3 rounded-xl border border-[#E8E1D7]">
                    <strong>جزئیات و تنظیمات لوگو:</strong> {sub.notes}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {adminTab === 'content' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-[#F8F7F4] rounded-2xl border border-[#E8E1D7] p-6 space-y-5">
            <h3 className="text-base font-extrabold text-[#171717]">مدیریت مقالات مجله</h3>
            <form onSubmit={handleAddBlog} className="space-y-3 pb-4 border-b border-[#E8E1D7]">
              <input
                type="text"
                required
                placeholder="عنوان مقاله جدید..."
                value={newBlog.title}
                onChange={(e) => setNewBlog({ ...newBlog, title: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#E8E1D7]/40 border border-[#E8E1D7] text-xs"
              />
              <textarea
                rows={2}
                placeholder="خلاصه مقاله..."
                value={newBlog.excerpt}
                onChange={(e) => setNewBlog({ ...newBlog, excerpt: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#E8E1D7]/40 border border-[#E8E1D7] text-xs"
              />
              <textarea aria-label="متن مقاله" placeholder="متن مقاله" required className={inputClass} value={newBlog.content} onChange={event => setNewBlog({ ...newBlog, content: event.target.value })} />
              <button type="submit" className="px-4 py-2.5 rounded-xl bg-[#394635] text-[#F8F7F4] text-xs font-bold">
                {editingArticle ? 'ذخیره مقاله' : 'افزودن مقاله به مجله'}
              </button>
            </form>

            <div className="space-y-2.5">
              {blogPosts.map((b) => (
                <div key={b.id} className="p-3.5 rounded-xl bg-[#E8E1D7]/45 flex items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-[#171717]">{b.title}</span>
                  <button type="button" aria-label="ویرایش مقاله" className="p-2 text-[#394635]" onClick={() => { setEditingArticle(b); setNewBlog(b); }}><Edit3 size={16} /></button>
                  <button aria-label="حذف مقاله"
                    onClick={() => setBlogPosts(blogPosts.filter((x) => x.id !== b.id))}
                    className="text-red-600 p-1 hover:bg-red-50 rounded"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-[#F8F7F4] rounded-2xl border border-[#E8E1D7] p-6 space-y-4">
            <h3 className="text-base font-extrabold text-[#171717]">پروژه‌های مفهومی نمونه‌کارها</h3>
            <form onSubmit={saveProject} className="space-y-3 pb-4 border-b border-[#E8E1D7]">
              <input required aria-label="عنوان پروژه" placeholder="عنوان پروژه" className={inputClass} value={project.title} onChange={event => setProject({ ...project, title: event.target.value })} />
              <input aria-label="تیراژ نمایشی" placeholder="تیراژ نمایشی" className={inputClass} value={project.quantity} onChange={event => setProject({ ...project, quantity: event.target.value })} />
              <input aria-label="دسته پروژه" placeholder="دسته پروژه" className={inputClass} value={project.category} onChange={event => setProject({ ...project, category: event.target.value })} />
              <textarea required aria-label="توضیحات پروژه" placeholder="توضیحات پروژه" className={inputClass} value={project.description} onChange={event => setProject({ ...project, description: event.target.value })} />
              <select className={inputClass} aria-label="تصویر مفهومی پروژه" value={project.photoSrc} onChange={event => setProject({ ...project, photoSrc: event.target.value })}>
                {INITIAL_PORTFOLIO.map(item => <option key={item.id} value={item.photoSrc}>{item.title}</option>)}
              </select>
              <button type="submit" className="rounded-xl bg-[#394635] px-4 py-2 text-sm text-white">{editingPortfolio ? 'ذخیره پروژه' : 'افزودن نمونه‌کار'}</button>
            </form>
            <div className="space-y-3">
              {portfolioItems.map((p) => (
                <div key={p.id} className="p-4 rounded-2xl bg-[#E8E1D7]/45 border border-[#E8E1D7] flex items-center justify-between gap-3 text-xs">
                  <div>
                    <strong className="block text-[#171717]">{p.title}</strong>
                    <span className="text-[#5C5953]">{p.client} — {p.quantity}</span>
                  </div>
                  <button type="button" aria-label="ویرایش پروژه" className="p-2 text-[#394635]" onClick={() => { setEditingPortfolio(p); setProject(p); }}><Edit3 size={16} /></button>
                  <button aria-label="حذف پروژه"
                    onClick={() => setPortfolioItems(portfolioItems.filter((x) => x.id !== p.id))}
                    className="text-red-600 p-1.5 hover:bg-red-50 rounded-lg"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
