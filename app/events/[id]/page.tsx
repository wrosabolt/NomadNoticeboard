import EventDetailClient from '../../../components/EventDetailClient';

interface PageProps {
  params: { id: string };
}

export const metadata = {
  title: 'Event Details - Nomad Notice Board',
};

export default function EventDetailPage({ params }: PageProps) {
  return <EventDetailClient eventId={params.id} />;
}
