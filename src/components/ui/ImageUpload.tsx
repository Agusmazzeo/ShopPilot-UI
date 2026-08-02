import { useRef, useState } from 'react';
import { Upload, X, Loader2 } from 'lucide-react';
import { uploadService, UploadImageResult } from '@/services/upload.service';

interface ImageUploadProps {
  value?: string;
  onChange: (result: UploadImageResult | null) => void;
  label?: string;
  className?: string;
}

export function ImageUpload({ value, onChange, label = 'Upload Image', className = '' }: ImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError(null);
    setUploading(true);
    try {
      const result = await uploadService.uploadImage(file);
      onChange(result);
    } catch {
      setError('Upload failed. Please try again.');
    } finally {
      setUploading(false);
      // Reset input so the same file can be re-selected if needed
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange(null);
    setError(null);
  };

  return (
    <div className={className}>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileChange}
      />

      <div
        onClick={() => !uploading && inputRef.current?.click()}
        className={`
          relative flex items-center justify-center border-2 border-dashed rounded-lg
          transition-colors cursor-pointer select-none
          ${uploading ? 'cursor-not-allowed opacity-60' : 'hover:border-(--primary-blue) hover:bg-(--accent-light)'}
          ${value ? 'border-(--border-color) p-2 h-24 w-24' : 'border-(--border-color) p-6 w-full'}
        `}
      >
        {uploading ? (
          <div className="flex flex-col items-center gap-2">
            <Loader2 className="h-6 w-6 animate-spin text-(--primary-blue)" />
            <span className="text-xs text-(--text-medium)">Uploading...</span>
          </div>
        ) : value ? (
          <>
            <img
              src={value}
              alt="Preview"
              className="h-full w-full object-contain rounded"
            />
            <button
              type="button"
              onClick={handleClear}
              className="absolute -top-2 -right-2 bg-white border border-(--border-color) rounded-full p-0.5 shadow-sm hover:bg-red-50"
            >
              <X className="h-3 w-3 text-(--danger)" />
            </button>
          </>
        ) : (
          <div className="flex flex-col items-center gap-2 text-center">
            <Upload className="h-6 w-6 text-(--text-medium)" />
            <span className="text-sm text-(--text-medium)">{label}</span>
            <span className="text-xs text-(--text-medium)">JPG, PNG, GIF, WebP up to 10MB</span>
          </div>
        )}
      </div>

      {error && <p className="text-sm text-(--danger) mt-1">{error}</p>}
    </div>
  );
}
