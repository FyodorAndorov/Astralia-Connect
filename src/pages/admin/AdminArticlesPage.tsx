import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  Edit3,
  FileText,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { ImageUploaderField } from '../../components/admin/ImageUploaderField';
import { MarkdownEditor } from '../../components/admin/MarkdownEditor';
import { useApp } from '../../context/AppContext';
import type { ArticleItem } from '../../types/content';
import { estimateReadTime, generateId, resolveAssetUrl, slugify } from '../../utils/format';

function createEmptyArticle(): ArticleItem {
  const today = new Date().toISOString().slice(0, 10);
  return {
    id: generateId('art'),
    slug: '',
    title: '',
    excerpt: '',
    content: '',
    category: '',
    tags: [],
    author: '',
    authorRole: '',
    coverImage: '',
    readTimeMinutes: 1,
    featured: false,
    status: 'published',
    likes: 0,
    views: 0,
    publishedAt: today,
    updatedAt: today,
  };
}

export const AdminArticlesPage: React.FC = () => {
  const { db, upsertArticle, deleteArticle, notify } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<ArticleItem | null>(null);
  const [tagsInput, setTagsInput] = useState('');

  useEffect(() => {
    if (searchParams.get('new') === '1') {
      openEditor(createEmptyArticle());
      setSearchParams({});
    }
  }, [searchParams, setSearchParams]);

  const openEditor = (art: ArticleItem) => {
    setEditing({ ...art });
    setTagsInput(art.tags.join(', '));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    if (!editing.title.trim()) {
      notify('กรุณากรอกหัวข้อบทความ', 'error');
      return;
    }
    upsertArticle({
      ...editing,
      slug: editing.slug.trim() || slugify(editing.title),
      tags: tagsInput
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      readTimeMinutes: estimateReadTime(editing.content),
      updatedAt: new Date().toISOString().slice(0, 10),
    });
    setEditing(null);
  };

  const filtered = db.articles.filter((a) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return `${a.title} ${a.category} ${a.author}`.toLowerCase().includes(q);
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold text-slate-900 dark:text-white">
            <FileText className="h-6 w-6 text-sky-500" />
            จัดการบทความ &amp; คู่มือ ({db.articles.length})
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            เขียนบทความด้วยตัวแก้ไข Markdown แบ่งครึ่งจอ อัพโหลดรูปปก และคำนวณเวลาในการอ่านอัตโนมัติ
          </p>
        </div>
        <button
          type="button"
          onClick={() => openEditor(createEmptyArticle())}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-blue-700 px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-sky-500/20"
        >
          <Plus className="h-4 w-4" />
          เขียนบทความใหม่
        </button>
      </div>

      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-sky-500" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="ค้นหาบทความ..."
          className="w-full rounded-xl border border-sky-200 bg-white py-2.5 pl-10 pr-4 text-sm dark:border-sky-800 dark:bg-[#0D1E3B]"
        />
      </div>

      <div className="space-y-3">
        {filtered.length === 0 && (
          <div className="rounded-2xl border border-dashed border-sky-200 bg-white py-12 text-center text-xs text-slate-500 dark:border-sky-800 dark:bg-[#0D1E3B] dark:text-slate-400">
            ยังไม่มีบทความ — กดปุ่ม &ldquo;เขียนบทความใหม่&rdquo; ด้านบนเพื่อสร้างบทความแรกของคุณ
          </div>
        )}
        {filtered.map((art) => (
          <div
            key={art.id}
            className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-sky-100 bg-white p-4 shadow-xs dark:border-sky-900/70 dark:bg-[#0D1E3B]"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              {art.coverImage ? (
                <img
                  src={resolveAssetUrl(art.coverImage)}
                  alt={art.title}
                  className="h-14 w-24 shrink-0 rounded-xl object-cover border border-sky-100 dark:border-sky-800"
                />
              ) : (
                <div className="flex h-14 w-24 shrink-0 items-center justify-center rounded-xl border border-sky-100 bg-sky-50 text-sky-400 dark:border-sky-800 dark:bg-sky-950">
                  <FileText className="h-5 w-5" />
                </div>
              )}
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="rounded bg-sky-100 px-2 py-0.5 text-[10px] font-bold text-blue-700 dark:bg-sky-900/70 dark:text-sky-300">
                    {art.category}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      art.status === 'published'
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                        : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {art.status === 'published' ? 'เผยแพร่แล้ว' : 'ฉบับร่าง'}
                  </span>
                  {art.featured && (
                    <span className="rounded bg-sky-500 px-1.5 py-0.5 text-[10px] font-bold text-white">แนะนำ</span>
                  )}
                </div>
                <div className="truncate text-sm font-extrabold text-slate-900 dark:text-white">{art.title}</div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {art.author} · {art.publishedAt} · อ่าน {art.readTimeMinutes} นาที
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => upsertArticle({ ...art, featured: !art.featured })}
                className={`rounded-lg p-2 ${art.featured ? 'bg-sky-100 text-sky-600' : 'text-slate-400 hover:bg-sky-50'}`}
                title="ปักหมุดบทความแนะนำ"
              >
                <Sparkles className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => openEditor(art)}
                className="rounded-lg p-2 text-blue-600 hover:bg-sky-50 dark:text-sky-300"
              >
                <Edit3 className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  if (window.confirm(`ลบบทความ "${art.title}"?`)) deleteArticle(art.id);
                }}
                className="rounded-lg p-2 text-rose-500 hover:bg-rose-50"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* ARTICLE EDITOR MODAL */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-950/60 p-4 py-8 backdrop-blur-sm">
          <form
            onSubmit={handleSave}
            className="w-full max-w-4xl overflow-hidden rounded-3xl border border-sky-200 bg-white shadow-2xl dark:border-sky-800 dark:bg-[#0D1E3B]"
          >
            <div className="flex items-center justify-between border-b border-sky-100 bg-sky-50/70 px-6 py-4 dark:border-sky-900/70 dark:bg-[#09162E]">
              <h2 className="text-lg font-extrabold">เขียน / แก้ไขบทความ</h2>
              <button type="button" onClick={() => setEditing(null)} className="rounded-lg p-1.5 text-slate-400">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-5 p-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold">หัวข้อบทความ *</label>
                  <input
                    type="text"
                    required
                    value={editing.title}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        title: e.target.value,
                        slug: editing.slug || slugify(e.target.value),
                      })
                    }
                    className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3 py-2 text-sm dark:border-sky-800 dark:bg-[#08152C]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold">URL Slug</label>
                  <input
                    type="text"
                    value={editing.slug}
                    onChange={(e) => setEditing({ ...editing, slug: slugify(e.target.value) })}
                    className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3 py-2 font-mono text-sm dark:border-sky-800 dark:bg-[#08152C]"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold">บทคัดย่อ (Excerpt)</label>
                <textarea
                  rows={2}
                  value={editing.excerpt}
                  onChange={(e) => setEditing({ ...editing, excerpt: e.target.value })}
                  className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3 py-2 text-sm dark:border-sky-800 dark:bg-[#08152C]"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
                <div>
                  <label className="mb-1 block text-xs font-bold">หมวดหมู่</label>
                  <input
                    type="text"
                    value={editing.category}
                    onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                    className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3 py-2 text-xs dark:border-sky-800 dark:bg-[#08152C]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold">ผู้เขียน</label>
                  <input
                    type="text"
                    value={editing.author}
                    onChange={(e) => setEditing({ ...editing, author: e.target.value })}
                    className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3 py-2 text-xs dark:border-sky-800 dark:bg-[#08152C]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold">วันที่เผยแพร่</label>
                  <input
                    type="date"
                    value={editing.publishedAt}
                    onChange={(e) => setEditing({ ...editing, publishedAt: e.target.value })}
                    className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3 py-2 text-xs dark:border-sky-800 dark:bg-[#08152C]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold">สถานะ</label>
                  <select
                    value={editing.status}
                    onChange={(e) => setEditing({ ...editing, status: e.target.value as 'published' | 'draft' })}
                    className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3 py-2 text-xs dark:border-sky-800 dark:bg-[#08152C]"
                  >
                    <option value="published">เผยแพร่แล้ว</option>
                    <option value="draft">ฉบับร่าง</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold">แท็ก (คั่นด้วยจุลภาค ,)</label>
                  <input
                    type="text"
                    value={tagsInput}
                    onChange={(e) => setTagsInput(e.target.value)}
                    className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3 py-2 text-xs dark:border-sky-800 dark:bg-[#08152C]"
                  />
                </div>
                <div className="flex items-end pb-2">
                  <label className="inline-flex items-center gap-2 text-xs font-bold">
                    <input
                      type="checkbox"
                      checked={editing.featured}
                      onChange={(e) => setEditing({ ...editing, featured: e.target.checked })}
                      className="h-4 w-4 accent-sky-500"
                    />
                    ปักหมุดเป็นบทความแนะนำด้านบนสุด
                  </label>
                </div>
              </div>

              <ImageUploaderField
                label="รูปหน้าปกบทความ"
                value={editing.coverImage}
                onChange={(url) => setEditing({ ...editing, coverImage: url })}
                folder="articles"
              />

              <MarkdownEditor
                label={`เนื้อหาบทความ (ประมาณ ${estimateReadTime(editing.content)} นาทีในการอ่าน)`}
                value={editing.content}
                onChange={(val) => setEditing({ ...editing, content: val })}
                minHeight="min-h-[300px]"
              />
            </div>

            <div className="flex justify-end gap-3 border-t border-sky-100 bg-sky-50/60 px-6 py-4 dark:border-sky-900/70 dark:bg-[#09162E]">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-xl border border-sky-200 px-4 py-2 text-xs font-bold"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-sky-500 to-blue-700 px-6 py-2 text-xs font-bold text-white shadow-md"
              >
                <CheckCircle2 className="h-4 w-4" />
                บันทึกบทความ
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
