import NoticeDetailClient from '../../../components/NoticeDetailClient';

export default function NoticeDetailPage({ params }: { params: { id: string } }) {
  return <NoticeDetailClient noticeId={params.id} />;
}
