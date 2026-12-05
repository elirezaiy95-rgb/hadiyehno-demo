import '@fontsource-variable/vazirmatn';
import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: { default: 'هدیه‌نو | استودیو هدایای سازمانی', template: '%s | هدیه‌نو' },
  description: 'دموی تعاملی انتخاب و شخصی‌سازی هدایای سازمانی هدیه‌نو',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="fa" dir="rtl"><body>{children}</body></html>;
}
