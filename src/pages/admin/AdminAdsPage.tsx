import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  Edit3,
  Eye,
  Megaphone,
  MousePointerClick,
  Pause,
  Play,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { AdBanner } from '../../components/AdBanner';
import { ImageUploaderField } from '../../components/admin/ImageUploaderField';
import { useApp } from '../../context/AppContext';
import type { AdItem, AdSlot, AdStyle } from '../../types/content';
import { formatNumber, generateId } from '../../utils/format';

const SLOT_LABELS: Record<AdSlot, string> = {
  'top-announcement': 'แถบประกาศบนสุด (Top Bar)',
  'home-hero-banner': 'แบนเนอร์เด่นหน้าแรก (Hero Banner)',
  'home-mid-leaderboard': 'แบนเนอร์กลางหน้าแรก (Leaderboard)',
  'sidebar-card': 'การ์ดแถบข้าง (Sidebar Card)',
  'article-inline': 'แบนเนอร์แทรกในบทความ (Article Inline)',
};

function createEmptyAd(): AdItem {
  const now = new Date().toISOString();
  return {
    id: generateId('ad'),
    title: '',
    subtitle: '',
    badgeText: 'โฆษณา',
    ctaText: 'ดูรายละเอียด',
    targetUrl: '',
    slot: 'home-mid-leaderboard',
    style: 'sky-gradient',
    imageUrl: '',
    active: true,
    priority: 1,
    clicks: 0,
    impressions: 0,
    createdAt: now,
    updatedAt: now,
  };
}

export const AdminAdsPage: React.FC = () => {
  const { db, upsertAd, deleteAd, updateSettings, notify } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const [slotFilter, setSlotFilter] = useState<string>('all');
  const [editing, setEditing] = useState<AdItem | null>(null);

  useEffect(() => {
    if (searchParams.get('new') === '1') {
      setEditing(createEmptyAd());
      setSearchParams({});
    }
  }, [searchParams, setSearchParams]);

  const filtered = db.ads.filter((a) => slotFilter === 'all' || a.slot === slotFilter);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    if (!editing.title.trim()) {
      notify('กรุณากรอกหัวข้อโฆษณา', 'error');
      return;
    }
    upsertAd({ ...editing, updatedAt: new Date().toISOString() });
    setEditing(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold text-slate-900 dark:text-white">
            <Megaphone className="h-6 w-6 text-sky-500" />
            จัดการโฆษณา &amp; แบนเนอร์ประชาสัมพันธ์ ({db.ads.length})
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            ออกแบบแบนเนอร์เลือกตำแหน่งแสดงผล ตั้งเวลาเริ่ม-สิ้นสุด เปิด/ปิดการแสดงผล และดูพรีวิวสดทันที
          </p>
        </div>

        <div className="flex items-center gap-2">
          <label className="inline-flex items-center gap-2 rounded-xl border border-sky-200 bg-white px-3.5 py-2 text-xs font-bold dark:border-sky-800 dark:bg-[#0D1E3B]">
            <input
              type="checkbox"
              checked={db.settings.enableAds}
              onChange={(e) => updateSettings({ enableAds: e.target.checked })}
              className="h-4 w-4 accent-sky-500"
            />
            เปิดแสดงโฆษณาทั้งเว็บ
          </label>
          <button
            type="button"
            onClick={() => setEditing(createEmptyAd())}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-blue-700 px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-sky-500/20"
          >
            <Plus className="h-4 w-4" />
            สร้างโฆษณาใหม่
          </button>
        </div>
      </div>

      {/* Slot Filter Chips */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setSlotFilter('all')}
          className={`rounded-full px-3.5 py-1.5 text-xs font-bold ${
            slotFilter === 'all'
              ? 'bg-blue-700 text-white dark:bg-sky-500 dark:text-slate-950'
              : 'bg-white border border-sky-100 text-slate-600 dark:border-sky-900 dark:bg-[#0D1E3B] dark:text-slate-300'
          }`}
        >
          ทุกตำแหน่ง ({db.ads.length})
        </button>
        {(Object.keys(SLOT_LABELS) as AdSlot[]).map((slot) => (
          <button
            key={slot}
            type="button"
            onClick={() => setSlotFilter(slot)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-bold ${
              slotFilter === slot
                ? 'bg-blue-700 text-white dark:bg-sky-500 dark:text-slate-950'
                : 'bg-white border border-sky-100 text-slate-600 dark:border-sky-900 dark:bg-[#0D1E3B] dark:text-slate-300'
            }`}
          >
            {SLOT_LABELS[slot]}
          </button>
        ))}
      </div>

      {/* Ad Cards */}
      <div className="space-y-4">
        {filtered.length === 0 && (
          <div className="rounded-2xl border border-dashed border-sky-200 bg-white py-12 text-center text-xs text-slate-500 dark:border-sky-800 dark:bg-[#0D1E3B] dark:text-slate-400">
            ยังไม่มีโฆษณาหรือแบนเนอร์ — กดปุ่ม &ldquo;สร้างโฆษณาใหม่&rdquo; ด้านบนเพื่อออกแบบแบนเนอร์แรก
          </div>
        )}
        {filtered.map((ad) => (
          <div
            key={ad.id}
            className="rounded-2xl border border-sky-100 bg-white p-5 shadow-xs dark:border-sky-900/70 dark:bg-[#0D1E3B]"
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                      ad.active
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                        : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                    }`}
                  >
                    {ad.active ? 'กำลังแสดงผล' : 'หยุดชั่วคราว'}
                  </span>
                  <span className="rounded-md bg-sky-100 px-2 py-0.5 text-[11px] font-bold text-blue-700 dark:bg-sky-900/70 dark:text-sky-300">
                    {SLOT_LABELS[ad.slot]}
                  </span>
                  <span className="font-mono text-[11px] text-slate-400">Style: {ad.style}</span>
                </div>
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white">{ad.title}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">{ad.subtitle}</p>
                <div className="flex flex-wrap items-center gap-4 pt-1 font-mono text-[11px] text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <MousePointerClick className="h-3.5 w-3.5 text-sky-500" />
                    {formatNumber(ad.clicks)} คลิก
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Eye className="h-3.5 w-3.5 text-blue-500" />
                    {formatNumber(ad.impressions)} การมองเห็น
                  </span>
                  <span>ปลายทาง: {ad.targetUrl}</span>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => upsertAd({ ...ad, active: !ad.active })}
                  title={ad.active ? 'หยุดแสดงชั่วคราว' : 'เปิดแสดงผล'}
                  className="rounded-xl border border-sky-200 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-sky-50 dark:border-sky-800 dark:text-slate-200"
                >
                  {ad.active ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 text-emerald-500" />}
                </button>
                <button
                  type="button"
                  onClick={() => setEditing({ ...ad })}
                  className="rounded-xl border border-sky-200 p-2 text-blue-700 hover:bg-sky-50 dark:border-sky-800 dark:text-sky-300"
                >
                  <Edit3 className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm(`ยืนยันการลบโฆษณา "${ad.title}"?`)) deleteAd(ad.id);
                  }}
                  className="rounded-xl border border-rose-200 p-2 text-rose-500 hover:bg-rose-50 dark:border-rose-900"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* AD BANNER DESIGNER MODAL WITH LIVE PREVIEW */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-950/60 p-4 py-8 backdrop-blur-sm">
          <form
            onSubmit={handleSave}
            className="w-full max-w-4xl overflow-hidden rounded-3xl border border-sky-200 bg-white shadow-2xl dark:border-sky-800 dark:bg-[#0D1E3B]"
          >
            <div className="flex items-center justify-between border-b border-sky-100 bg-sky-50/70 px-6 py-4 dark:border-sky-900/70 dark:bg-[#09162E]">
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                ออกแบบแบนเนอร์โฆษณา (พร้อมพรีวิวสด)
              </h2>
              <button type="button" onClick={() => setEditing(null)} className="rounded-lg p-1.5 text-slate-400">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-5 p-6">
              {/* LIVE PREVIEW BOX */}
              <div className="space-y-2 rounded-2xl border border-sky-200 bg-sky-50/50 p-4 dark:border-sky-800 dark:bg-[#08152C]">
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-sky-600 dark:text-sky-400">
                  ตัวอย่างการแสดงผลจริง (Live Preview — {SLOT_LABELS[editing.slot]})
                </div>
                <div className={editing.slot === 'sidebar-card' ? 'max-w-xs' : 'w-full'}>
                  <AdBanner slot={editing.slot} previewAd={editing} />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-bold">ตำแหน่งแสดงผล (Slot)</label>
                  <select
                    value={editing.slot}
                    onChange={(e) => setEditing({ ...editing, slot: e.target.value as AdSlot })}
                    className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3 py-2 text-xs dark:border-sky-800 dark:bg-[#08152C]"
                  >
                    {(Object.keys(SLOT_LABELS) as AdSlot[]).map((slot) => (
                      <option key={slot} value={slot}>
                        {SLOT_LABELS[slot]}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold">สไตล์แบนเนอร์</label>
                  <select
                    value={editing.style}
                    onChange={(e) => setEditing({ ...editing, style: e.target.value as AdStyle })}
                    className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3 py-2 text-xs dark:border-sky-800 dark:bg-[#08152C]"
                  >
                    <option value="image-clean">รูปภาพเต็มใบ (ไม่มีข้อความทับ — เหมาะกับภาพกราฟิก)</option>
                    <option value="image">รูปภาพพร้อมข้อความทับ + ปุ่มกด</option>
                    <option value="sky-gradient">Sky Blue Gradient (ฟ้า-น้ำเงิน)</option>
                    <option value="royal-gradient">Royal Navy Gradient (น้ำเงินเข้ม)</option>
                    <option value="ice-glass">Ice White Glass (ขาว-ฟ้าใส)</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold">ลำดับความสำคัญ (1 = สูงสุด)</label>
                  <input
                    type="number"
                    min={1}
                    max={99}
                    value={editing.priority}
                    onChange={(e) => setEditing({ ...editing, priority: Number(e.target.value) || 1 })}
                    className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3 py-2 font-mono text-xs dark:border-sky-800 dark:bg-[#08152C]"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold">หัวข้อโฆษณา *</label>
                <input
                  type="text"
                  required
                  value={editing.title}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                  className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3.5 py-2.5 text-sm dark:border-sky-800 dark:bg-[#08152C]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold">ข้อความคำอธิบาย</label>
                <textarea
                  rows={2}
                  value={editing.subtitle}
                  onChange={(e) => setEditing({ ...editing, subtitle: e.target.value })}
                  className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3.5 py-2 text-sm dark:border-sky-800 dark:bg-[#08152C]"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-bold">ป้าย Badge</label>
                  <input
                    type="text"
                    value={editing.badgeText}
                    onChange={(e) => setEditing({ ...editing, badgeText: e.target.value })}
                    placeholder="โฆษณา / โปรโมท"
                    className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3 py-2 text-xs dark:border-sky-800 dark:bg-[#08152C]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold">ข้อความปุ่ม (CTA)</label>
                  <input
                    type="text"
                    value={editing.ctaText}
                    onChange={(e) => setEditing({ ...editing, ctaText: e.target.value })}
                    placeholder="ดูรายละเอียด"
                    className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3 py-2 text-xs dark:border-sky-800 dark:bg-[#08152C]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold">ลิงก์ปลายทาง (URL หรือ #/route)</label>
                  <input
                    type="text"
                    value={editing.targetUrl}
                    onChange={(e) => setEditing({ ...editing, targetUrl: e.target.value })}
                    placeholder="https://... หรือ #/mods"
                    className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3 py-2 text-xs dark:border-sky-800 dark:bg-[#08152C]"
                  />
                </div>
              </div>

              {(editing.style === 'image' || editing.style === 'image-clean') && (
                <ImageUploaderField
                  label="รูปภาพแบนเนอร์โฆษณา"
                  value={editing.imageUrl || ''}
                  onChange={(url) => setEditing({ ...editing, imageUrl: url })}
                  folder="ads"
                />
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-bold">เริ่มแสดงตั้งแต่วันที่ (ไม่บังคับ)</label>
                  <input
                    type="date"
                    value={editing.startDate || ''}
                    onChange={(e) => setEditing({ ...editing, startDate: e.target.value || undefined })}
                    className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3 py-2 text-xs dark:border-sky-800 dark:bg-[#08152C]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold">สิ้นสุดวันที่ (ไม่บังคับ)</label>
                  <input
                    type="date"
                    value={editing.endDate || ''}
                    onChange={(e) => setEditing({ ...editing, endDate: e.target.value || undefined })}
                    className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3 py-2 text-xs dark:border-sky-800 dark:bg-[#08152C]"
                  />
                </div>
                <div className="flex items-end pb-2">
                  <label className="inline-flex items-center gap-2 text-xs font-bold">
                    <input
                      type="checkbox"
                      checked={editing.active}
                      onChange={(e) => setEditing({ ...editing, active: e.target.checked })}
                      className="h-4 w-4 accent-sky-500"
                    />
                    เปิดแสดงโฆษณานี้ทันที
                  </label>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 border-t border-sky-100 bg-sky-50/60 px-6 py-4 dark:border-sky-900/70 dark:bg-[#09162E]">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-xl border border-sky-200 px-4 py-2 text-xs font-bold text-slate-600 dark:border-sky-800 dark:text-slate-300"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-sky-500 to-blue-700 px-6 py-2 text-xs font-bold text-white shadow-md"
              >
                <CheckCircle2 className="h-4 w-4" />
                บันทึกแบนเนอร์โฆษณา
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
