import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Clock,
  Eye,
  FileText,
  Heart,
  ListTree,
  Share2,
  Tag,
} from 'lucide-react';
import { AdBanner } from '../components/AdBanner';
import { MarkdownRenderer } from '../components/MarkdownRenderer';
import { useApp } from '../context/AppContext';
import { formatNumber, formatThaiDate, resolveAssetUrl } from '../utils/format';
import { extractTocHeadings } from '../utils/markdown';

export const ArticleDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { db, lang, isBookmarked, toggleBookmark, isLiked, toggleLike, notify } = useApp();
  const [readProgress, setReadProgress] = useState(0);

  const published = useMemo(
    () =>
      db.articles
        .filter((a) => a.status === 'published')
        .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)),
    [db.articles]
  );

  const index = useMemo(() => published.findIndex((a) => a.slug === slug), [published, slug]);
  const article = index >= 0 ? published[index] : db.articles.find((a) => a.slug === slug);

  const toc = useMemo(() => (article ? extractTocHeadings(article.content) : []), [article]);

  useEffect(() => {
    const onScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) {
        setReadProgress(0);
        return;
      }
      setReadProgress(Math.min(100, Math.max(0, Math.round((scrollTop / docHeight) * 100))));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!article) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <FileText className="mx-auto mb-4 h-12 w-12 text-sky-400" />
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">ไม่พบบทความนี้</h1>
        <Link
          to="/articles"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-sky-500 px-5 py-2.5 text-sm font-bold text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          กลับไปหน้ารวมบทความ
        </Link>
      </div>
    );
  }

  const prevArticle = index > 0 ? published[index - 1] : null;
  const nextArticle = index >= 0 && index < published.length - 1 ? published[index + 1] : null;
  const liked = isLiked(`article-${article.id}`);
  const saved = isBookmarked('articles', article.id);

  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      notify('คัดลอกลิงก์บทความแล้ว', 'info');
    } catch {
      notify('ไม่สามารถคัดลอกได้', 'error');
    }
  };

  return (
    <>
      {/* Live Reading Progress Bar */}
      <div className="fixed left-0 right-0 top-16 z-30 h-1 bg-sky-100/70 dark:bg-sky-950/80">
        <div
          className="h-full bg-gradient-to-r from-sky-400 via-sky-500 to-blue-700 transition-all duration-150"
          style={{ width: `${readProgress}%` }}
        />
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-5">
          <Link
            to="/articles"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-700 hover:text-sky-600 dark:text-sky-300"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            กลับไปหน้ารวมบทความ
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <article className="space-y-8 lg:col-span-8">
            <div className="overflow-hidden rounded-3xl border border-sky-100 bg-white shadow-xs dark:border-sky-900/70 dark:bg-[#0D1E3B]">
              {article.coverImage && (
                <div className="aspect-[16/8.5] overflow-hidden bg-sky-50 dark:bg-slate-900">
                  <img
                    src={resolveAssetUrl(article.coverImage)}
                    alt={article.title}
                    className="h-full w-full object-cover"
                  />
                </div>
              )}

              <div className="p-6 sm:p-9">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="rounded-lg bg-sky-100 px-3 py-1 font-bold text-blue-700 dark:bg-sky-900/70 dark:text-sky-300">
                    {article.category}
                  </span>
                  <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
                    <Clock className="h-3.5 w-3.5 text-sky-500" />
                    อ่าน {article.readTimeMinutes} นาที
                  </span>
                  <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
                    <Eye className="h-3.5 w-3.5 text-sky-500" />
                    {formatNumber(article.views)} ครั้ง
                  </span>
                </div>

                <h1 className="mt-4 text-2xl font-extrabold leading-tight text-slate-900 dark:text-white sm:text-4xl">
                  {article.title}
                </h1>
                <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-slate-300">
                  {article.excerpt}
                </p>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-y border-sky-100 py-4 dark:border-sky-900/60">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-sky-500 to-blue-700 text-sm font-extrabold text-white">
                      {article.author.slice(0, 1).toUpperCase()}
                    </div>
                    <div>
                      <div className="text-sm font-bold text-slate-900 dark:text-white">{article.author}</div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {article.authorRole} · {formatThaiDate(article.publishedAt, lang)}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toggleLike(`article-${article.id}`)}
                      className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
                        liked
                          ? 'border-sky-500 bg-sky-50 text-blue-700 dark:bg-sky-500/20 dark:text-sky-300'
                          : 'border-sky-200 text-slate-600 hover:border-sky-400 dark:border-sky-800 dark:text-slate-300'
                      }`}
                    >
                      <Heart className={`h-3.5 w-3.5 ${liked ? 'fill-current text-sky-500' : ''}`} />
                      {formatNumber(article.likes + (liked ? 1 : 0))}
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleBookmark('articles', article.id)}
                      className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
                        saved
                          ? 'border-blue-600 bg-blue-600 text-white'
                          : 'border-sky-200 text-slate-600 hover:border-sky-400 dark:border-sky-800 dark:text-slate-300'
                      }`}
                    >
                      <Bookmark className={`h-3.5 w-3.5 ${saved ? 'fill-current' : ''}`} />
                      {saved ? 'บันทึกแล้ว' : 'บันทึก'}
                    </button>
                    <button
                      type="button"
                      onClick={share}
                      className="rounded-xl border border-sky-200 p-2 text-slate-600 hover:border-sky-400 dark:border-sky-800 dark:text-slate-300"
                      aria-label="แชร์บทความ"
                    >
                      <Share2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Article Markdown Content */}
                <div className="mt-7">
                  <MarkdownRenderer content={article.content} />
                </div>

                {/* Tags */}
                <div className="mt-8 flex flex-wrap items-center gap-2 border-t border-sky-100 pt-5 dark:border-sky-900/60">
                  <Tag className="h-3.5 w-3.5 text-sky-500" />
                  {article.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-md bg-sky-50 px-2.5 py-1 text-xs font-semibold text-blue-700 dark:bg-sky-950/70 dark:text-sky-300"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <AdBanner slot="article-inline" />

            {/* Previous / Next Navigation */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {prevArticle ? (
                <Link
                  to={`/articles/${prevArticle.slug}`}
                  className="rounded-2xl border border-sky-100 bg-white p-4 shadow-xs transition hover:border-sky-300 dark:border-sky-900/70 dark:bg-[#0D1E3B]"
                >
                  <div className="inline-flex items-center gap-1 text-xs font-bold text-sky-600 dark:text-sky-400">
                    <ArrowLeft className="h-3.5 w-3.5" /> บทความใหม่กว่า
                  </div>
                  <div className="mt-1 line-clamp-2 text-sm font-extrabold text-slate-900 dark:text-white">
                    {prevArticle.title}
                  </div>
                </Link>
              ) : (
                <div />
              )}
              {nextArticle && (
                <Link
                  to={`/articles/${nextArticle.slug}`}
                  className="rounded-2xl border border-sky-100 bg-white p-4 text-right shadow-xs transition hover:border-sky-300 dark:border-sky-900/70 dark:bg-[#0D1E3B]"
                >
                  <div className="inline-flex items-center gap-1 text-xs font-bold text-sky-600 dark:text-sky-400">
                    บทความถัดไป <ArrowRight className="h-3.5 w-3.5" />
                  </div>
                  <div className="mt-1 line-clamp-2 text-sm font-extrabold text-slate-900 dark:text-white">
                    {nextArticle.title}
                  </div>
                </Link>
              )}
            </div>
          </article>

          {/* Right Sidebar */}
          <aside className="space-y-6 lg:col-span-4">
            <div className="sticky top-20 space-y-6">
              {toc.length > 0 && (
                <div className="rounded-2xl border border-sky-100 bg-white p-5 shadow-xs dark:border-sky-900/70 dark:bg-[#0D1E3B]">
                  <div className="mb-3 flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-blue-700 dark:text-sky-400">
                    <ListTree className="h-4 w-4" />
                    หัวข้อในบทความ
                  </div>
                  <ul className="space-y-2 text-xs">
                    {toc.map((h) => (
                      <li key={h.id} className={h.level === 3 ? 'pl-3' : ''}>
                        <button
                          type="button"
                          onClick={() => document.getElementById(h.id)?.scrollIntoView({ behavior: 'smooth' })}
                          className="text-left text-slate-600 hover:text-blue-700 dark:text-slate-300 dark:hover:text-sky-300"
                        >
                          {h.text}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <AdBanner slot="sidebar-card" />
            </div>
          </aside>
        </div>
      </div>
    </>
  );
};
