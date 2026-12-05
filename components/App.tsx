'use client';
import {
  CheckCircle2,
  ChevronLeft,
  Gift,
  LayoutDashboard,
  Mail,MapPin,
  Menu,
  Palette,
  Phone,
  ShieldCheck,
  X
} from 'lucide-react';
import React,{ useEffect,useRef,useState } from 'react';

import { asset,basePath } from '../lib/assets';
import { INITIAL_BLOGS,INITIAL_PORTFOLIO,INITIAL_PRODUCTS } from '../lib/data';
import { sections,type Section } from '../lib/routes';
import { restoreMedia,useStored } from '../lib/storage';
import type { Navigate,OpenStudio,Submission,WizardData } from '../lib/types';
import AboutPage from './AboutPage';
import AdminDashboardPage from './AdminDashboardPage';
import CatalogPage from './CatalogPage';
import ContactPage from './ContactPage';
import HomePage from './HomePage';
import LogoStudioPage from './LogoStudioPage';
import MagazinePage from './MagazinePage';
import PortfolioPage from './PortfolioPage';
import WizardPage from './WizardPage';

const restoreProducts = restoreMedia(INITIAL_PRODUCTS, asset('product-04.webp'), true);
const restorePortfolio = restoreMedia(INITIAL_PORTFOLIO, asset('portfolio-01.webp'));
const restoreBlogs = restoreMedia(INITIAL_BLOGS, asset('article-01.webp'));
const restoreRequests = (value: unknown): Submission[] => Array.isArray(value)
  ? value.filter(item => item && typeof item.id === 'string' && item.id !== 'REQ-1041' && typeof item.customerName === 'string')
  : [];
const emptyRequests: Submission[] = [];

export default function App({ initialPage }: { initialPage: Section }) {
  // Navigation & Global State
  const [activePage, setActivePage] = useState<string>(initialPage);
  const [catalogCategory, setCatalogCategory] = useState('همه');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isScrolled, setIsScrolled] = useState(false);

  const [products, setProducts, productsError] = useStored('hadiyehno_products_v3', INITIAL_PRODUCTS, restoreProducts);
  const [submissions, setSubmissions, requestsError] = useStored('hadiyehno_submissions_v2', emptyRequests, restoreRequests);
  const [portfolioItems, setPortfolioItems, portfolioError] = useStored('hadiyehno_portfolio_v3', INITIAL_PORTFOLIO, restorePortfolio);
  const [blogPosts, setBlogPosts, blogsError] = useStored('hadiyehno_blogs_v3', INITIAL_BLOGS, restoreBlogs);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (toastTimer.current) clearTimeout(toastTimer.current); }, []);

  useEffect(() => {
    const restorePage = () => {
      const segment = location.pathname.slice(basePath.length).split('/')[1];
      setActivePage(sections.find(section => section === segment) ?? 'home');
      setMobileMenuOpen(false);
    };
    window.addEventListener('popstate', restorePage);
    return () => window.removeEventListener('popstate', restorePage);
  }, []);

  // Scroll listener for sticky header transition
  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Wizard state remains available during in-site navigation.
  const [wizardStep, setWizardStep] = useState(1);
  const [wizardData, setWizardData] = useState<WizardData>({
    industry: 'فناوری و استارتاپ',
    occasion: 'نوروز',
    audience: 'مدیران',
    quantity: 50,
    budgetMode: 'per_unit',
    budgetAmount: 1000000,
    style: 'مینیمال',
    primaryColor: '#394635',
    secondaryColor: '#B49A72',
    deliveryDate: '',
    notes: ''
  });

  // Live Studio State
  const [studioProductId, setStudioProductId] = useState(INITIAL_PRODUCTS[0].id);
  const [studioColorHex, setStudioColorHex] = useState(INITIAL_PRODUCTS[0].colors[1].hex);
  const [studioBrandColors, setStudioBrandColors] = useState<string[]>([]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastMessage(null), 3800);
  };

  const navigateTo: Navigate = (page, category = 'همه') => {
    if (page === 'catalog') setCatalogCategory(category);
    const href = `${basePath}/${page === 'home' ? '' : page + '/'}`;
    if (window.location.pathname !== href) window.history.pushState(null, '', href);
    setActivePage(page);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const openInStudio: OpenStudio = (product, customColors = []) => {
    setStudioProductId(product.id);
    setStudioBrandColors(customColors);
    if (customColors && customColors.length > 0) {
      setStudioColorHex(product.colors.find(color => color.hex === customColors[0])?.hex || product.colors[0]?.hex || customColors[0]);
    } else {
      setStudioColorHex(product.colors[0]?.hex || '#171717');
    }
    navigateTo('studio');
  };

  const handleResetDemoData = () => {
    setProducts(INITIAL_PRODUCTS);
    setPortfolioItems(INITIAL_PORTFOLIO);
    setBlogPosts(INITIAL_BLOGS);
    showToast('داده‌های پیش‌فرض دمو با موفقیت بازنشانی شدند.');
  };

  const hrefTo = (page: string) => `${basePath}/${page === 'home' ? '' : page + '/'}`;
  const follow = (event: React.MouseEvent<HTMLAnchorElement>, page: string) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    navigateTo(page);
  };

  const isHeroTransparentHeader = activePage === 'home' && !isScrolled && !mobileMenuOpen;

  return (
    <div
      dir="rtl"
      className="min-h-screen bg-[#F8F7F4] text-[#171717] selection:bg-[#394635] selection:text-[#F8F7F4] flex flex-col overflow-x-clip"
    >
      {/* Demo Banner Strip */}
      <div className="bg-[#171717] text-[#F8F7F4] text-xs py-2 px-4 border-b border-white/10">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-block w-2 h-2 rounded-full bg-[#B49A72]"></span>
            <span className="text-[#E8E1D7]">
              دموی هدیه‌نو · تصاویر مفهومی تولیدشده، قیمت‌های آزمایشی
            </span>
          </div>
          <button
            onClick={() => navigateTo('admin')}
            className="text-[#B49A72] hover:text-[#F8F7F4] transition-colors flex items-center gap-1.5 font-medium"
          >
            <LayoutDashboard className="w-3.5 h-3.5" />
            <span>ورود به پنل مدیریت دمو</span>
          </button>
        </div>
      </div>

      {/* Sticky Navigation Header (Transitions cleanly on scroll) */}
      <header
        className={`sticky top-0 z-40 transition-all duration-300 ${
          isHeroTransparentHeader
            ? 'bg-[#F8F7F4]/80 backdrop-blur-md border-b border-[#171717]/10 text-[#171717]'
            : 'bg-[#F8F7F4] border-b border-[#E8E1D7] shadow-sm text-[#171717]'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          {/* Brand Logo */}
          <button
            onClick={() => navigateTo('home')}
            className="flex items-center gap-3 text-right group focus:outline-none"
          >
            <div className="w-10 h-10 rounded-xl bg-[#171717] text-[#F8F7F4] flex items-center justify-center transition-transform duration-300 group-hover:scale-105">
              <Gift className="w-5 h-5 text-[#B49A72]" />
            </div>
            <div>
              <span className="text-xl font-extrabold tracking-tight text-[#171717] block leading-none">
                هدیه‌نو
              </span>
              <span className="text-[11px] text-[#5C5953] tracking-wide mt-1 block">
                استودیو هدایای سازمانی
              </span>
            </div>
          </button>

          {/* Desktop Navigation */}
          <nav className="hidden xl:flex items-center gap-1">
            {[
              { id: 'home', label: 'صفحه اصلی' },
              { id: 'catalog', label: 'محصولات' },
              { id: 'wizard', label: 'دستیار هوشمند هدیه' },
              { id: 'studio', label: 'استودیو چاپ لوگو' },
              { id: 'portfolio', label: 'نمونه‌کارها' },
              { id: 'magazine', label: 'مجله' },
              { id: 'about', label: 'درباره ما' },
              { id: 'contact', label: 'تماس با ما' },
            ].map((item) => (
              <a
                key={item.id}
                href={hrefTo(item.id)}
                aria-current={activePage === item.id ? 'page' : undefined}
                onClick={event => follow(event, item.id)}
                className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-all ${
                  activePage === item.id
                    ? 'bg-[#171717] text-[#F8F7F4]'
                    : 'text-[#3A3936] hover:text-[#171717] hover:bg-[#E8E1D7]/70'
                }`}
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Header CTA & Mobile Menu Toggle */}
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => navigateTo('studio')}
              className="hidden sm:inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#394635] hover:bg-[#171717] text-[#F8F7F4] text-sm font-medium transition-colors"
            >
              <Palette className="w-4 h-4 text-[#B49A72]" />
              <span>تست لوگو روی محصول</span>
            </button>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="xl:hidden p-2.5 rounded-xl border border-[#E8E1D7] bg-[#F8F7F4] text-[#171717] hover:bg-[#E8E1D7]"
              aria-label="منوی اصلی"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="xl:hidden bg-[#F8F7F4] border-b border-[#E8E1D7] px-4 py-4 space-y-1.5">
            {[
              { id: 'home', label: 'صفحه اصلی' },
              { id: 'catalog', label: 'کاتالوگ محصولات' },
              { id: 'wizard', label: 'دستیار هوشمند انتخاب هدیه' },
              { id: 'studio', label: 'استودیو زنده چاپ لوگو' },
              { id: 'portfolio', label: 'نمونه‌کارها' },
              { id: 'magazine', label: 'مجله تخصصی' },
              { id: 'about', label: 'درباره هدیه‌نو' },
              { id: 'contact', label: 'تماس با ما' },
              { id: 'admin', label: 'پنل مدیریت (دمو)' },
            ].map((item) => (
              <a
                key={item.id}
                href={hrefTo(item.id)}
                aria-current={activePage === item.id ? 'page' : undefined}
                onClick={event => follow(event, item.id)}
                className={`w-full text-right px-4 py-3 rounded-xl text-sm font-medium transition-colors flex items-center justify-between ${
                  activePage === item.id
                    ? 'bg-[#171717] text-[#F8F7F4]'
                    : 'text-[#171717] hover:bg-[#E8E1D7]'
                }`}
              >
                <span>{item.label}</span>
                <ChevronLeft className="w-4 h-4 opacity-60" />
              </a>
            ))}
          </div>
        )}
      </header>

      {/* Toast Notification */}
      {toastMessage && (
        <div role="status" className="fixed bottom-6 left-6 z-50 bg-[#171717] text-[#F8F7F4] px-5 py-3.5 rounded-2xl shadow-xl border border-white/10 flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5 text-[#B49A72] shrink-0" />
          <span className="text-sm font-medium">{toastMessage}</span>
        </div>
      )}

      {/* Main Content Router */}
      <main className="flex-1">
        {(productsError || requestsError || portfolioError || blogsError) && (
          <p role="alert" className="bg-amber-100 p-3 text-center text-sm">ذخیره‌سازی مرورگر در دسترس نیست. تغییرات فعلاً در این صفحه باقی می‌مانند.</p>
        )}
        {activePage === 'home' && (
          <HomePage
            products={products}
            portfolioItems={portfolioItems}
            blogPosts={blogPosts}
            navigateTo={navigateTo}
            openInStudio={openInStudio}
            onAddSubmission={(sub) => {
              setSubmissions(previous => [sub, ...previous]);
              showToast('درخواست مشاوره شما در حافظه دمو ثبت شد.');
            }}
          />
        )}

        {activePage === 'wizard' && (
          <WizardPage
            products={products}
            wizardStep={wizardStep}
            setWizardStep={setWizardStep}
            wizardData={wizardData}
            setWizardData={setWizardData}
            openInStudio={openInStudio}
            onSaveSubmission={(sub) => {
              setSubmissions(previous => [sub, ...previous]);
              showToast('نتایج دستیار هوشمند در پنل مدیریت دمو ذخیره شد.');
            }}
          />
        )}

        {activePage === 'studio' && (
          <LogoStudioPage
            products={products}
            selectedProductId={studioProductId}
            setSelectedProductId={setStudioProductId}
            selectedColorHex={studioColorHex}
            setSelectedColorHex={setStudioColorHex}
            brandColors={studioBrandColors}
            onSaveOrder={(order) => {
              setSubmissions(previous => [order, ...previous]);
              showToast('پیش‌نمایش و درخواست سفارش شما با موفقیت ثبت شد.');
            }}
          />
        )}

        {activePage === 'catalog' && (
          <CatalogPage
            key={catalogCategory}
            initialCategory={catalogCategory}
            products={products}
            openInStudio={openInStudio}
          />
        )}

        {activePage === 'portfolio' && (
          <PortfolioPage
            portfolioItems={portfolioItems}
            navigateTo={navigateTo}
          />
        )}

        {activePage === 'magazine' && (
          <MagazinePage
            blogPosts={blogPosts}
            navigateTo={navigateTo}
          />
        )}

        {activePage === 'about' && (
          <AboutPage navigateTo={navigateTo} />
        )}

        {activePage === 'contact' && (
          <ContactPage
            onSubmitContact={(sub) => {
              setSubmissions(previous => [sub, ...previous]);
              showToast('پیام شما دریافت شد و در بخش درخواست‌های پنل دمو قابل مشاهده است.');
            }}
          />
        )}

        {activePage === 'admin' && (
          <AdminDashboardPage
            products={products}
            setProducts={setProducts}
            submissions={submissions}
            setSubmissions={setSubmissions}
            portfolioItems={portfolioItems}
            setPortfolioItems={setPortfolioItems}
            blogPosts={blogPosts}
            setBlogPosts={setBlogPosts}
            onResetDemoData={handleResetDemoData}
            showToast={showToast}
          />
        )}
      </main>

      {/* Photographic Footer */}
      <footer className="bg-[#171717] text-[#F8F7F4] border-t border-white/10">
        <div className="relative overflow-hidden">
          {/* Subtle Photographic Panel */}
          <img
            src={asset('footer.webp')}
            alt="بسته‌بندی دقیق و حرفه‌ای هدیه سازمانی لوکس با جعبه چوب گردو و ساک کتان"
            loading="lazy"
            className="w-full h-72 object-cover object-center opacity-90"
          />
          <div className="absolute inset-x-0 top-0 h-72 bg-gradient-to-b from-[#171717]/10 via-[#171717]/55 to-[#171717]" />

          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-56 pt-4 pb-16">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
              {/* Brand Column */}
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
                    <Gift className="w-5 h-5 text-[#B49A72]" />
                  </div>
                  <span className="text-xl font-extrabold">هدیه‌نو</span>
                </div>
                <p className="text-sm text-[#D6CFC4] leading-relaxed">
                  طراحی، تامین و شخصی‌سازی هدایای سازمانی لوکس و مینیمال با تمرکز بر هویت بصری برندها و تجربه ماندگار مخاطبان.
                </p>
                <div className="pt-1">
                  <span className="inline-flex items-center gap-1.5 text-xs text-[#B49A72] bg-white/5 px-3 py-1.5 rounded-full border border-white/10">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>نسخه دمو ارائه به کارفرما</span>
                  </span>
                </div>
              </div>

              {/* Quick Links & Categories */}
              <div>
                <h4 className="text-sm font-bold text-[#F8F7F4] mb-5">دسترسی سریع و دسته‌ها</h4>
                <ul className="space-y-3 text-sm text-[#C8C0B4]">
                  <li><button onClick={() => navigateTo('wizard')} className="hover:text-[#B49A72] transition-colors">طراحی هوشمند هدیه من</button></li>
                  <li><button onClick={() => navigateTo('studio')} className="hover:text-[#B49A72] transition-colors">استودیو زنده چاپ لوگو</button></li>
                  <li><button onClick={() => navigateTo('catalog')} className="hover:text-[#B49A72] transition-colors">کشف مجموعه هدایا (۲۴ محصول)</button></li>
                  <li><button onClick={() => navigateTo('portfolio')} className="hover:text-[#B49A72] transition-colors">پروژه‌های مفهومی نمونه‌کار</button></li>
                </ul>
              </div>

              {/* Magazine & Company */}
              <div>
                <h4 className="text-sm font-bold text-[#F8F7F4] mb-5">مجله و استودیو</h4>
                <ul className="space-y-3 text-sm text-[#C8C0B4]">
                  <li><button onClick={() => navigateTo('about')} className="hover:text-[#B49A72] transition-colors">درباره هدیه‌نو</button></li>
                  <li><button onClick={() => navigateTo('magazine')} className="hover:text-[#B49A72] transition-colors">مجله تخصصی و راهنمای چاپ</button></li>
                  <li><button onClick={() => navigateTo('contact')} className="hover:text-[#B49A72] transition-colors">ارتباط با تیم طراحی</button></li>
                  <li><button onClick={() => navigateTo('admin')} className="hover:text-[#B49A72] transition-colors">پنل مدیریت دمو</button></li>
                </ul>
              </div>

              {/* Contact & Social */}
              <div>
                <h4 className="text-sm font-bold text-[#F8F7F4] mb-5">ارتباط و شبکه‌ها</h4>
                <ul className="space-y-3.5 text-sm text-[#C8C0B4]">
                  <li className="flex items-start gap-2.5">
                    <MapPin className="w-4 h-4 text-[#B49A72] shrink-0 mt-1" />
                    <span>بخش ارتباط با مشتریان — استودیو هدیه‌نو (نسخه دمو)</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Phone className="w-4 h-4 text-[#B49A72] shrink-0" />
                    <button onClick={() => navigateTo('contact')} className="hover:text-[#B49A72] transition-colors">
                      ثبت درخواست تماس مستقیم
                    </button>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Mail className="w-4 h-4 text-[#B49A72] shrink-0" />
                    <span>نشانی آزمایشی: <bdi>demo@hadiyehno.example</bdi></span>
                  </li>
                </ul>
              </div>
            </div>

            <div className="border-t border-white/10 mt-12 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#9C958A]">
              <p>© استودیو هدایای سازمانی «هدیه‌نو» — نسخه نمایشی تعاملی جهت ارائه به کارفرما.</p>
              <p>ذخیره‌سازی محلی در مرورگر • بدون اتصال به درگاه پرداخت یا سرویس‌های خارجی</p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

