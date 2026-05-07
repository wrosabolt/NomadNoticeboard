import AdminRoute from '@/components/AdminRoute';
import AdminLayout from '@/components/AdminLayout';
import MeetupsManagement from '@/components/admin/MeetupsManagement';

export default function AdminMeetupsPage() {
  return (
    <AdminRoute>
      <AdminLayout>
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Meetups</h1>
            <p className="text-gray-600">Now part of Events Management.</p>
          </div>
          <MeetupsManagement />
        </div>
      </AdminLayout>
    </AdminRoute>
  );
}
