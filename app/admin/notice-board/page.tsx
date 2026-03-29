import AdminRoute from '../../../components/AdminRoute';
import AdminLayout from '../../../components/AdminLayout';
import NoticeBoardManagement from '../../../components/admin/NoticeBoardManagement';

export default function AdminNoticeBoardPage() {
  return (
    <AdminRoute>
      <AdminLayout>
        <NoticeBoardManagement />
      </AdminLayout>
    </AdminRoute>
  );
}
