import React, { useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  ChevronRight,
  Cpu,
  Globe,
  Layers,
  ListTree,
  Plus,
  Search,
  Share2,
  Shield,
  Sparkles,
  Tag,
} from 'lucide-react';
import { AdBanner } from '../components/AdBanner';
import { MarkdownRenderer } from '../components/MarkdownRenderer';
import { useApp } from '../context/AppContext';
import { formatNumber, formatThaiDate, resolveAssetUrl } from '../utils/format';
import { extractTocHeadings } from '../utils/markdown';

export const EncyclopediaPage: React.FC = () => {
  const { slug } = useParams<{ slug?: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const { db, lang, isAdmin, isBookmarked, toggleBookmark, notify } = useApp();

  const [query, setQuery] = useState('');
  const selectedCategory = searchParams.get('category') || 'all';

  const publishedEntries = useMemo(
    () => db.encyclopedia.filter((e) => e.status === 'published'),
    [db.encyclopedia]
  );

  const activeEntry = useMemo(
    () => (slug ? publishedEntries.find((e) => e.slug === slug) : undefined),
    [publishedEntries, slug]
  );

  const tocHeadings = useMemo(
    () => (activeEntry ? extractTocHeadings(activeEntry.content) : []),
    [activeEntry]
  );

  const filteredEntries = useMemo(() => {
    const q = query.trim().toLowerCase();
    return publishedEntries.filter((e) => {
      if (selectedCategory !== 'all' && e.categoryId !== selectedCategory) return false;
      if (!q) return true;
      return `${e.title} ${e.subtitle} ${e.summary} ${e.tags.join(' ')}`.toLowerCase().includes(q);
    });
  }, [publishedEntries, selectedCategory, query]);

  const renderIcon = (icon: string) => {
    switch (icon) {
      case 'cpu':
        return <Cpu className="h-4 w-4" />;
      case 'layers':
        return <Layers className="h-4 w-4" />;
      case 'sparkles':
        return <Sparkles className="h-4 w-4" />;
      case 'shield':
        return <Shield className="h-4 w-4" />;
      case 'globe':
        return <Globe className="h-4 w-4" />;
      default:
        return <BookOpen className="h-4 w-4" />;
    }
  };

  const getCategory = (catId: string) => db.encyclopediaCategories.find((c) => c.id === catId);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      notify('คัดลอกลิงก์หัวข้อสารานุกรมแล้ว', 'info');
    } catch {
      notify('ไม่สามารถคัดลอกลิงก์ได้', 'error');
    }
  };

  const scrollToHeading = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* LEFT SIDEBAR: Wiki Navigation Tree */}
        <aside className="lg:col-span-3">
          <div className="sticky top-20 space-y-4 rounded-2xl border border-sky-100 bg-white p-4 shadow-xs dark:border-sky-900/70 dark:bg-[#0D1E3B]">
            <div className="flex items-center justify-between">
              <Link
                to="/encyclopedia"
                className="inline-flex items-center gap-2 text-sm font-extrabold text-blue-700 dark:text-sky-300"
              >
                <BookOpen className="h-4 w-4" />
                สารานุกรม Astralia
              </Link>
              <span className="rounded-md bg-sky-100 px-2 py-0.5 font-mono text-[11px] font-bold text-blue-700 dark:bg-sky-900/60 dark:text-sky-300">
                {publishedEntries.length}
              </span>
            </div>

            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-sky-500" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="ค้นหาในสารานุกรม..."
                className="w-full rounded-xl border border-sky-200 bg-sky-50/50 py-2 pl-9 pr-3 text-xs text-slate-900 placeholder-slate-400 focus:border-sky-500 focus:bg-white focus:outline-none dark:border-sky-800 dark:bg-[#08152C] dark:text-white"
              />
            </div>

            <nav className="max-h-[62vh] space-y-4 overflow-y-auto pr-1">
              {db.encyclopediaCategories.length === 0 ? (
                <div className="rounded-xl border border-dashed border-sky-200 bg-sky-50/40 px-3 py-6 text-center text-xs text-slate-500 dark:border-sky-800 dark:bg-[#09162E] dark:text-slate-400">
                  ยังไม่มีหมวดหมู่สารานุกรม
                </div>
              ) : (
              db.encyclopediaCategories.map((cat) => {
                const items = publishedEntries.filter((e) => {
                  if (e.categoryId !== cat.id) return false;
                  if (!query.trim()) return true;
                  return `${e.title} ${e.tags.join(' ')}`.toLowerCase().includes(query.trim().toLowerCase());
                });
                return (
                  <div key={cat.id} className="space-y-1">
                    <button
                      type="button"
                      onClick={() => {
                        setSearchParams(selectedCategory === cat.id ? {} : { category: cat.id });
                      }}
                      className="flex w-full items-center gap-2 rounded-lg px-2 py-1 text-left text-xs font-extrabold uppercase tracking-wide text-slate-500 hover:text-blue-700 dark:text-slate-400 dark:hover:text-sky-300"
                    >
                      <span className="text-sky-500">{renderIcon(cat.icon)}</span>
                      <span className="truncate">{cat.name}</span>
                    </button>
                    <ul className="space-y-0.5 pl-2">
                      {items.map((item) => {
                        const isActive = item.slug === slug;
                        return (
                          <li key={item.id}>
                            <Link
                              to={`/encyclopedia/${item.slug}`}
                              className={`flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-xs font-semibold transition ${
                                isActive
                                  ? 'bg-gradient-to-r from-sky-500 to-blue-700 text-white shadow-xs'
                                  : 'text-slate-700 hover:bg-sky-50 hover:text-blue-700 dark:text-slate-300 dark:hover:bg-white/5 dark:hover:text-sky-300'
                              }`}
                            >
                              <span className="truncate">{item.title}</span>
                              {isActive && <ChevronRight className="h-3.5 w-3.5 shrink-0" />}
                            </Link>
                          </li>
                        );
                      })}
                      {items.length === 0 && (
                        <li className="px-3 py-1 text-[11px] italic text-slate-400">ไม่มีหัวข้อที่ตรงกัน</li>
                      )}
                    </ul>
                  </div>
                );
              })
              )}
            </nav>
          </div>
        </aside>

        {/* CENTER CONTENT: Entry Reader OR Overview Hub */}
        {activeEntry ? (
          <>
            <article className="lg:col-span-6 space-y-6">
              <div className="rounded-3xl border border-sky-100 bg-white p-6 shadow-xs dark:border-sky-900/70 dark:bg-[#0D1E3B] sm:p-8">
                {/* Breadcrumb & actions */}
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-sky-600 dark:text-sky-400">
                    <Link to="/encyclopedia" className="hover:underline">
                      สารานุกรม
                    </Link>
                    <ChevronRight className="h-3.5 w-3.5" />
                    <span>{getCategory(activeEntry.categoryId)?.name || 'ทั่วไป'}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => toggleBookmark('encyclopedia', activeEntry.id)}
                      className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-bold transition ${
                        isBookmarked('encyclopedia', activeEntry.id)
                          ? 'border-sky-500 bg-sky-500 text-white'
                          : 'border-sky-200 text-slate-600 hover:border-sky-400 dark:border-sky-800 dark:text-slate-300'
                      }`}
                    >
                      <Bookmark className="h-3.5 w-3.5" />
                      {isBookmarked('encyclopedia', activeEntry.id) ? 'บันทึกแล้ว' : 'บันทึก'}
                    </button>
                    <button
                      type="button"
                      onClick={copyLink}
                      className="inline-flex items-center gap-1 rounded-lg border border-sky-200 px-2.5 py-1.5 text-xs font-bold text-slate-600 hover:border-sky-400 dark:border-sky-800 dark:text-slate-300"
                    >
                      <Share2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                  {activeEntry.title}
                </h1>
                <p className="mt-2 text-sm font-medium text-sky-700 dark:text-sky-300">
                  {activeEntry.subtitle}
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-4 border-y border-sky-100 py-2.5 text-xs text-slate-500 dark:border-sky-900/60 dark:text-slate-400">
                  {activeEntry.author && (
                    <span>ผู้เรียบเรียง: <strong className="text-slate-800 dark:text-slate-200">{activeEntry.author}</strong></span>
                  )}
                  <span>อัพเดทเมื่อ {formatThaiDate(activeEntry.updatedAt, lang)}</span>
                  <span>เข้าชม {formatNumber(activeEntry.views)} ครั้ง</span>
                </div>

                {activeEntry.coverImage && (
                  <div className="my-5 overflow-hidden rounded-2xl border border-sky-100 dark:border-sky-800/70">
                    <img
                      src={resolveAssetUrl(activeEntry.coverImage)}
                      alt={activeEntry.title}
                      className="max-h-80 w-full object-cover"
                    />
                  </div>
                )}

                {/* Structured Wiki Infobox (Mobile/Inline) */}
                {activeEntry.infobox.length > 0 && (
                  <div className="my-6 overflow-hidden rounded-2xl border border-sky-200 bg-sky-50/50 dark:border-sky-800/70 dark:bg-[#09162E]">
                    <div className="bg-gradient-to-r from-sky-500 to-blue-700 px-4 py-2.5 text-xs font-extrabold uppercase tracking-wider text-white">
                      ข้อมูลสรุป (Infobox) — {activeEntry.title}
                    </div>
                    <dl className="divide-y divide-sky-100 text-xs dark:divide-sky-900/60">
                      {activeEntry.infobox.map((field, idx) => (
                        <div key={idx} className="grid grid-cols-3 gap-2 px-4 py-2.5">
                          <dt className="font-bold text-slate-600 dark:text-slate-400">{field.label}</dt>
                          <dd className="col-span-2 font-semibold text-slate-900 dark:text-white">{field.value}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                )}

                {/* Markdown Wiki Body */}
                <MarkdownRenderer content={activeEntry.content} />

                {/* Tags */}
                {activeEntry.tags.length > 0 && (
                  <div className="mt-8 flex flex-wrap items-center gap-2 border-t border-sky-100 pt-5 dark:border-sky-900/60">
                    <Tag className="h-3.5 w-3.5 text-sky-500" />
                    {activeEntry.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md bg-sky-50 px-2.5 py-1 text-xs font-semibold text-blue-700 dark:bg-sky-950/70 dark:text-sky-300"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Related Encyclopedia Entries */}
              {activeEntry.relatedSlugs.length > 0 && (
                <div className="rounded-2xl border border-sky-100 bg-white p-5 shadow-xs dark:border-sky-900/70 dark:bg-[#0D1E3B]">
                  <h2 className="mb-3 text-sm font-extrabold text-slate-900 dark:text-white">
                    หัวข้อสารานุกรมที่เกี่ยวข้อง
                  </h2>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {activeEntry.relatedSlugs
                      .map((rs) => publishedEntries.find((e) => e.slug === rs))
                      .filter((x): x is NonNullable<typeof x> => Boolean(x))
                      .map((rel) => (
                        <Link
                          key={rel.id}
                          to={`/encyclopedia/${rel.slug}`}
                          className="group rounded-xl border border-sky-100 bg-sky-50/40 p-3.5 transition hover:border-sky-300 dark:border-sky-900/60 dark:bg-[#09162E]"
                        >
                          <div className="text-sm font-bold text-slate-900 group-hover:text-blue-700 dark:text-white dark:group-hover:text-sky-300">
                            {rel.title}
                          </div>
                          <p className="mt-1 line-clamp-2 text-xs text-slate-500 dark:text-slate-400">
                            {rel.summary}
                          </p>
                        </Link>
                      ))}
                  </div>
                </div>
              )}
            </article>

            {/* RIGHT SIDEBAR: Auto TOC + Ad */}
            <aside className="space-y-6 lg:col-span-3">
              {tocHeadings.length > 0 && (
                <div className="sticky top-20 space-y-6">
                  <div className="rounded-2xl border border-sky-100 bg-white p-4 shadow-xs dark:border-sky-900/70 dark:bg-[#0D1E3B]">
                    <div className="mb-3 flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-blue-700 dark:text-sky-400">
                      <ListTree className="h-4 w-4" />
                      สารบัญในหน้านี้
                    </div>
                    <ul className="space-y-1.5 text-xs">
                      {tocHeadings.map((h) => (
                        <li key={h.id} className={h.level === 3 ? 'pl-3' : ''}>
                          <button
                            type="button"
                            onClick={() => scrollToHeading(h.id)}
                            className="text-left text-slate-600 transition hover:text-blue-700 dark:text-slate-300 dark:hover:text-sky-300"
                          >
                            {h.text}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <AdBanner slot="sidebar-card" />
                </div>
              )}
            </aside>
          </>
        ) : (
          /* OVERVIEW HUB WHEN NO ENTRY SELECTED */
          <div className="space-y-8 lg:col-span-9">
            <div className="rounded-3xl border border-sky-200/80 bg-gradient-to-br from-white via-sky-50/70 to-blue-50/80 p-6 shadow-xs dark:border-sky-900/70 dark:from-[#0C1D3B] dark:via-[#0F2347] dark:to-[#0A1831] sm:p-8">
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-sky-600 dark:text-sky-400">
                <BookOpen className="h-4 w-4" />
                ASTRALIA KNOWLEDGE BASE
              </span>
              <h1 className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
                สารานุกรมและคลังข้อมูลเชิงลึก
              </h1>
              <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-300">
                ศูนย์รวบรวมเอกสารอ้างอิง สถาปัตยกรรมระบบ ข้อมูลเวิลด์/ไอเทม คู่มือความปลอดภัย และเอกสารนักพัฒนา พร้อมระบบเชื่อมโยงหัวข้อแบบ Wiki
              </p>

              <div className="mt-5 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setSearchParams({})}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                    selectedCategory === 'all'
                      ? 'bg-blue-700 text-white dark:bg-sky-500 dark:text-slate-950'
                      : 'bg-white text-slate-600 hover:bg-sky-100 dark:bg-[#08152C] dark:text-slate-300'
                  }`}
                >
                  ทุกหมวดหมู่ ({publishedEntries.length})
                </button>
                {db.encyclopediaCategories.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setSearchParams({ category: c.id })}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                      selectedCategory === c.id
                        ? 'bg-blue-700 text-white dark:bg-sky-500 dark:text-slate-950'
                        : 'bg-white text-slate-600 hover:bg-sky-100 dark:bg-[#08152C] dark:text-slate-300'
                    }`}
                  >
                    {c.name}
                  </button>
                ))}
              </div>
            </div>

            {filteredEntries.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-sky-200 bg-white px-6 py-16 text-center dark:border-sky-800 dark:bg-[#0D1E3B]">
                <BookOpen className="mx-auto mb-3 h-10 w-10 text-sky-300 dark:text-sky-700" />
                <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                  {publishedEntries.length === 0 ? 'สารานุกรมยังว่างอยู่' : 'ไม่พบหัวข้อสารานุกรมที่ค้นหา'}
                </h2>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {publishedEntries.length === 0
                    ? 'เริ่มต้นสร้างหมวดหมู่และเพิ่มหัวข้อสารานุกรมแรกได้ที่แผงผู้ดูแลระบบ'
                    : 'ลองค้นหาด้วยคำอื่นหรือเลือกทุกหมวดหมู่'}
                </p>
                {publishedEntries.length === 0 && (
                  <Link
                    to={isAdmin ? '/admin/encyclopedia' : '/admin'}
                    className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-sky-500 px-5 py-2.5 text-xs font-bold text-white hover:bg-sky-600"
                  >
                    <Plus className="h-4 w-4" />
                    เพิ่มข้อมูลสารานุกรม
                  </Link>
                )}
              </div>
            ) : (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {filteredEntries.map((entry) => {
                const cat = getCategory(entry.categoryId);
                return (
                  <Link
                    key={entry.id}
                    to={`/encyclopedia/${entry.slug}`}
                    className="group flex flex-col justify-between rounded-2xl border border-sky-100 bg-white p-5 shadow-xs transition hover:-translate-y-0.5 hover:border-sky-300 hover:shadow-lg dark:border-sky-900/70 dark:bg-[#0D1E3B]"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1 rounded-md bg-sky-100 px-2.5 py-0.5 text-[11px] font-bold text-blue-700 dark:bg-sky-900/70 dark:text-sky-300">
                          {cat ? renderIcon(cat.icon) : <BookOpen className="h-3.5 w-3.5" />}
                          {cat?.name || 'สารานุกรม'}
                        </span>
                        {entry.featured && (
                          <span className="rounded-md bg-sky-500 px-2 py-0.5 text-[10px] font-bold text-white">
                            เด่น
                          </span>
                        )}
                      </div>
                      <h2 className="mt-3 text-lg font-extrabold text-slate-900 group-hover:text-blue-700 dark:text-white dark:group-hover:text-sky-300">
                        {entry.title}
                      </h2>
                      <p className="mt-1.5 line-clamp-3 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                        {entry.summary}
                      </p>
                    </div>
                    <div className="mt-4 flex items-center justify-between border-t border-sky-100 pt-3 text-xs dark:border-sky-900/60">
                      <span className="text-slate-500 dark:text-slate-400">
                        อัพเดท {formatThaiDate(entry.updatedAt, lang)}
                      </span>
                      <span className="inline-flex items-center gap-1 font-bold text-blue-700 dark:text-sky-300">
                        อ่านสารานุกรม
                        <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
