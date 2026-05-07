'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { Users, MapPin, StickyNote, Calendar, TrendingUp } from 'lucide-react';

interface Stats {
  totalUsers: number;
  totalLocations: number;
  totalNotices: number;
  totalEvents: number;
  recentActivity: number;
}

export default function OverviewStats() {
  const router = useRouter();
  const [stats, setStats] = useState<Stats>({
    totalUsers: 0,
    totalLocations: 0,
    totalNotices: 0,
    totalEvents: 0,
    recentActivity: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      // Counts from the live tables. Notice the count for "Notices" pulls from
      // notice_board (the post-it board users actually post to), not the
      // legacy notices table. Events count includes all three event types
      // (online_meetup / in_person_meetup / local_event).
      const [usersRes, locationsRes, noticeBoardRes, eventsRes] = await Promise.all([
        supabase.from('profiles').select('id', { count: 'exact', head: true }),
        supabase.from('locations').select('id', { count: 'exact', head: true }).eq('is_active', true),
        supabase.from('notice_board').select('id', { count: 'exact', head: true }).eq('is_active', true),
        supabase.from('events').select('id', { count: 'exact', head: true }).eq('is_active', true),
      ]);

      // Recent activity (last 7 days) across notice_board + events + locations
      // - the three things users actively create.
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
      const sevenDaysAgoIso = sevenDaysAgo.toISOString();

      const [recentNotices, recentEvents, recentLocations] = await Promise.all([
        supabase
          .from('notice_board')
          .select('id', { count: 'exact', head: true })
          .gte('created_at', sevenDaysAgoIso),
        supabase
          .from('events')
          .select('id', { count: 'exact', head: true })
          .gte('created_at', sevenDaysAgoIso),
        supabase
          .from('locations')
          .select('id', { count: 'exact', head: true })
          .gte('created_at', sevenDaysAgoIso),
      ]);

      setStats({
        totalUsers: usersRes.count || 0,
        totalLocations: locationsRes.count || 0,
        totalNotices: noticeBoardRes.count || 0,
        totalEvents: eventsRes.count || 0,
        recentActivity:
          (recentNotices.count || 0) + (recentEvents.count || 0) + (recentLocations.count || 0),
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    {
      name: 'Total Users',
      value: stats.totalUsers,
      icon: Users,
      color: 'bg-blue-500',
      textColor: 'text-blue-600',
      bgColor: 'bg-blue-50',
      link: '/admin/users',
    },
    {
      name: 'Locations',
      value: stats.totalLocations,
      icon: MapPin,
      color: 'bg-green-500',
      textColor: 'text-green-600',
      bgColor: 'bg-green-50',
      link: '/admin/locations',
    },
    {
      name: 'Notices',
      value: stats.totalNotices,
      icon: StickyNote,
      color: 'bg-yellow-500',
      textColor: 'text-yellow-600',
      bgColor: 'bg-yellow-50',
      link: '/admin/notice-board',
    },
    {
      name: 'Events',
      value: stats.totalEvents,
      icon: Calendar,
      color: 'bg-emerald-500',
      textColor: 'text-emerald-600',
      bgColor: 'bg-emerald-50',
      link: '/admin/events',
    },
    {
      name: 'Recent Activity (7d)',
      value: stats.recentActivity,
      icon: TrendingUp,
      color: 'bg-teal-500',
      textColor: 'text-teal-600',
      bgColor: 'bg-teal-50',
      link: '/admin/recent-activity',
    },
  ];

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 animate-pulse">
            <div className="h-12 w-12 bg-gray-200 rounded-lg mb-4"></div>
            <div className="h-4 bg-gray-200 rounded w-24 mb-2"></div>
            <div className="h-8 bg-gray-200 rounded w-16"></div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {statCards.map((stat) => {
        const Icon = stat.icon;
        const handleClick = () => {
          if (stat.link) {
            router.push(stat.link);
          }
        };

        return (
          <button
            key={stat.name}
            onClick={handleClick}
            disabled={!stat.link}
            className={`bg-white rounded-xl shadow-sm border border-gray-200 p-4 text-left transition-all ${
              stat.link
                ? 'hover:shadow-md hover:scale-105 cursor-pointer active:scale-100'
                : 'cursor-default'
            }`}
          >
            <div className="flex items-center gap-4">
              <div className={`${stat.bgColor} w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0`}>
                <Icon className={stat.textColor} size={24} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-gray-600 mb-0.5">{stat.name}</p>
                <p className="text-2xl font-bold text-gray-900">{stat.value.toLocaleString()}</p>
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}
