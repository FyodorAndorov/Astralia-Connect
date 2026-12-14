import React, { useState } from 'react';
import {
  Activity,
  Compass,
  Edit3,
  FilePlus2,
  HelpCircle,
  Megaphone,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { ImageUploaderField } from '../../components/admin/ImageUploaderField';
import { MarkdownEditor } from '../../components/admin/MarkdownEditor';
import { useApp } from '../../context/AppContext';
import type {
  CommunityResource,
  CustomAnnouncement,
  CustomSectionItem,
  FaqItem,
  ServiceStatusItem,
} from '../../types/content';
import { generateId, slugify } from '../../utils/format';

export const AdminHubPage: React.FC = () => {
  const {
    db,
    upsertAnnouncement,
    deleteAnnouncement,
    upsertResource,
    deleteResource,
    upsertFaq,
    deleteFaq,
    upsertStatus,
    deleteStatus,
    upsertCustomSection,
    deleteCustomSection,
  } = useApp();

  const [tab, setTab] = useState<'custom' | 'announcements' | 'resources' | 'faqs' | 'statuses'>('custom');
  const [editSec, setEditSec] = useState<CustomSectionItem | null>(null);
  const [editAnn, setEditAnn] = useState<CustomAnnouncement | null>(null);
  const [editRes, setEditRes] = useState<CommunityResource | null>(null);
  const [editFaq, setEditFaq] = useState<FaqItem | null>(null);
  const [editStatus, setEditStatus] = useState<ServiceStatusItem | null>(null);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-extrabold text-slate-900 dark:text-white">
          <Compass className="h-6 w-6 text-sky-500" />
          จัดการเนื้อหาอื่นๆ, ประกาศ, FAQ &amp; สถานะระบบ
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          ควบคุมทุกส่วนในหน้า &ldquo;อื่นๆ &amp; ชุมชน&rdquo; ให้ทันสมัยอยู่เสมอ
        </p>
      </div>

      {/* Section Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'custom', label: `เนื้อหาอิสระ/อื่นๆ (${(db.customSections || []).length})`, icon: FilePlus2 },
          { id: 'announcements', label: `ประกาศ (${db.announcements.length})`, icon: Megaphone },
          { id: 'resources', label: `ทรัพยากร/ลิงก์ (${db.resources.length})`, icon: Compass },
          { id: 'faqs', label: `คำถาม FAQ (${db.faqs.length})`, icon: HelpCircle },
          { id: 'statuses', label: `สถานะระบบ (${db.statuses.length})`, icon: Activity },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as typeof tab)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
                tab === t.id
                  ? 'bg-blue-700 text-white shadow-xs dark:bg-sky-500 dark:text-slate-950'
                  : 'border border-sky-200 bg-white text-slate-600 hover:bg-sky-50 dark:border-sky-800 dark:bg-[#0D1E3B] dark:text-slate-300'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* CUSTOM EXTRA SECTIONS TAB */}
      {tab === 'custom' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              สร้างหัวข้อหรือหน้าเนื้อหาอิสระใดก็ได้ เช่น กฎชุมชน, กิจกรรม, เกี่ยวกับเรา, แจกไฟล์เสริม หรือตารางอัพเดท
            </p>
            <button
              type="button"
              onClick={() =>
                setEditSec({
                  id: generateId('sec'),
                  slug: '',
                  title: '',
                  badge: 'ข้อมูลเพิ่มเติม',
                  summary: '',
                  content: '',
                  coverImage: '',
                  active: true,
                  updatedAt: new Date().toISOString().slice(0, 10),
                })
              }
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-sky-500 px-4 py-2 text-xs font-bold text-white"
            >
              <Plus className="h-4 w-4" /> เพิ่มเนื้อหาอิสระ
            </button>
          </div>

          {(db.customSections || []).length === 0 && (
            <div className="rounded-2xl border border-dashed border-sky-200 bg-white py-10 text-center text-xs text-slate-500 dark:border-sky-800 dark:bg-[#0D1E3B] dark:text-slate-400">
              ยังไม่มีเนื้อหาอิสระ — กด &ldquo;เพิ่มเนื้อหาอิสระ&rdquo; เพื่อสร้างหน้าหรือหัวข้อเพิ่มเติมตามต้องการ
            </div>
          )}

          {(db.customSections || []).map((sec) => (
            <div
              key={sec.id}
              className="flex items-start justify-between gap-4 rounded-2xl border border-sky-100 bg-white p-4 dark:border-sky-900/70 dark:bg-[#0D1E3B]"
            >
              <div>
                <div className="flex items-center gap-2 text-xs">
                  {sec.badge && (
                    <span className="rounded bg-sky-100 px-2 py-0.5 font-bold text-blue-700 dark:bg-sky-900/70 dark:text-sky-300">
                      {sec.badge}
                    </span>
                  )}
                  <span className="text-slate-400">{sec.updatedAt}</span>
                </div>
                <div className="mt-1 text-sm font-extrabold">{sec.title}</div>
                {sec.summary && <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{sec.summary}</p>}
              </div>
              <div className="flex gap-1">
                <button type="button" onClick={() => setEditSec({ ...sec })} className="p-2 text-blue-600 dark:text-sky-300">
                  <Edit3 className="h-4 w-4" />
                </button>
                <button type="button" onClick={() => deleteCustomSection(sec.id)} className="p-2 text-rose-500">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ANNOUNCEMENTS TAB */}
      {tab === 'announcements' && (
        <div className="space-y-3">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() =>
                setEditAnn({
                  id: generateId('ann'),
                  title: '',
                  body: '',
                  type: 'info',
                  date: new Date().toISOString().slice(0, 10),
                  pinned: false,
                  active: true,
                })
              }
              className="inline-flex items-center gap-1.5 rounded-xl bg-sky-500 px-4 py-2 text-xs font-bold text-white"
            >
              <Plus className="h-4 w-4" /> เพิ่มประกาศใหม่
            </button>
          </div>
          {db.announcements.length === 0 && (
            <div className="rounded-2xl border border-dashed border-sky-200 bg-white py-10 text-center text-xs text-slate-500 dark:border-sky-800 dark:bg-[#0D1E3B] dark:text-slate-400">
              ยังไม่มีประกาศชุมชน — กด &ldquo;เพิ่มประกาศใหม่&rdquo; เพื่อเริ่มต้น
            </div>
          )}
          {db.announcements.map((a) => (
            <div
              key={a.id}
              className="flex items-start justify-between gap-4 rounded-2xl border border-sky-100 bg-white p-4 dark:border-sky-900/70 dark:bg-[#0D1E3B]"
            >
              <div>
                <div className="flex items-center gap-2 text-xs">
                  <span className="rounded bg-sky-100 px-2 py-0.5 font-bold uppercase text-blue-700 dark:bg-sky-900/70 dark:text-sky-300">
                    {a.type}
                  </span>
                  {a.pinned && <span className="rounded bg-blue-700 px-2 py-0.5 text-[10px] font-bold text-white">ปักหมุด</span>}
                  <span className="text-slate-400">{a.date}</span>
                </div>
                <div className="mt-1.5 text-sm font-extrabold">{a.title}</div>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{a.body}</p>
              </div>
              <div className="flex gap-1">
                <button type="button" onClick={() => setEditAnn({ ...a })} className="p-2 text-blue-600 dark:text-sky-300">
                  <Edit3 className="h-4 w-4" />
                </button>
                <button type="button" onClick={() => deleteAnnouncement(a.id)} className="p-2 text-rose-500">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* RESOURCES TAB */}
      {tab === 'resources' && (
        <div className="space-y-3">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() =>
                setEditRes({
                  id: generateId('res'),
                  title: '',
                  description: '',
                  url: '',
                  category: 'tool',
                  badge: 'แนะนำ',
                  icon: 'compass',
                  featured: false,
                  active: true,
                })
              }
              className="inline-flex items-center gap-1.5 rounded-xl bg-sky-500 px-4 py-2 text-xs font-bold text-white"
            >
              <Plus className="h-4 w-4" /> เพิ่มลิงก์/ทรัพยากร
            </button>
          </div>
          {db.resources.length === 0 && (
            <div className="rounded-2xl border border-dashed border-sky-200 bg-white py-10 text-center text-xs text-slate-500 dark:border-sky-800 dark:bg-[#0D1E3B] dark:text-slate-400">
              ยังไม่มีลิงก์/ทรัพยากรชุมชน — กด &ldquo;เพิ่มลิงก์/ทรัพยากร&rdquo; เพื่อเริ่มต้น
            </div>
          )}
          {db.resources.map((r) => (
            <div
              key={r.id}
              className="flex items-center justify-between gap-4 rounded-2xl border border-sky-100 bg-white p-4 dark:border-sky-900/70 dark:bg-[#0D1E3B]"
            >
              <div>
                <div className="flex items-center gap-2 text-xs">
                  <span className="rounded bg-sky-100 px-2 py-0.5 font-bold text-blue-700 dark:bg-sky-900/70 dark:text-sky-300">
                    {r.badge}
                  </span>
                  <span className="font-mono text-slate-400">{r.url}</span>
                </div>
                <div className="mt-1 text-sm font-extrabold">{r.title}</div>
                <p className="text-xs text-slate-500 dark:text-slate-400">{r.description}</p>
              </div>
              <div className="flex gap-1">
                <button type="button" onClick={() => setEditRes({ ...r })} className="p-2 text-blue-600 dark:text-sky-300">
                  <Edit3 className="h-4 w-4" />
                </button>
                <button type="button" onClick={() => deleteResource(r.id)} className="p-2 text-rose-500">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* FAQS TAB */}
      {tab === 'faqs' && (
        <div className="space-y-3">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() =>
                setEditFaq({
                  id: generateId('faq'),
                  question: '',
                  answer: '',
                  category: 'ทั่วไป',
                  order: db.faqs.length + 1,
                  active: true,
                })
              }
              className="inline-flex items-center gap-1.5 rounded-xl bg-sky-500 px-4 py-2 text-xs font-bold text-white"
            >
              <Plus className="h-4 w-4" /> เพิ่มคำถาม FAQ
            </button>
          </div>
          {db.faqs.length === 0 && (
            <div className="rounded-2xl border border-dashed border-sky-200 bg-white py-10 text-center text-xs text-slate-500 dark:border-sky-800 dark:bg-[#0D1E3B] dark:text-slate-400">
              ยังไม่มีคำถามที่พบบ่อย — กด &ldquo;เพิ่มคำถาม FAQ&rdquo; เพื่อเริ่มต้น
            </div>
          )}
          {db.faqs.map((f) => (
            <div
              key={f.id}
              className="flex items-start justify-between gap-4 rounded-2xl border border-sky-100 bg-white p-4 dark:border-sky-900/70 dark:bg-[#0D1E3B]"
            >
              <div>
                <span className="text-[11px] font-bold text-sky-600 dark:text-sky-400">{f.category}</span>
                <div className="text-sm font-extrabold">{f.question}</div>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{f.answer}</p>
              </div>
              <div className="flex gap-1">
                <button type="button" onClick={() => setEditFaq({ ...f })} className="p-2 text-blue-600 dark:text-sky-300">
                  <Edit3 className="h-4 w-4" />
                </button>
                <button type="button" onClick={() => deleteFaq(f.id)} className="p-2 text-rose-500">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* STATUSES TAB */}
      {tab === 'statuses' && (
        <div className="space-y-3">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() =>
                setEditStatus({
                  id: generateId('st'),
                  name: '',
                  description: '',
                  status: 'operational',
                  uptime: '99.99%',
                  updatedAt: new Date().toISOString().slice(0, 10),
                })
              }
              className="inline-flex items-center gap-1.5 rounded-xl bg-sky-500 px-4 py-2 text-xs font-bold text-white"
            >
              <Plus className="h-4 w-4" /> เพิ่มบริการมอนิเตอร์
            </button>
          </div>
          {db.statuses.length === 0 && (
            <div className="rounded-2xl border border-dashed border-sky-200 bg-white py-10 text-center text-xs text-slate-500 dark:border-sky-800 dark:bg-[#0D1E3B] dark:text-slate-400">
              ยังไม่มีรายการสถานะระบบ — กด &ldquo;เพิ่มบริการมอนิเตอร์&rdquo; เพื่อเริ่มต้น
            </div>
          )}
          {db.statuses.map((s) => (
            <div
              key={s.id}
              className="flex items-center justify-between gap-4 rounded-2xl border border-sky-100 bg-white p-4 dark:border-sky-900/70 dark:bg-[#0D1E3B]"
            >
              <div>
                <div className="text-sm font-extrabold">{s.name}</div>
                <p className="text-xs text-slate-500 dark:text-slate-400">{s.description}</p>
              </div>
              <div className="flex items-center gap-3">
                <select
                  value={s.status}
                  onChange={(e) =>
                    upsertStatus({ ...s, status: e.target.value as ServiceStatusItem['status'] })
                  }
                  className="rounded-lg border border-sky-200 px-2.5 py-1.5 text-xs font-bold dark:border-sky-800 dark:bg-[#08152C]"
                >
                  <option value="operational">ปกติ (Operational)</option>
                  <option value="degraded">ทำงานช้า (Degraded)</option>
                  <option value="maintenance">ปิดปรับปรุง (Maintenance)</option>
                </select>
                <button type="button" onClick={() => setEditStatus({ ...s })} className="p-2 text-blue-600 dark:text-sky-300">
                  <Edit3 className="h-4 w-4" />
                </button>
                <button type="button" onClick={() => deleteStatus(s.id)} className="p-2 text-rose-500">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* CUSTOM SECTION MODAL */}
      {editSec && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-950/60 p-4 py-8 backdrop-blur-sm">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              upsertCustomSection({
                ...editSec,
                slug: editSec.slug || slugify(editSec.title),
                updatedAt: new Date().toISOString().slice(0, 10),
              });
              setEditSec(null);
            }}
            className="w-full max-w-4xl space-y-4 rounded-3xl border border-sky-200 bg-white p-6 dark:border-sky-800 dark:bg-[#0D1E3B]"
          >
            <div className="flex justify-between">
              <h2 className="text-lg font-extrabold">จัดการเนื้อหาอิสระ / อื่นๆ</h2>
              <button type="button" onClick={() => setEditSec(null)}><X className="h-5 w-5" /></button>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <input
                required
                value={editSec.title}
                onChange={(e) => setEditSec({ ...editSec, title: e.target.value })}
                placeholder="ชื่อหัวข้อ เช่น กฎชุมชน / ตารางกิจกรรม *"
                className="sm:col-span-2 rounded-xl border border-sky-200 px-3 py-2 text-sm dark:border-sky-800 dark:bg-[#08152C]"
              />
              <input
                value={editSec.badge}
                onChange={(e) => setEditSec({ ...editSec, badge: e.target.value })}
                placeholder="ป้ายหมวด เช่น กิจกรรม"
                className="rounded-xl border border-sky-200 px-3 py-2 text-xs dark:border-sky-800 dark:bg-[#08152C]"
              />
            </div>
            <input
              value={editSec.summary}
              onChange={(e) => setEditSec({ ...editSec, summary: e.target.value })}
              placeholder="คำอธิบายสั้น (ไม่บังคับ)"
              className="w-full rounded-xl border border-sky-200 px-3 py-2 text-xs dark:border-sky-800 dark:bg-[#08152C]"
            />
            <ImageUploaderField
              label="รูปหน้าปก (ไม่บังคับ)"
              value={editSec.coverImage || ''}
              onChange={(url) => setEditSec({ ...editSec, coverImage: url })}
              folder="hub"
            />
            <MarkdownEditor
              label="เนื้อหา (รองรับ Markdown เต็มรูปแบบ)"
              value={editSec.content}
              onChange={(val) => setEditSec({ ...editSec, content: val })}
              minHeight="min-h-[220px]"
            />
            <label className="inline-flex items-center gap-2 text-xs font-bold">
              <input
                type="checkbox"
                checked={editSec.active}
                onChange={(e) => setEditSec({ ...editSec, active: e.target.checked })}
              />
              เปิดแสดงผลในหน้า &ldquo;อื่นๆ &amp; ชุมชน&rdquo;
            </label>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setEditSec(null)} className="rounded-xl border px-4 py-2 text-xs font-bold">ยกเลิก</button>
              <button type="submit" className="rounded-xl bg-blue-700 px-5 py-2 text-xs font-bold text-white">บันทึกเนื้อหา</button>
            </div>
          </form>
        </div>
      )}

      {/* SIMPLE MODALS */}
      {editAnn && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              upsertAnnouncement(editAnn);
              setEditAnn(null);
            }}
            className="w-full max-w-lg space-y-4 rounded-3xl border border-sky-200 bg-white p-6 dark:border-sky-800 dark:bg-[#0D1E3B]"
          >
            <div className="flex justify-between">
              <h2 className="font-extrabold">จัดการประกาศชุมชน</h2>
              <button type="button" onClick={() => setEditAnn(null)}><X className="h-5 w-5" /></button>
            </div>
            <input
              required
              value={editAnn.title}
              onChange={(e) => setEditAnn({ ...editAnn, title: e.target.value })}
              placeholder="หัวข้อประกาศ"
              className="w-full rounded-xl border border-sky-200 px-3 py-2 text-sm dark:border-sky-800 dark:bg-[#08152C]"
            />
            <textarea
              rows={3}
              value={editAnn.body}
              onChange={(e) => setEditAnn({ ...editAnn, body: e.target.value })}
              placeholder="รายละเอียดประกาศ"
              className="w-full rounded-xl border border-sky-200 px-3 py-2 text-xs dark:border-sky-800 dark:bg-[#08152C]"
            />
            <div className="grid grid-cols-2 gap-3">
              <select
                value={editAnn.type}
                onChange={(e) => setEditAnn({ ...editAnn, type: e.target.value as CustomAnnouncement['type'] })}
                className="rounded-xl border border-sky-200 px-3 py-2 text-xs dark:border-sky-800 dark:bg-[#08152C]"
              >
                <option value="info">ข่าวสาร (Info)</option>
                <option value="release">รุ่นใหม่ (Release)</option>
                <option value="event">กิจกรรม (Event)</option>
                <option value="warning">แจ้งเตือน (Warning)</option>
              </select>
              <input
                type="date"
                value={editAnn.date}
                onChange={(e) => setEditAnn({ ...editAnn, date: e.target.value })}
                className="rounded-xl border border-sky-200 px-3 py-2 text-xs dark:border-sky-800 dark:bg-[#08152C]"
              />
            </div>
            <label className="inline-flex items-center gap-2 text-xs font-bold">
              <input
                type="checkbox"
                checked={editAnn.pinned}
                onChange={(e) => setEditAnn({ ...editAnn, pinned: e.target.checked })}
              />
              ปักหมุดไว้บนสุด
            </label>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setEditAnn(null)} className="rounded-xl border px-4 py-2 text-xs font-bold">ยกเลิก</button>
              <button type="submit" className="rounded-xl bg-blue-700 px-5 py-2 text-xs font-bold text-white">บันทึก</button>
            </div>
          </form>
        </div>
      )}

      {editRes && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              upsertResource(editRes);
              setEditRes(null);
            }}
            className="w-full max-w-lg space-y-4 rounded-3xl border border-sky-200 bg-white p-6 dark:border-sky-800 dark:bg-[#0D1E3B]"
          >
            <div className="flex justify-between">
              <h2 className="font-extrabold">จัดการทรัพยากร / เครื่องมือ</h2>
              <button type="button" onClick={() => setEditRes(null)}><X className="h-5 w-5" /></button>
            </div>
            <input
              required
              value={editRes.title}
              onChange={(e) => setEditRes({ ...editRes, title: e.target.value })}
              placeholder="ชื่อเครื่องมือ / ลิงก์"
              className="w-full rounded-xl border border-sky-200 px-3 py-2 text-sm dark:border-sky-800 dark:bg-[#08152C]"
            />
            <textarea
              rows={2}
              value={editRes.description}
              onChange={(e) => setEditRes({ ...editRes, description: e.target.value })}
              placeholder="คำอธิบาย"
              className="w-full rounded-xl border border-sky-200 px-3 py-2 text-xs dark:border-sky-800 dark:bg-[#08152C]"
            />
            <input
              required
              value={editRes.url}
              onChange={(e) => setEditRes({ ...editRes, url: e.target.value })}
              placeholder="URL (https://... หรือ #/route)"
              className="w-full rounded-xl border border-sky-200 px-3 py-2 text-xs dark:border-sky-800 dark:bg-[#08152C]"
            />
            <div className="grid grid-cols-2 gap-3">
              <select
                value={editRes.category}
                onChange={(e) => setEditRes({ ...editRes, category: e.target.value as CommunityResource['category'] })}
                className="rounded-xl border border-sky-200 px-3 py-2 text-xs dark:border-sky-800 dark:bg-[#08152C]"
              >
                <option value="tool">เครื่องมือ</option>
                <option value="guide">คู่มือ</option>
                <option value="community">ชุมชน</option>
                <option value="partner">พันธมิตร</option>
                <option value="download">ดาวน์โหลด</option>
              </select>
              <input
                value={editRes.badge}
                onChange={(e) => setEditRes({ ...editRes, badge: e.target.value })}
                placeholder="ป้าย Badge"
                className="rounded-xl border border-sky-200 px-3 py-2 text-xs dark:border-sky-800 dark:bg-[#08152C]"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setEditRes(null)} className="rounded-xl border px-4 py-2 text-xs font-bold">ยกเลิก</button>
              <button type="submit" className="rounded-xl bg-blue-700 px-5 py-2 text-xs font-bold text-white">บันทึก</button>
            </div>
          </form>
        </div>
      )}

      {editFaq && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              upsertFaq(editFaq);
              setEditFaq(null);
            }}
            className="w-full max-w-lg space-y-4 rounded-3xl border border-sky-200 bg-white p-6 dark:border-sky-800 dark:bg-[#0D1E3B]"
          >
            <div className="flex justify-between">
              <h2 className="font-extrabold">จัดการคำถามที่พบบ่อย (FAQ)</h2>
              <button type="button" onClick={() => setEditFaq(null)}><X className="h-5 w-5" /></button>
            </div>
            <input
              value={editFaq.category}
              onChange={(e) => setEditFaq({ ...editFaq, category: e.target.value })}
              placeholder="หมวดหมู่"
              className="w-full rounded-xl border border-sky-200 px-3 py-2 text-xs dark:border-sky-800 dark:bg-[#08152C]"
            />
            <input
              required
              value={editFaq.question}
              onChange={(e) => setEditFaq({ ...editFaq, question: e.target.value })}
              placeholder="คำถาม"
              className="w-full rounded-xl border border-sky-200 px-3 py-2 text-sm dark:border-sky-800 dark:bg-[#08152C]"
            />
            <textarea
              required
              rows={4}
              value={editFaq.answer}
              onChange={(e) => setEditFaq({ ...editFaq, answer: e.target.value })}
              placeholder="คำตอบ"
              className="w-full rounded-xl border border-sky-200 px-3 py-2 text-xs dark:border-sky-800 dark:bg-[#08152C]"
            />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setEditFaq(null)} className="rounded-xl border px-4 py-2 text-xs font-bold">ยกเลิก</button>
              <button type="submit" className="rounded-xl bg-blue-700 px-5 py-2 text-xs font-bold text-white">บันทึก</button>
            </div>
          </form>
        </div>
      )}

      {editStatus && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              upsertStatus(editStatus);
              setEditStatus(null);
            }}
            className="w-full max-w-lg space-y-4 rounded-3xl border border-sky-200 bg-white p-6 dark:border-sky-800 dark:bg-[#0D1E3B]"
          >
            <div className="flex justify-between">
              <h2 className="font-extrabold">จัดการสถานะระบบ</h2>
              <button type="button" onClick={() => setEditStatus(null)}><X className="h-5 w-5" /></button>
            </div>
            <input
              required
              value={editStatus.name}
              onChange={(e) => setEditStatus({ ...editStatus, name: e.target.value })}
              placeholder="ชื่อระบบ เช่น Mod CDN Mirror"
              className="w-full rounded-xl border border-sky-200 px-3 py-2 text-sm dark:border-sky-800 dark:bg-[#08152C]"
            />
            <input
              value={editStatus.description}
              onChange={(e) => setEditStatus({ ...editStatus, description: e.target.value })}
              placeholder="คำอธิบาย"
              className="w-full rounded-xl border border-sky-200 px-3 py-2 text-xs dark:border-sky-800 dark:bg-[#08152C]"
            />
            <input
              value={editStatus.uptime}
              onChange={(e) => setEditStatus({ ...editStatus, uptime: e.target.value })}
              placeholder="Uptime เช่น 99.98%"
              className="w-full rounded-xl border border-sky-200 px-3 py-2 font-mono text-xs dark:border-sky-800 dark:bg-[#08152C]"
            />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setEditStatus(null)} className="rounded-xl border px-4 py-2 text-xs font-bold">ยกเลิก</button>
              <button type="submit" className="rounded-xl bg-blue-700 px-5 py-2 text-xs font-bold text-white">บันทึก</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
