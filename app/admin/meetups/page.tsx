import AdminRoute from '@/components/AdminRoute';
import AdminLayout from '@/components/AdminLayout';
import MeetupsManagement from '@/components/admin/MeetupsManagement';

export default function AdminMeetupsPage() {
  return (
    <AdminRoute>
      <AdminLayout>
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Meetups Management</h1>
            <p className="text-gray-600">Manage community meetups (Coming Soon).</p>
          </div>
          <MeetupsManagement />
        </div>
      </AdminLayout>
    </AdminRoute>
  );
}
