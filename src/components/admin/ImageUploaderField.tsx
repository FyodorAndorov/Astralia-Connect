import React, { useRef, useState } from 'react';
import { ClipboardPaste, Image as ImageIcon, Loader2, Upload, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { compressImageFile } from '../../utils/crypto';
import { formatBytes, resolveAssetUrl, slugify } from '../../utils/format';

interface ImageUploaderFieldProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
  folder?: string;
}

export const ImageUploaderField: React.FC<ImageUploaderFieldProps> = ({
  label,
  value,
  onChange,
  folder = 'images',
}) => {
  const { db, addPendingUpload, notify } = useApp();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [processing, setProcessing] = useState(false);
  const [dragging, setDragging] = useState(false);

  const handleFile = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      notify('กรุณาเลือกไฟล์รูปภาพเท่านั้น (.jpg, .png, .webp)', 'error');
      return;
    }
    setProcessing(true);
    try {
      const compressed = await compressImageFile(file);
      const ext = compressed.mimeType.includes('png')
        ? 'png'
        : compressed.mimeType.includes('webp')
          ? 'webp'
          : 'jpg';
      const baseName = slugify((file.name || 'image').replace(/\.[^.]+$/, ''));
      const fileName = `${baseName}-${Date.now().toString(36)}.${ext}`;
      const uploadRoot = (db.settings.githubUploadPath || 'public/uploads').replace(/^\/|\/$/g, '');
      const repoPath = `${uploadRoot}/${folder}/${fileName}`;

      addPendingUpload({
        path: repoPath,
        fileName,
        base64Content: compressed.base64,
        mimeType: compressed.mimeType,
        sizeBytes: compressed.sizeBytes,
        previewDataUrl: compressed.dataUrl,
        publicRelativeUrl: `./uploads/${folder}/${fileName}`,
      });

      onChange(compressed.dataUrl);
      notify(`อัพโหลดรูปภาพ ${fileName} (${formatBytes(compressed.sizeBytes)}) เรียบร้อยแล้ว`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'ไม่สามารถประมวลผลรูปภาพได้', 'error');
    } finally {
      setProcessing(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    const items = e.clipboardData?.items;
    if (!items) return;
    for (const item of items) {
      if (item.type.startsWith('image/')) {
        const file = item.getAsFile();
        if (file) {
          e.preventDefault();
          handleFile(file);
          return;
        }
      }
    }
  };

  return (
    <div className="space-y-2" onPaste={handlePaste}>
      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">{label}</label>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={`flex flex-col gap-3 rounded-2xl border p-3 transition sm:flex-row ${
          dragging
            ? 'border-sky-500 bg-sky-50 dark:bg-sky-950/50'
            : 'border-sky-200/80 bg-sky-50/30 dark:border-sky-800/80 dark:bg-[#08152C]/70'
        }`}
      >
        {/* Thumbnail Preview */}
        <div className="relative flex h-28 w-full shrink-0 items-center justify-center overflow-hidden rounded-xl border border-sky-200 bg-white sm:w-44 dark:border-sky-800 dark:bg-[#0D1E3B]">
          {value ? (
            <>
              <img src={resolveAssetUrl(value)} alt="Preview" className="h-full w-full object-cover" />
              <button
                type="button"
                onClick={() => onChange('')}
                className="absolute right-1.5 top-1.5 rounded-full bg-slate-900/75 p-1 text-white hover:bg-slate-900"
                title="ลบรูปภาพ"
              >
                <X className="h-3 w-3" />
              </button>
            </>
          ) : (
            <div className="flex flex-col items-center gap-1 text-center text-[11px] text-slate-400">
              <ImageIcon className="h-6 w-6 text-sky-300 dark:text-sky-700" />
              <span>ลากรูปมาวางที่นี่</span>
            </div>
          )}
        </div>

        <div className="flex flex-1 flex-col justify-center space-y-2">
          <div className="flex gap-2">
            <input
              type="text"
              value={value}
              onChange={(e) => onChange(e.target.value)}
              placeholder="วางลิงก์รูปภาพ URL, กด Ctrl+V วางภาพ หรืออัพโหลดจากเครื่อง..."
              className="flex-1 rounded-xl border border-sky-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-sky-500 focus:outline-none dark:border-sky-800 dark:bg-[#0D1E3B] dark:text-white"
            />
            <button
              type="button"
              disabled={processing}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-sky-500 px-3.5 py-2 text-xs font-bold text-white hover:bg-sky-600 disabled:opacity-60"
            >
              {processing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
              เลือกรูป
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleFile(file);
                e.target.value = '';
              }}
            />
          </div>
          <p className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
            <ClipboardPaste className="h-3.5 w-3.5 shrink-0 text-sky-500" />
            รองรับลากไฟล์มาวาง, กด Ctrl+V เพื่อวางภาพที่แคปไว้ หรือใส่ URL รูปภาพ (ระบบย่อขนาดให้อัตโนมัติ)
          </p>
        </div>
      </div>
    </div>
  );
};
