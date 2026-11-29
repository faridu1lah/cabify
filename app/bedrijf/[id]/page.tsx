import { TenantDetailPage } from '@/features/platform/tenant-detail-page';
export const metadata = { title: 'Mijn bedrijf' };
export default function CompanyPage({ params }: { params: Promise<{ id: string }> }) {
  return <TenantDetailPage params={params} company />;
}
