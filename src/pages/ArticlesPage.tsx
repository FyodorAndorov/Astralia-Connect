import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bookmark,
  Clock,
  Eye,
  FileText,
  Heart,
  Plus,
  Search,
  Sparkles,
} from 'lucide-react';
import { AdBanner } from '../components/AdBanner';
import { useApp } from '../context/AppContext';
import { formatNumber, formatThaiDate, resolveAssetUrl } from '../utils/format';

export const ArticlesPage: React.FC = () => {
  const { db, lang, isAdmin, isBookmarked, toggleBookmark } = useApp();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);

  const published = useMemo(
    () =>
      db.articles
        .filter((a) => a.status === 'published')
        .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)),
    [db.articles]
  );

  const categories = useMemo(() => Array.from(new Set(published.map((a) => a.category))), [published]);
  const allTags = useMemo(() => Array.from(new Set(published.flatMap((a) => a.tags))), [published]);

  const featured = useMemo(() => published.find((a) => a.featured) || published[0], [published]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return published.filter((a) => {
      if (category !== 'all' && a.category !== category) return false;
      if (selectedTag && !a.tags.includes(selectedTag)) return false;
      if (!q) return true;
      return `${a.title} ${a.excerpt} ${a.category} ${a.author} ${a.tags.join(' ')}`
        .toLowerCase()
        .includes(q);
    });
  }, [published, category, selectedTag, search]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-sky-600 dark:text-sky-400">
            <FileText className="h-4 w-4" />
            EDITORIAL &amp; DEVELOPER BLOG
          </span>
          <h1 className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
            บทความ คู่มือ และข่าวสารเทคนิค
          </h1>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-sky-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ค้นหาบทความ..."
            className="w-full rounded-xl border border-sky-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder-slate-400 focus:border-sky-500 focus:outline-none dark:border-sky-800 dark:bg-[#0D1E3B] dark:text-white"
          />
        </div>
      </div>

      {/* Featured Article Hero */}
      {featured && !search && category === 'all' && !selectedTag && (
        <Link
          to={`/articles/${featured.slug}`}
          className="group mb-10 grid grid-cols-1 overflow-hidden rounded-3xl border border-sky-200/80 bg-white shadow-md shadow-sky-900/5 transition hover:border-sky-400 hover:shadow-xl dark:border-sky-900/70 dark:bg-[#0D1E3B] lg:grid-cols-12"
        >
          <div className="relative aspect-[16/10] overflow-hidden lg:col-span-6 lg:aspect-auto">
            <img
              src={resolveAssetUrl(featured.coverImage)}
              alt={featured.title}
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <span className="absolute left-4 top-4 inline-flex items-center gap-1 rounded-full bg-sky-500 px-3 py-1 text-xs font-bold text-white shadow">
              <Sparkles className="h-3.5 w-3.5" />
              บทความแนะนำ
            </span>
          </div>
          <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-6">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="rounded-md bg-sky-100 px-2.5 py-1 font-bold text-blue-700 dark:bg-sky-900/70 dark:text-sky-300">
                  {featured.category}
                </span>
                <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
                  <Clock className="h-3.5 w-3.5" />
                  อ่าน {featured.readTimeMinutes} นาที
                </span>
                <span className="text-slate-400">·</span>
                <span className="text-slate-500 dark:text-slate-400">
                  {formatThaiDate(featured.publishedAt, lang)}
                </span>
              </div>
              <h2 className="text-2xl font-extrabold leading-snug text-slate-900 group-hover:text-blue-700 dark:text-white dark:group-hover:text-sky-300">
                {featured.title}
              </h2>
              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {featured.excerpt}
              </p>
            </div>
            <div className="mt-6 flex items-center justify-between border-t border-sky-100 pt-4 dark:border-sky-900/60">
              <div>
                <div className="text-sm font-bold text-slate-900 dark:text-white">{featured.author}</div>
                <div className="text-xs text-slate-500 dark:text-slate-400">{featured.authorRole}</div>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-blue-700 px-4 py-2 text-xs font-bold text-white transition group-hover:bg-sky-500 dark:bg-sky-500 dark:text-slate-950">
                อ่านบทความ
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </div>
          </div>
        </Link>
      )}

      {/* Category & Tag Filters */}
      <div className="mb-8 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setCategory('all')}
            className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
              category === 'all'
                ? 'bg-blue-700 text-white dark:bg-sky-500 dark:text-slate-950'
                : 'bg-white border border-sky-100 text-slate-600 hover:bg-sky-50 dark:border-sky-900 dark:bg-[#0D1E3B] dark:text-slate-300'
            }`}
          >
            ทุกหมวดหมู่ ({published.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                category === cat
                  ? 'bg-blue-700 text-white dark:bg-sky-500 dark:text-slate-950'
                  : 'bg-white border border-sky-100 text-slate-600 hover:bg-sky-50 dark:border-sky-900 dark:bg-[#0D1E3B] dark:text-slate-300'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {allTags.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => setSelectedTag(selectedTag === tag ? null : tag)}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                selectedTag === tag
                  ? 'bg-sky-500 text-white'
                  : 'bg-sky-50 text-slate-600 hover:bg-sky-100 dark:bg-sky-950/60 dark:text-slate-300'
              }`}
            >
              #{tag}
            </button>
          ))}
        </div>
      </div>

      {/* Articles Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-sky-200 bg-white px-6 py-16 text-center dark:border-sky-800 dark:bg-[#0D1E3B]">
          <FileText className="mx-auto mb-3 h-10 w-10 text-sky-300 dark:text-sky-700" />
          <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
            {published.length === 0 ? 'ยังไม่มีบทความในขณะนี้' : 'ไม่พบบทความที่ตรงกับการค้นหา'}
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {published.length === 0
              ? 'เริ่มเขียนบทความหรือคู่มือแรกของคุณได้ในแผงผู้ดูแลระบบ'
              : 'ลองล้างตัวกรองหรือค้นหาด้วยคำอื่น'}
          </p>
          {published.length === 0 && (
            <Link
              to={isAdmin ? '/admin/articles?new=1' : '/admin'}
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-sky-500 px-5 py-2.5 text-xs font-bold text-white hover:bg-sky-600"
            >
              <Plus className="h-4 w-4" />
              เขียนบทความแรก
            </Link>
          )}
        </div>
      ) : (
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((art) => {
          const saved = isBookmarked('articles', art.id);
          return (
            <div
              key={art.id}
              className="group relative flex flex-col overflow-hidden rounded-2xl border border-sky-100 bg-white shadow-xs transition hover:-translate-y-0.5 hover:border-sky-300 hover:shadow-xl dark:border-sky-900/70 dark:bg-[#0D1E3B]"
            >
              <Link to={`/articles/${art.slug}`} className="relative aspect-[16/10] overflow-hidden bg-sky-50 dark:bg-slate-900">
                {art.coverImage ? (
                <img
                  src={resolveAssetUrl(art.coverImage)}
                  alt={art.title}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  loading="lazy"
                />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-sky-100 to-blue-100 dark:from-sky-950 dark:to-blue-950">
                    <FileText className="h-10 w-10 text-sky-400" />
                  </div>
                )}
                <span className="absolute left-3 top-3 rounded-lg bg-white/92 px-2.5 py-1 text-[11px] font-bold text-blue-700 backdrop-blur-sm dark:bg-[#091833]/90 dark:text-sky-300">
                  {art.category}
                </span>
              </Link>

              <button
                type="button"
                onClick={() => toggleBookmark('articles', art.id)}
                aria-label="บันทึกบทความ"
                className={`absolute right-3 top-3 rounded-xl p-2 shadow-sm backdrop-blur-md transition ${
                  saved
                    ? 'bg-sky-500 text-white'
                    : 'bg-white/85 text-slate-600 hover:bg-white dark:bg-slate-900/75 dark:text-slate-300'
                }`}
              >
                <Bookmark className={`h-4 w-4 ${saved ? 'fill-current' : ''}`} />
              </button>

              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span>{formatThaiDate(art.publishedAt, lang)}</span>
                  <span>·</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3 w-3 text-sky-500" />
                    {art.readTimeMinutes} นาที
                  </span>
                </div>
                <Link
                  to={`/articles/${art.slug}`}
                  className="mt-2 line-clamp-2 text-lg font-extrabold text-slate-900 hover:text-blue-700 dark:text-white dark:hover:text-sky-300"
                >
                  {art.title}
                </Link>
                <p className="mt-2 line-clamp-3 flex-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {art.excerpt}
                </p>
                <div className="mt-4 flex items-center justify-between border-t border-sky-100 pt-3 text-xs text-slate-500 dark:border-sky-900/60 dark:text-slate-400">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">{art.author}</span>
                  <div className="flex items-center gap-3 font-mono">
                    <span className="inline-flex items-center gap-1">
                      <Eye className="h-3.5 w-3.5 text-sky-500" />
                      {formatNumber(art.views)}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Heart className="h-3.5 w-3.5 text-blue-500" />
                      {formatNumber(art.likes)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      )}

      <div className="mt-12">
        <AdBanner slot="article-inline" />
      </div>
    </div>
  );
};
