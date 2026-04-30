import EventsClient from '../../components/EventsClient';

export const metadata = {
  title: 'Events & Meetups - Nomad Notice Board',
  description: 'Upcoming online meetups, in-person meetups, and local events for the digital nomad community worldwide.',
};

export default function EventsPage() {
  return <EventsClient />;
}
