import AdminRoute from '@/components/AdminRoute';
import AdminLayout from '@/components/AdminLayout';
import EventsManagement from '@/components/admin/EventsManagement';

export default function AdminEventsPage() {
  return (
    <AdminRoute>
      <AdminLayout>
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Events Management</h1>
            <p className="text-gray-600">
              Manage every event hosted by the community &mdash; online meetups, in-person meetups, and local events. Filter by type, search, and remove anything that doesn&apos;t belong.
            </p>
          </div>
          <EventsManagement />
        </div>
      </AdminLayout>
    </AdminRoute>
  );
}
