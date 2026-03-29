import NoticeBoardDetailClient from '../../../components/NoticeBoardDetailClient';

export default function NoticeBoardDetailPage({ params }: { params: { id: string } }) {
  return <NoticeBoardDetailClient noticeId={params.id} />;
}
