import AdminRoute from '@/components/AdminRoute';
import AdminLayout from '@/components/AdminLayout';
import RecentActivity from '@/components/admin/RecentActivity';

export const metadata = {
  title: 'Recent Activity - Admin - Nomad Notice Board',
};

export default function AdminRecentActivityPage() {
  return (
    <AdminRoute>
      <AdminLayout>
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Recent Activity</h1>
            <p className="text-gray-600">
              Everything created in the last 7 days &mdash; locations, notices, and events all in one feed,
              newest first. Useful for spotting trends, catching spam, or just seeing what&apos;s happening
              on the platform.
            </p>
          </div>
          <RecentActivity />
        </div>
      </AdminLayout>
    </AdminRoute>
  );
}
