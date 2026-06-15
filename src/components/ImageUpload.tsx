import { UploadCloud } from 'lucide-react';

interface ImageUploadProps {
  label?: string;
  imageFile: File | null;
  previewUrl: string | null;
  onChange: (file: File | null) => void;
}

export default function ImageUpload({ label = "Image Upload (S3)", imageFile, previewUrl, onChange }: ImageUploadProps) {
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onChange(e.target.files[0]);
    }
  };

  return (
    <div>
      <label className="block text-sm font-semibold text-[#1D3D33] mb-1">{label}</label>
      <div className="relative border-2 border-dashed border-[#1D3D33]/30 rounded-xl bg-[#F6F3E6] hover:bg-[#F6F3E6]/80 transition-colors flex flex-col items-center justify-center p-4 min-h-[100px]">
        <input 
          type="file" 
          accept="image/*" 
          onChange={handleFileChange}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        />
        {imageFile ? (
          <div className="text-center">
            <p className="text-sm font-bold text-[#1D3D33] truncate max-w-[200px]">{imageFile.name}</p>
            <p className="text-xs text-gray-500 mt-1">Ready to upload</p>
          </div>
        ) : previewUrl ? (
          <div className="flex items-center space-x-3">
            <img src={previewUrl} className="w-12 h-12 rounded object-cover shadow" />
            <div className="text-sm text-gray-500">
              <p className="font-bold text-[#1D3D33]">Current Image</p>
              <p className="text-xs">Click or drag to replace</p>
            </div>
          </div>
        ) : (
          <div className="text-center text-gray-500">
            <UploadCloud className="mx-auto mb-2 text-[#1D3D33]" size={24} />
            <p className="text-sm font-medium">Click to upload or drag and drop</p>
          </div>
        )}
      </div>
    </div>
  );
}
