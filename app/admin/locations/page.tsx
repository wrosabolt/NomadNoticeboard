import AdminRoute from '@/components/AdminRoute';
import AdminLayout from '@/components/AdminLayout';
import LocationsManagement from '@/components/admin/LocationsManagement';

export default function AdminLocationsPage() {
  return (
    <AdminRoute>
      <AdminLayout>
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Locations Management</h1>
            <p className="text-gray-600">View and manage all locations on the platform.</p>
          </div>
          <LocationsManagement />
        </div>
      </AdminLayout>
    </AdminRoute>
  );
}
