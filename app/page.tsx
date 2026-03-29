import WelcomeClient from '../components/WelcomeClient';

export const metadata = {
  title: 'Nomad Notice Board - What are we doing today?',
  description: 'Find cool nomad suggestions or add your own discoveries to help fellow digital nomads worldwide.',
};

export default function Home() {
  return <WelcomeClient />;
}
