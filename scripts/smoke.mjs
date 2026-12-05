import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, readdir } from 'node:fs/promises';
import { resolve, extname } from 'node:path';
import { chromium } from 'playwright';

const prefix = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
const root = resolve('out');
const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css',
  '.txt': 'text/plain', '.woff2': 'font/woff2', '.webp': 'image/webp', '.svg': 'image/svg+xml',
};
const server = createServer(async (request, response) => {
  try {
    const path = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    if (!path.startsWith(prefix + '/')) throw new Error('Wrong prefix');
    const relative = path.slice(prefix.length + 1);
    const file = resolve(root, relative + (path.endsWith('/') ? 'index.html' : ''));
    if (!file.startsWith(root + '/')) throw new Error('Invalid path');
    response.setHeader('Content-Type', types[extname(file)] ?? 'application/octet-stream');
    response.end(await readFile(file));
  } catch {
    response.statusCode = 404;
    response.end(await readFile(resolve(root, '404.html')));
  }
});
await new Promise(done => server.listen(0, '127.0.0.1', done));
const base = `http://127.0.0.1:${server.address().port}${prefix}`;
let browser;
try {
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, downloadsPath: process.env.TEST_DOWNLOADS_PATH, args: ['--no-sandbox'] });
  const desktop = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  const page = await desktop.newPage();
  page.setDefaultTimeout(7000);
  const errors = [];
  function captureErrors(tab) {
    tab.on('pageerror', error => errors.push(error.message));
    tab.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
    tab.on('response', result => { if (result.status() >= 400 && !result.url().endsWith('/nonexistent/')) errors.push(`${result.status()} ${result.url()}`); });
  }
  captureErrors(page);
  const open = async (route = '') => assert.equal((await page.goto(`${base}/${route ? route + '/' : ''}`)).status(), 200);
  const routes = ['', 'catalog', 'wizard', 'studio', 'portfolio', 'magazine', 'about', 'contact', 'admin'];
  for (const route of routes) {
    await open(route);
    await page.getByRole('main').getByRole('heading', { level: 1 }).waitFor();
    const imageErrors = await page.locator('main img').evaluateAll(async images => {
      for (const image of images) image.loading = 'eager';
      return (await Promise.all(images.map(async image => {
        try { await image.decode(); return null; } catch { return image.currentSrc || image.src; }
      }))).filter(Boolean);
    });
    assert.deepEqual(imageErrors, [], route);
  }
  const files = await readdir(resolve(root, 'images'));
  for (const file of files) {
    const response = await page.request.get(`${base}/images/${file}`);
    assert.equal(response.status(), 200, file);
    const buffer = await response.body();
    assert.equal(buffer.toString('ascii', 8, 12), 'WEBP', file);
  }
  assert.equal(files.filter(file => /^product-\d+\.webp$/.test(file)).length, 24);
  console.log(`PASS all ${routes.length} direct routes, ${files.length} WEBP files and rendered images`);

  await open();
  await page.getByRole('navigation').getByRole('link', { name: 'محصولات', exact: true }).click();
  await page.waitForURL('**/catalog/');
  await page.goBack();
  await page.getByRole('heading', { name: 'هدایای سازمانی با امضای برند شما' }).waitFor();
  await page.goForward();
  await page.getByRole('heading', { name: 'هدایای سازمانی قابل شخصی‌سازی' }).waitFor();
  await page.getByPlaceholder('جستجو در نام محصول، ویژگی یا کاربرد...').fill('نوردیک');
  await page.getByText('نمایش 1 از 24 محصول', { exact: false }).waitFor();
  await page.getByPlaceholder('جستجو در نام محصول، ویژگی یا کاربرد...').fill('ناموجود-آزمایشی');
  await page.getByText('محصولی با این فیلترها یافت نشد').waitFor();

  await open('wizard');
  for (let step = 1; step <= 7; step++) {
    if (step === 2) await page.getByRole('button', { name: /شب یلدا/ }).click();
    if (step === 4) await page.getByRole('main').locator('input[type=number]').fill('120');
    if (step === 5) {
      await page.getByRole('button', { name: 'بودجه کل پروژه' }).click();
      await page.getByRole('main').locator('input[type=number]').fill('50000000');
    }
    if (step === 7) {
      const input = page.getByRole('main').locator('input[type=color]').first();
      await input.fill('#776655');
    }
    await page.getByRole('button', { name: 'مرحله بعد', exact: true }).click();
  }
  await page.getByRole('button', { name: 'مشاهده پیشنهادهای هوشمند' }).click();
  await page.getByRole('heading', { name: /پیشنهادهای تطبیق‌یافته/ }).waitFor();
  const totals = await page.getByText(/برآورد کل .*عدد/).evaluateAll(nodes => nodes.map(node => node.nextElementSibling.textContent));
  const number = text => Number(text.replace(/[۰-۹]/g, digit => '۰۱۲۳۴۵۶۷۸۹'.indexOf(digit)).replace(/[^0-9]/g, ''));
  const firstUnit = await page.getByText('برآورد واحد (نمایشی دمو):', { exact: true }).first().evaluate(node => node.nextElementSibling.textContent);
  assert.equal(number(totals[0]), number(firstUnit) * 120);
  assert.ok(number(totals[0]) <= 50000000);
  await page.getByPlaceholder('نام شما / سازمان').fill('آزمون ویزارد');
  await page.getByPlaceholder('شماره تماس').fill('00000000000');
  await page.getByRole('button', { name: 'ثبت پروپوزال دمو' }).click();
  await page.getByText('پروپوزال در پنل مدیریت دمو ذخیره شد').waitFor();
  console.log('PASS navigation, catalog query and all nine wizard steps');

  await open('studio');
  const canvas = page.locator('canvas');
  const button = page.getByRole('button', { name: 'دانلود پیش‌نمایش PNG' });
  await page.waitForFunction(() => !Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('دانلود پیش‌نمایش PNG'))?.disabled);
  const before = await canvas.evaluate(node => node.toDataURL());
  const testLogo = await page.evaluate(() => {
    const c = document.createElement('canvas');
    c.width = 100; c.height = 50;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#ff00ff';
    ctx.fillRect(10, 10, 80, 30);
    return c.toDataURL().split(',')[1];
  });
  const upload = page.locator('input[type=file]');
  await upload.setInputFiles({ name: 'test-logo.png', mimeType: 'image/png', buffer: Buffer.from(testLogo, 'base64') });
  await page.getByText(/test-logo\.png/).waitFor();
  const readCanvas = () => canvas.evaluate(node => node.toDataURL());
  const uploaded = await readCanvas();
  assert.notEqual(uploaded, before);
  const box = await canvas.boundingBox();
  await page.mouse.move(box.x + box.width * .43, box.y + box.height * .49);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * .5, box.y + box.height * .54, { steps: 5 });
  await page.mouse.up();
  assert.notEqual(await readCanvas(), uploaded);
  await page.getByRole('slider', { name: 'زاویه لوگو' }).fill('45');
  await page.getByRole('slider', { name: 'اندازه لوگو' }).fill('0.14');
  await page.getByRole('slider', { name: 'شفافیت لوگو' }).fill('0.75');
  const beforeColor = await readCanvas();
  await page.getByRole('button', { name: 'قهوه‌ای اسپرسو', exact: true }).click();
  assert.notEqual(await readCanvas(), beforeColor);
  let png;
  if (process.env.TEST_CAPTURE_DOWNLOAD === '1') {
    await page.evaluate(() => {
      const click = HTMLAnchorElement.prototype.click;
      HTMLAnchorElement.prototype.click = function () {
        if (this.download) {
          document.documentElement.dataset.download = this.href;
          document.documentElement.dataset.downloadName = this.download;
        } else {
          click.call(this);
        }
      };
    });
    await button.click();
    const { download, downloadName } = await page.locator('html').evaluate(node => node.dataset);
    assert.match(downloadName, /^HadiyehNo-prod-01-Preview\.png$/);
    assert.match(download, /^data:image\/png;base64,/);
    png = Buffer.from(download.split(',')[1], 'base64');
    console.log('Verified exact PNG bytes passed to the download link (browser disk write bypassed by test environment option)');
  } else {
    const downloaded = page.waitForEvent('download');
    await button.click();
    png = await readFile(await (await downloaded).path());
  }
  assert.equal(png.toString('hex', 0, 8), '89504e470d0a1a0a');
  assert.equal(png.readUInt32BE(16), 640);
  assert.equal(png.readUInt32BE(20), 640);
  await upload.setInputFiles({ name: 'invalid.txt', mimeType: 'text/plain', buffer: Buffer.from('invalid') });
  await page.getByRole('alert').getByText(/۸ مگابایت/).waitFor();
  await page.getByRole('button', { name: 'ثبت پیش‌نمایش و استعلام قیمت' }).click();
  const order = page.locator('main form');
  await order.locator('input[type=text]').fill('آزمون استودیو');
  await order.locator('input[type=tel]').fill('00000000000');
  await order.locator('input[type=number]').fill('12');
  await order.locator('button[type=submit]').click();
  await page.getByRole('status').waitFor();
  console.log('PASS actual logo file, pointer drag, controls, localized color and 640×640 PNG');

  await open('contact');
  await page.getByRole('textbox', { name: 'نام و نام خانوادگی' }).fill('آزمون مشاوره');
  await page.getByRole('textbox', { name: 'شماره تماس' }).fill('00000000000');
  await page.getByRole('textbox', { name: 'شرح درخواست' }).fill('درخواست آزمایشی برای گزارش آزمون');
  await page.getByRole('button', { name: 'ثبت درخواست در این مرورگر' }).click();
  await page.getByRole('status').waitFor();

  await open('admin');
  const requests = page.getByRole('button', { name: /درخواست‌ها و خروجی‌های دمو/ });
  await requests.click();
  await page.getByText('آزمون مشاوره (بدون نام سازمان)', { exact: false }).or(page.getByText(/آزمون مشاوره/)).first().waitFor();
  await page.getByText(/آزمون ویزارد/).first().waitFor();
  await page.getByText(/آزمون استودیو/).first().waitFor();
  await page.getByRole('combobox', { name: 'وضعیت درخواست' }).first().selectOption('reviewed');
  await page.reload();
  await requests.click();
  assert.equal(await page.getByRole('combobox', { name: 'وضعیت درخواست' }).first().inputValue(), 'reviewed');
  await page.getByRole('button', { name: /مدیریت محصولات/ }).click();
  await page.getByPlaceholder('مثلاً: فلاسک چرمی سفارشی').fill('محصول آزمایشی');
  await page.locator('main form button[type=submit]').click();
  const newRow = page.getByRole('row').filter({ hasText: 'محصول آزمایشی' });
  await newRow.getByTitle('ویرایش محصول').click();
  await page.getByPlaceholder('مثلاً: فلاسک چرمی سفارشی').fill('محصول ویرایش‌شده');
  await page.getByRole('button', { name: 'ذخیره تغییرات محصول' }).click();
  await page.getByRole('cell', { name: 'محصول ویرایش‌شده' }).waitFor();

  await page.getByRole('button', { name: 'مدیریت مجله و نمونه‌کارها' }).click();
  await page.getByPlaceholder('عنوان مقاله جدید...').fill('مقاله آزمایشی');
  await page.getByPlaceholder('خلاصه مقاله...').fill('خلاصه آزمایشی');
  await page.getByRole('textbox', { name: 'متن مقاله' }).fill('متن مقاله برای آزمون مرورگر');
  await page.getByRole('button', { name: 'افزودن مقاله به مجله' }).click();
  await page.getByRole('textbox', { name: 'عنوان پروژه' }).fill('نمونه کار آزمایشی');
  await page.getByRole('textbox', { name: 'توضیحات پروژه' }).fill('توضیح پروژه ارائه');
  await page.getByRole('button', { name: 'افزودن نمونه‌کار' }).click();
  await page.getByText('نمونه کار آزمایشی', { exact: true }).waitFor();
  await page.getByRole('button', { name: 'ویرایش پروژه' }).first().click();
  await page.getByRole('textbox', { name: 'عنوان پروژه' }).fill('نمونه کار ویرایش‌شده');
  await page.getByRole('button', { name: 'ذخیره پروژه' }).click();
  await page.getByRole('button', { name: 'ویرایش مقاله' }).first().click();
  await page.getByPlaceholder('عنوان مقاله جدید...').fill('مقاله ویرایش‌شده');
  await page.getByRole('button', { name: 'ذخیره مقاله' }).click();
  await open('portfolio');
  await page.getByText('نمونه کار ویرایش‌شده', { exact: true }).waitFor();
  await open('magazine');
  await page.getByText('مقاله ویرایش‌شده', { exact: true }).waitFor();
  await open('catalog');
  await page.getByText('محصول ویرایش‌شده', { exact: true }).waitFor();
  console.log('PASS persisted consultation, request status, products, articles and portfolio');

  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  captureErrors(mobile);
  for (const route of ['', 'catalog', 'wizard', 'studio', 'portfolio', 'magazine', 'about', 'contact', 'admin']) {
    await mobile.goto(`${base}/${route ? route + '/' : ''}`);
    const geometry = await mobile.evaluate(() => ({
      viewport: innerWidth, content: document.documentElement.scrollWidth, dir: document.documentElement.dir,
    }));
    assert.equal(geometry.dir, 'rtl', route);
    assert.ok(geometry.content <= geometry.viewport, JSON.stringify({ route, ...geometry }));
  }
  await mobile.goto(base + '/');
  await mobile.getByRole('button', { name: 'منوی اصلی' }).click();
  await mobile.getByRole('link', { name: 'کاتالوگ محصولات' }).click();
  await mobile.waitForURL('**/catalog/');
  assert.equal(await mobile.getByRole('button', { name: 'منوی اصلی' }).getAttribute('aria-expanded'), 'false');
  const missing = await page.request.get(`${base}/nonexistent/`);
  assert.equal(missing.status(), 404);
  assert.match(await missing.text(), /صفحه پیدا نشد/);
  assert.deepEqual(errors, []);
  console.log('PASS mobile 390px RTL routes, navigation and zero console/network errors');
} finally {
  await browser?.close();
  server.close();
}
