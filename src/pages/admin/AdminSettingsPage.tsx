import React, { useState } from 'react';
import {
  CheckCircle2,
  KeyRound,
  RotateCcw,
  Settings,
  ShieldAlert,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { sha256Hex } from '../../utils/crypto';

export const AdminSettingsPage: React.FC = () => {
  const { db, updateSettings, resetToDefaultData, notify } = useApp();
  const [form, setForm] = useState({ ...db.settings });
  const [newPasscode, setNewPasscode] = useState('');
  const [confirmPasscode, setConfirmPasscode] = useState('');

  const handleSaveGeneral = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings(form);
  };

  const handleChangePasscode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPasscode.trim().length < 6) {
      notify('รหัสผ่านใหม่ควรยาวอย่างน้อย 6 ตัวอักษร', 'error');
      return;
    }
    if (newPasscode !== confirmPasscode) {
      notify('รหัสผ่านยืนยันไม่ตรงกัน', 'error');
      return;
    }
    const hash = await sha256Hex(newPasscode.trim());
    updateSettings({ adminPasscodeHash: hash, isDefaultPasscode: false });
    setNewPasscode('');
    setConfirmPasscode('');
    notify('เปลี่ยนรหัสผ่านผู้ดูแลระบบและปิดโหมด Demo Login เรียบร้อยแล้ว');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-extrabold text-slate-900 dark:text-white">
          <Settings className="h-6 w-6 text-sky-500" />
          ตั้งค่าเว็บไซต์และความปลอดภัย
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          ปรับแต่งชื่อแบรนด์ ข้อความหน้าแรก ลิงก์ชุมชน เปิด-ปิดฟีเจอร์ และเปลี่ยนรหัสผ่านผู้ดูแล
        </p>
      </div>

      {/* General Branding & Hero */}
      <form
        onSubmit={handleSaveGeneral}
        className="space-y-5 rounded-3xl border border-sky-100 bg-white p-6 shadow-xs dark:border-sky-900/70 dark:bg-[#0D1E3B]"
      >
        <h2 className="text-base font-extrabold text-slate-900 dark:text-white">ข้อมูลแบรนด์และหน้าแรก</h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-bold">ชื่อเว็บไซต์</label>
            <input
              type="text"
              value={form.siteName}
              onChange={(e) => setForm({ ...form, siteName: e.target.value })}
              className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3.5 py-2.5 text-sm dark:border-sky-800 dark:bg-[#08152C]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold">คำขวัญสั้น (Tagline)</label>
            <input
              type="text"
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3.5 py-2.5 text-sm dark:border-sky-800 dark:bg-[#08152C]"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold">ป้ายหัวข้อ Hero Badge</label>
          <input
            type="text"
            value={form.heroBadge}
            onChange={(e) => setForm({ ...form, heroBadge: e.target.value })}
            className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3.5 py-2 text-xs dark:border-sky-800 dark:bg-[#08152C]"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold">พาดหัวหลักหน้าแรก (Hero Title)</label>
          <input
            type="text"
            value={form.heroTitle}
            onChange={(e) => setForm({ ...form, heroTitle: e.target.value })}
            className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3.5 py-2.5 text-sm dark:border-sky-800 dark:bg-[#08152C]"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold">คำอธิบายหน้าแรก (Hero Subtitle)</label>
          <textarea
            rows={3}
            value={form.heroSubtitle}
            onChange={(e) => setForm({ ...form, heroSubtitle: e.target.value })}
            className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3.5 py-2 text-sm dark:border-sky-800 dark:bg-[#08152C]"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold">คำอธิบายส่วนท้ายเว็บ (Footer)</label>
          <textarea
            rows={2}
            value={form.footerDescription}
            onChange={(e) => setForm({ ...form, footerDescription: e.target.value })}
            className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3.5 py-2 text-xs dark:border-sky-800 dark:bg-[#08152C]"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-bold">GitHub URL</label>
            <input
              type="url"
              value={form.githubOrgUrl}
              onChange={(e) => setForm({ ...form, githubOrgUrl: e.target.value })}
              className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3 py-2 text-xs dark:border-sky-800 dark:bg-[#08152C]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold">Discord URL</label>
            <input
              type="url"
              value={form.discordUrl}
              onChange={(e) => setForm({ ...form, discordUrl: e.target.value })}
              className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3 py-2 text-xs dark:border-sky-800 dark:bg-[#08152C]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold">อีเมลติดต่อ</label>
            <input
              type="email"
              value={form.contactEmail}
              onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
              className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3 py-2 text-xs dark:border-sky-800 dark:bg-[#08152C]"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-6 pt-1">
          <label className="inline-flex items-center gap-2 text-xs font-bold">
            <input
              type="checkbox"
              checked={form.enableAds}
              onChange={(e) => setForm({ ...form, enableAds: e.target.checked })}
              className="h-4 w-4 accent-sky-500"
            />
            เปิดแสดงผลพื้นที่โฆษณา / แบนเนอร์
          </label>
          <label className="inline-flex items-center gap-2 text-xs font-bold">
            <input
              type="checkbox"
              checked={form.enableCommunitySubmissions}
              onChange={(e) => setForm({ ...form, enableCommunitySubmissions: e.target.checked })}
              className="h-4 w-4 accent-sky-500"
            />
            เปิดฟอร์มติดต่อ / ส่งผลงานชุมชนในหน้า &ldquo;อื่นๆ &amp; ชุมชน&rdquo;
          </label>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-sky-500 to-blue-700 px-6 py-2.5 text-xs font-bold text-white shadow-md"
          >
            <CheckCircle2 className="h-4 w-4" />
            บันทึกการตั้งค่าทั้งหมด
          </button>
        </div>
      </form>

      {/* Admin Passcode Security */}
      <form
        onSubmit={handleChangePasscode}
        className="space-y-4 rounded-3xl border border-sky-100 bg-white p-6 shadow-xs dark:border-sky-900/70 dark:bg-[#0D1E3B]"
      >
        <h2 className="flex items-center gap-2 text-base font-extrabold text-slate-900 dark:text-white">
          <KeyRound className="h-5 w-5 text-sky-500" />
          เปลี่ยนรหัสผ่านผู้ดูแลระบบ (เก็บเป็น SHA-256 Hash)
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <input
            type="password"
            value={newPasscode}
            onChange={(e) => setNewPasscode(e.target.value)}
            placeholder="รหัสผ่านใหม่ (อย่างน้อย 6 ตัวอักษร)"
            className="rounded-xl border border-sky-200 bg-sky-50/40 px-3.5 py-2.5 text-sm dark:border-sky-800 dark:bg-[#08152C]"
          />
          <input
            type="password"
            value={confirmPasscode}
            onChange={(e) => setConfirmPasscode(e.target.value)}
            placeholder="ยืนยันรหัสผ่านใหม่"
            className="rounded-xl border border-sky-200 bg-sky-50/40 px-3.5 py-2.5 text-sm dark:border-sky-800 dark:bg-[#08152C]"
          />
        </div>
        <button
          type="submit"
          className="rounded-xl bg-blue-700 px-5 py-2.5 text-xs font-bold text-white hover:bg-blue-800 dark:bg-sky-500 dark:text-slate-950"
        >
          บันทึกรหัสผ่านใหม่
        </button>
      </form>

      {/* Reset Zone */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-rose-200 bg-rose-50/60 p-6 dark:border-rose-900/60 dark:bg-rose-950/20">
        <div className="flex items-start gap-3">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-rose-500" />
          <div>
            <h3 className="text-sm font-extrabold text-rose-800 dark:text-rose-200">
              รีเซ็ตข้อมูลในเบราว์เซอร์กลับเป็นค่าเริ่มต้น
            </h3>
            <p className="text-xs text-rose-700/80 dark:text-rose-300/80">
              ล้างฉบับร่างใน LocalStorage และโหลดข้อมูลชุดเริ่มต้นของ Astralia Connect ใหม่ทั้งหมด
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            if (window.confirm('ยืนยันรีเซ็ตข้อมูลในเบราว์เซอร์ทั้งหมดกลับเป็นค่าเริ่มต้น?')) {
              resetToDefaultData();
            }
          }}
          className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-rose-700"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          รีเซ็ตข้อมูล
        </button>
      </div>
    </div>
  );
};
