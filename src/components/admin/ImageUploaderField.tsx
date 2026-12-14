import React, { useRef, useState } from 'react';
import { Image as ImageIcon, Loader2, Upload, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { compressImageFile } from '../../utils/crypto';
import { formatBytes, resolveAssetUrl, slugify } from '../../utils/format';

interface ImageUploaderFieldProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
  folder?: string;
}

const PRESET_IMAGES = [
  { label: 'Observatory Hero', url: './images/hero-astralia.jpg' },
  { label: 'Prism UI', url: './images/mod-prism-ui.jpg' },
  { label: 'Aurora Shaders', url: './images/mod-aurora-shaders.jpg' },
  { label: 'StarForge Core', url: './images/mod-starforge-core.jpg' },
  { label: 'Cloud Sync', url: './images/article-cloud-sync.jpg' },
  { label: 'Promo Banner', url: './images/banner-astralia-promo.jpg' },
];

export const ImageUploaderField: React.FC<ImageUploaderFieldProps> = ({
  label,
  value,
  onChange,
  folder = 'images',
}) => {
  const { db, addPendingUpload, notify } = useApp();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [processing, setProcessing] = useState(false);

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
      const baseName = slugify(file.name.replace(/\.[^.]+$/, ''));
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

      // Use Data URL for immediate crisp local preview (and also works offline/localStorage);
      // Admin can swap to relative `./uploads/...` path once committed or keep compressed webp!
      onChange(compressed.dataUrl);
      notify(`บีบอัดและคิวรูปภาพ ${fileName} (${formatBytes(compressed.sizeBytes)}) พร้อมอัพโหลดขึ้น GitHub แล้ว`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'ไม่สามารถประมวลผลรูปภาพได้', 'error');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">{label}</label>
      <div className="flex flex-col gap-3 sm:flex-row">
        {/* Thumbnail Preview */}
        <div className="relative flex h-28 w-full shrink-0 items-center justify-center overflow-hidden rounded-xl border border-sky-200 bg-sky-50/50 sm:w-44 dark:border-sky-800 dark:bg-[#08152C]">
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
            <ImageIcon className="h-7 w-7 text-sky-300 dark:text-sky-700" />
          )}
        </div>

        <div className="flex-1 space-y-2">
          <div className="flex gap-2">
            <input
              type="text"
              value={value}
              onChange={(e) => onChange(e.target.value)}
              placeholder="วาง URL รูปภาพ หรือกดปุ่มอัพโหลดไฟล์จากเครื่อง..."
              className="flex-1 rounded-xl border border-sky-200 bg-sky-50/40 px-3 py-2 text-xs text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none dark:border-sky-800 dark:bg-[#08152C] dark:text-white"
            />
            <button
              type="button"
              disabled={processing}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-sky-500 px-3.5 py-2 text-xs font-bold text-white hover:bg-sky-600 disabled:opacity-60"
            >
              {processing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
              อัพโหลดรูป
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

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-semibold text-slate-400">ภาพสำเร็จรูป:</span>
            {PRESET_IMAGES.map((p) => (
              <button
                key={p.url}
                type="button"
                onClick={() => onChange(p.url)}
                className={`rounded-md px-2 py-0.5 text-[11px] font-semibold transition ${
                  value === p.url
                    ? 'bg-blue-700 text-white dark:bg-sky-500 dark:text-slate-950'
                    : 'bg-sky-50 text-slate-600 hover:bg-sky-100 dark:bg-sky-950/60 dark:text-slate-300'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
