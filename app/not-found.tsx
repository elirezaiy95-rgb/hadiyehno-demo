import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col items-start justify-center gap-5 p-6">
      <h1 className="text-3xl font-extrabold text-[#171717]">صفحه پیدا نشد</h1>
      <p className="text-[#394635]">این نشانی در دموی هدیه‌نو در دسترس نیست.</p>
      <Link href="/" className="rounded-xl bg-[#394635] px-5 py-3 font-bold text-white">بازگشت به صفحه اصلی</Link>
    </main>
  );
}
