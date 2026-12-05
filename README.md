# هدیه‌نو | دموی هدایای سازمانی

دموی فارسی و راست‌به‌چپ با کاتالوگ ۲۴ محصول، دستیار ۹ مرحله‌ای، استودیوی چاپ و پنل مدیریت محلی. قیمت‌ها، تیراژ نمونه‌کارها و تصاویر مفهومی برای ارائه نمونه‌اند.

## اجرای محلی

پیش‌نیاز Node.js نسخهٔ ۲۲ یا جدیدتر و npm است. از داخل پوشهٔ سورس اجرا کنید.

```bash
npm ci
npm run dev
```

صفحه را در `http://localhost:3000` باز کنید. پروژه هنگام استفاده به اتصال خارجی نیاز ندارد. وابستگی‌ها در مرحلهٔ نصب دریافت می‌شوند.

## بررسی TypeScript و خروجی ایستا

```bash
npm run typecheck
npm run build
python3 -m http.server 8080 --directory out
```

خروجی پیش‌فرض در `http://localhost:8080/` باز می‌شود. هر یک از ۹ صفحه از فایل HTML مستقل بارگیری می‌شود. پوشهٔ `out` فقط به یک میزبان فایل استاتیک نیاز دارد.

برای Build با مسیر مخزن، در Bash اجرا کنید.

```bash
NEXT_PUBLIC_BASE_PATH=/hadiyehno-demo npm run build
```

در PowerShell، مقدار را قبل از Build با دستور `$env:NEXT_PUBLIC_BASE_PATH = '/hadiyehno-demo'` تنظیم کنید. تغییر مسیر انتشار نیازمند Build مجدد است.

### مشاهدهٔ ZIP نسخهٔ آماده

بستهٔ Build را در یک پوشهٔ جداگانه باز کنید. پوشهٔ حاصل با نام `hadiyehno-demo` حاوی `index.html` و دارایی‌های سایت است. از پوشهٔ **والد** دستور `python3 -m http.server 8080` را اجرا کنید و `http://localhost:8080/hadiyehno-demo/` را باز کنید. برای میزبانی پروژه‌محور، محتوای همین پوشه ریشهٔ آرتیفکت Pages است.

## انتشار دستی روی GitHub Pages

۱. پس از تأیید انتشار، در حساب GitHub خود مخزنی به نام `hadiyehno-demo` بسازید. دسترسی و عمومی یا خصوصی بودن مخزن را با توجه به مخاطب و طرح GitHub انتخاب کنید.
۲. ZIP سورس را استخراج کنید. محتوای پوشهٔ پروژه را در ریشهٔ مخزن، روی شاخهٔ `main` قرار دهید. پوشهٔ `.github` و فایل `.gitignore` را هم اضافه کنید.
۳. در مخزن، به **Settings → Pages → Build and deployment** بروید و **GitHub Actions** را به‌عنوان Source انتخاب کنید.
۴. در **Actions**، گردش‌کار **Deploy static demo to GitHub Pages** را انتخاب کنید. **Run workflow** را بزنید و شاخهٔ `main` را انتخاب کنید. گردش‌کار خروجی را با مسیر اعلام‌شده توسط Pages می‌سازد و `out` را منتشر می‌کند.
۵. پس از موفقیت Job انتشار، نشانی را از خروجی Job یا **Settings → Pages** باز کنید. با همان نام مخزن، نشانی استاندارد `https://ACCOUNT.github.io/hadiyehno-demo/` است.
۶. صفحهٔ اصلی، تصویر بنر و یک نشانی مستقیم مثل `/hadiyehno-demo/studio/` را روی میزبان بررسی کنید. برای انتشار تغییرات بعدی، پس از Push گردش‌کار را دوباره دستی اجرا کنید.

راهنمای رسمی [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) و [Next.js basePath](https://nextjs.org/docs/app/api-reference/config/next-config-js/basePath).

## تست مرورگر

```bash
npx playwright install chromium
npm run build
npm run test:e2e
```

برای بررسی Build زیرمسیر، `NEXT_PUBLIC_BASE_PATH=/hadiyehno-demo` را در هر دو فرمان Build و تست یکسان قرار دهید. با `CHROMIUM_PATH` می‌توان مرورگر Chromium نصب‌شده را مشخص کرد. تست، خروجی ایستا را با یک سرور موقت محلی باز می‌کند.

## ساختار پروژه

- `app/` مسیرهای App Router، متادیتا و استایل سراسری
- `components/` صفحات و اجزای رابط کاربری تفکیک‌شده از سورس اولیه
- `lib/` کاتالوگ، موتور پیشنهاد، ذخیره‌سازی، توابع درخواست و Canvas
- `public/images/` تصاویر مفهومی WebP و ماسک‌های رنگ
- `scripts/smoke.mjs` تست واقعی Chromium برای نسخهٔ ایستا
- `.github/workflows/deploy.yml` ساخت و انتشار با اجرای دستی

محدودیت‌ها و نتیجهٔ آزمون‌ها در `REPORT.md` آمده‌اند.
