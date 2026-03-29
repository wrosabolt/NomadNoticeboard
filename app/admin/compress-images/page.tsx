import AdminLayout from '../../../components/AdminLayout';
import ImageCompressor from '../../../components/admin/ImageCompressor';

export default function CompressImagesPage() {
  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 mb-2">
            Image Compression Tool
          </h1>
          <p className="text-gray-400">
            Compress existing location images to optimize mobile performance
          </p>
        </div>

        <ImageCompressor />
      </div>
    </AdminLayout>
  );
}
