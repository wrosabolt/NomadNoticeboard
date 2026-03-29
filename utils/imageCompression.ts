const supportsWebP = (() => {
  if (typeof window === 'undefined') return false;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 1;
  return canvas.toDataURL('image/webp').indexOf('data:image/webp') === 0;
})();

export const compressImage = async (file: File, maxSizeMB: number = 0.8): Promise<File> => {
  if (typeof window === 'undefined') {
    return file;
  }

  if (file.size <= maxSizeMB * 1024 * 1024) {
    return file;
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onerror = () => reject(new Error('Failed to read file'));

    reader.onload = (event) => {
      if (!event.target?.result) {
        reject(new Error('Failed to read file'));
        return;
      }

      const img = new Image();

      img.onerror = () => reject(new Error('Failed to load image'));

      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;

          const maxDimension = 1600;
          if (width > height && width > maxDimension) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          } else if (height > maxDimension) {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }

          canvas.width = width;
          canvas.height = height;

          const ctx = canvas.getContext('2d', {
            alpha: false,
            willReadFrequently: false
          });
          if (!ctx) {
            reject(new Error('Failed to get canvas context'));
            return;
          }

          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';
          ctx.drawImage(img, 0, 0, width, height);

          const outputFormat = supportsWebP ? 'image/webp' : 'image/jpeg';
          const outputExtension = supportsWebP ? '.webp' : '.jpg';
          const initialQuality = supportsWebP ? 0.85 : 0.85;

          const compress = (quality: number) => {
            canvas.toBlob(
              (blob) => {
                if (!blob) {
                  reject(new Error('Failed to compress image'));
                  return;
                }

                const compressedFile = new File(
                  [blob],
                  file.name.replace(/\.[^.]+$/, outputExtension),
                  {
                    type: outputFormat,
                    lastModified: Date.now(),
                  }
                );

                if (compressedFile.size > maxSizeMB * 1024 * 1024 && quality > 0.3) {
                  compress(Math.max(0.3, quality - 0.05));
                } else {
                  resolve(compressedFile);
                }
              },
              outputFormat,
              quality
            );
          };

          compress(initialQuality);
        } catch (error) {
          reject(error);
        }
      };

      img.src = event.target.result as string;
    };

    reader.readAsDataURL(file);
  });
};
