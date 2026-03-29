import AdminRoute from '@/components/AdminRoute';
import AdminLayout from '@/components/AdminLayout';
import OverviewStats from '@/components/admin/OverviewStats';

export default function AdminDashboardPage() {
  return (
    <AdminRoute>
      <AdminLayout>
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Dashboard Overview</h1>
            <p className="text-gray-600">Welcome to your admin dashboard. Here's a summary of your platform.</p>
          </div>
          <OverviewStats />
        </div>
      </AdminLayout>
    </AdminRoute>
  );
}
