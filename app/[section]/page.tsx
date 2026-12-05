import { notFound } from 'next/navigation';
import App from '../../components/App';
import { sections } from '../../lib/routes';

export const dynamicParams = false;
export function generateStaticParams() { return sections.map(section => ({ section })); }

export default async function SectionPage({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  const match = sections.find(entry => entry === section);
  if (!match) notFound();
  return <App initialPage={match} />;
}
