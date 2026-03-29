import AdminRoute from '@/components/AdminRoute';
import AdminLayout from '@/components/AdminLayout';
import NoticesManagement from '@/components/admin/NoticesManagement';

export default function AdminNoticesPage() {
  return (
    <AdminRoute>
      <AdminLayout>
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Notices Management</h1>
            <p className="text-gray-600">View and moderate all notices posted on the platform.</p>
          </div>
          <NoticesManagement />
        </div>
      </AdminLayout>
    </AdminRoute>
  );
}
