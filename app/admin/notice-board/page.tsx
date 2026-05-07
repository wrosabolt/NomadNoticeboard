import AdminRoute from '../../../components/AdminRoute';
import AdminLayout from '../../../components/AdminLayout';
import NoticeBoardManagement from '../../../components/admin/NoticeBoardManagement';

export default function AdminNoticeBoardPage() {
  return (
    <AdminRoute>
      <AdminLayout>
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Notice Board Management</h1>
            <p className="text-gray-600">
              Manage every community post on the notice board &mdash; lost &amp; found, items for sale, services,
              accommodation swaps, and general notices. Search, filter by city or country, and remove anything
              that doesn&apos;t belong.
            </p>
          </div>
          <NoticeBoardManagement />
        </div>
      </AdminLayout>
    </AdminRoute>
  );
}
