import AdminRoute from '@/components/AdminRoute';
import AdminLayout from '@/components/AdminLayout';
import UsersManagement from '@/components/admin/UsersManagement';

export default function AdminUsersPage() {
  return (
    <AdminRoute>
      <AdminLayout>
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">User Management</h1>
            <p className="text-gray-600">Manage users and their admin permissions.</p>
          </div>
          <UsersManagement />
        </div>
      </AdminLayout>
    </AdminRoute>
  );
}
