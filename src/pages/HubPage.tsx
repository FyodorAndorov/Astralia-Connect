import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  AlertCircle,
  ArrowUpRight,
  Bookmark,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Code2,
  Compass,
  Download,
  FileText,
  Globe,
  HelpCircle,
  Megaphone,
  MessageSquare,
  Package,
  Send,
  Shield,
  Sparkles,
  Wrench,
  Zap,
} from 'lucide-react';
import { AdBanner } from '../components/AdBanner';
import { MarkdownRenderer } from '../components/MarkdownRenderer';
import { useApp } from '../context/AppContext';
import { formatThaiDate, resolveAssetUrl } from '../utils/format';

export const HubPage: React.FC = () => {
  const { db, lang, bookmarks, notify } = useApp();
  const [openFaqId, setOpenFaqId] = useState<string | null>(db.faqs[0]?.id || null);
  const [resFilter, setResFilter] = useState<string>('all');

  // Community Submission / Contact Builder (Zero-backend GitHub Issue & Clipboard)
  const [subType, setSubType] = useState<'mod' | 'bug' | 'article' | 'ad'>('mod');
  const [subTitle, setSubTitle] = useState('');
  const [subAuthor, setSubAuthor] = useState('');
  const [subUrl, setSubUrl] = useState('');
  const [subNotes, setSubNotes] = useState('');

  const activeAnnouncements = useMemo(
    () =>
      db.announcements
        .filter((a) => a.active)
        .sort((a, b) => (a.pinned === b.pinned ? b.date.localeCompare(a.date) : a.pinned ? -1 : 1)),
    [db.announcements]
  );

  const activeResources = useMemo(
    () =>
      db.resources.filter((r) => r.active && (resFilter === 'all' || r.category === resFilter)),
    [db.resources, resFilter]
  );

  const activeFaqs = useMemo(
    () => db.faqs.filter((f) => f.active).sort((a, b) => a.order - b.order),
    [db.faqs]
  );

  const activeCustomSections = useMemo(
    () => (db.customSections || []).filter((s) => s.active),
    [db.customSections]
  );

  const bookmarkedMods = db.mods.filter((m) => bookmarks.mods.includes(m.id));
  const bookmarkedWiki = db.encyclopedia.filter((e) => bookmarks.encyclopedia.includes(e.id));
  const bookmarkedArticles = db.articles.filter((a) => bookmarks.articles.includes(a.id));
  const totalSaved = bookmarkedMods.length + bookmarkedWiki.length + bookmarkedArticles.length;

  const renderResIcon = (icon: string) => {
    switch (icon) {
      case 'code':
        return <Code2 className="h-5 w-5" />;
      case 'message':
        return <MessageSquare className="h-5 w-5" />;
      case 'download':
        return <Download className="h-5 w-5" />;
      case 'shield':
        return <Shield className="h-5 w-5" />;
      case 'globe':
        return <Globe className="h-5 w-5" />;
      case 'zap':
        return <Zap className="h-5 w-5" />;
      case 'sparkles':
        return <Sparkles className="h-5 w-5" />;
      default:
        return <Compass className="h-5 w-5" />;
    }
  };

  const buildSubmissionMarkdown = () => {
    const labels: Record<typeof subType, string> = {
      mod: 'ขอส่งมอดใหม่ (Mod Submission)',
      bug: 'แจ้งบั๊ก / ปัญหา (Bug Report)',
      article: 'เสนอบทความ / สารานุกรม',
      ad: 'ติดต่อลงโฆษณา / โปรโมท',
    };
    return `### ${labels[subType]}\n\n- **หัวข้อ/ชื่อผลงาน:** ${subTitle || '-'}\n- **ผู้ส่ง:** ${subAuthor || '-'}\n- **ลิงก์อ้างอิง/ดาวน์โหลด:** ${subUrl || '-'}\n\n#### รายละเอียดเพิ่มเติม\n${subNotes || '-'}\n\n---\nส่งผ่าน Astralia Connect Community Hub`;
  };

  const handleSubmitContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subTitle.trim()) {
      notify('กรุณาระบุหัวข้อหรือชื่อผลงานก่อนส่ง', 'error');
      return;
    }
    const body = buildSubmissionMarkdown();
    navigator.clipboard
      ?.writeText(body)
      .then(() => {
        if (db.settings.discordUrl) {
          notify('คัดลอกรายละเอียดคำร้องแล้ว! สามารถวางส่งในห้อง Discord หรืออีเมลทีมงานได้ทันที', 'success');
        } else if (db.settings.contactEmail) {
          window.location.href = `mailto:${db.settings.contactEmail}?subject=${encodeURIComponent(
            `[${subType.toUpperCase()}] ${subTitle}`
          )}&body=${encodeURIComponent(body)}`;
          notify('คัดลอกข้อความและเปิดอีเมลสำหรับส่งถึงทีมงานแล้ว', 'success');
        } else {
          notify('คัดลอกแบบฟอร์มคำร้องแล้ว!', 'success');
        }
      })
      .catch(() => notify('สร้างแบบฟอร์มคำร้องเรียบร้อยแล้ว', 'info'));
  };

  return (
    <div className="mx-auto max-w-7xl space-y-12 px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="rounded-3xl border border-sky-200/80 bg-gradient-to-br from-white via-sky-50/70 to-blue-50/80 p-6 shadow-xs dark:border-sky-900/70 dark:from-[#0C1D3B] dark:via-[#0F2347] dark:to-[#0A1831] sm:p-8">
        <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-sky-600 dark:text-sky-400">
          <Compass className="h-4 w-4" />
          COMMUNITY, TOOLS &amp; MORE
        </span>
        <h1 className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
          ศูนย์รวมชุมชน เครื่องมือ สถานะระบบ และบริการอื่นๆ
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-300">
          ติดตามประกาศล่าสุด เข้าถึงเครื่องมือนักพัฒนา ตรวจสอบรายการที่บันทึกไว้ เช็กสถานะบริการ และส่งผลงานหรือข้อเสนอแนะถึงทีมงานได้โดยตรง
        </p>
      </div>

      {/* CUSTOM EXTRA SECTIONS (Admin-defined flexible pages/content) */}
      {activeCustomSections.length > 0 && (
        <section className="space-y-6">
          <h2 className="flex items-center gap-2 text-xl font-extrabold text-slate-900 dark:text-white">
            <Sparkles className="h-5 w-5 text-sky-500" />
            เนื้อหาและข้อมูลเพิ่มเติม
          </h2>
          <div className="space-y-6">
            {activeCustomSections.map((sec) => (
              <article
                key={sec.id}
                className="overflow-hidden rounded-3xl border border-sky-100 bg-white shadow-xs dark:border-sky-900/70 dark:bg-[#0D1E3B]"
              >
                {sec.coverImage && (
                  <img
                    src={resolveAssetUrl(sec.coverImage)}
                    alt={sec.title}
                    className="max-h-72 w-full object-cover"
                  />
                )}
                <div className="p-6 sm:p-8">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    {sec.badge && (
                      <span className="rounded-md bg-sky-100 px-2.5 py-0.5 font-bold text-blue-700 dark:bg-sky-900/70 dark:text-sky-300">
                        {sec.badge}
                      </span>
                    )}
                    <span className="text-slate-400">อัพเดท {formatThaiDate(sec.updatedAt, lang)}</span>
                  </div>
                  <h3 className="mt-2 text-xl font-extrabold text-slate-900 dark:text-white">{sec.title}</h3>
                  {sec.summary && (
                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{sec.summary}</p>
                  )}
                  <div className="mt-4 border-t border-sky-100 pt-4 dark:border-sky-900/60">
                    <MarkdownRenderer content={sec.content} />
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* 1. ANNOUNCEMENTS */}
      {activeAnnouncements.length > 0 && (
        <section>
          <h2 className="mb-4 flex items-center gap-2 text-xl font-extrabold text-slate-900 dark:text-white">
            <Megaphone className="h-5 w-5 text-sky-500" />
            ประกาศและข่าวกิจกรรมล่าสุด
          </h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {activeAnnouncements.map((ann) => {
              const badgeStyle =
                ann.type === 'release'
                  ? 'bg-sky-100 text-blue-800 dark:bg-sky-500/20 dark:text-sky-300'
                  : ann.type === 'event'
                    ? 'bg-indigo-100 text-indigo-800 dark:bg-indigo-500/20 dark:text-indigo-300'
                    : ann.type === 'warning'
                      ? 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300'
                      : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300';

              return (
                <div
                  key={ann.id}
                  className="rounded-2xl border border-sky-100 bg-white p-5 shadow-xs dark:border-sky-900/70 dark:bg-[#0D1E3B]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className={`rounded-md px-2.5 py-0.5 text-[11px] font-bold uppercase ${badgeStyle}`}>
                        {ann.type}
                      </span>
                      {ann.pinned && (
                        <span className="rounded-md bg-blue-700 px-2 py-0.5 text-[10px] font-bold text-white dark:bg-sky-500 dark:text-slate-950">
                          ปักหมุด
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-slate-400">{formatThaiDate(ann.date, lang)}</span>
                  </div>
                  <h3 className="mt-3 text-base font-extrabold text-slate-900 dark:text-white">{ann.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{ann.body}</p>
                  {ann.linkUrl && (
                    <div className="mt-3">
                      {ann.linkUrl.startsWith('#/') ? (
                        <Link
                          to={ann.linkUrl.slice(1)}
                          className="inline-flex items-center gap-1 text-xs font-bold text-blue-700 hover:text-sky-500 dark:text-sky-300"
                        >
                          {ann.linkLabel || 'ดูเพิ่มเติม'}
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </Link>
                      ) : (
                        <a
                          href={ann.linkUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-bold text-blue-700 hover:text-sky-500 dark:text-sky-300"
                        >
                          {ann.linkLabel || 'เปิดลิงก์'}
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* 2. COMMUNITY RESOURCES & TOOLS */}
      <section>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 text-xl font-extrabold text-slate-900 dark:text-white">
            <Sparkles className="h-5 w-5 text-sky-500" />
            เครื่องมือ ลิงก์สำคัญ และเครือข่ายชุมชน
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'all', label: 'ทั้งหมด' },
              { id: 'tool', label: 'เครื่องมือ' },
              { id: 'guide', label: 'คู่มือ' },
              { id: 'community', label: 'ชุมชน' },
              { id: 'partner', label: 'พันธมิตร' },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setResFilter(f.id)}
                className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                  resFilter === f.id
                    ? 'bg-blue-700 text-white dark:bg-sky-500 dark:text-slate-950'
                    : 'bg-white border border-sky-100 text-slate-600 hover:bg-sky-50 dark:border-sky-900 dark:bg-[#0D1E3B] dark:text-slate-300'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {activeResources.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-sky-200 bg-white px-6 py-10 text-center text-xs text-slate-500 dark:border-sky-800 dark:bg-[#0D1E3B] dark:text-slate-400">
            ยังไม่มีลิงก์เครื่องมือหรือเครือข่ายชุมชน — สามารถเพิ่มได้ที่แผงผู้ดูแลระบบ
          </div>
        ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {activeResources.map((res) => {
            const isInternal = res.url.startsWith('#/');
            const cardBody = (
              <>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 to-blue-700 text-white shadow-sm">
                    {renderResIcon(res.icon)}
                  </div>
                  <span className="rounded-full bg-sky-50 px-2.5 py-0.5 text-[11px] font-bold text-blue-700 dark:bg-sky-950/70 dark:text-sky-300">
                    {res.badge}
                  </span>
                </div>
                <h3 className="mt-4 text-base font-extrabold text-slate-900 group-hover:text-blue-700 dark:text-white dark:group-hover:text-sky-300">
                  {res.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {res.description}
                </p>
                <div className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-blue-700 dark:text-sky-300">
                  เปิดใช้งาน
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </div>
              </>
            );

            return isInternal ? (
              <Link
                key={res.id}
                to={res.url.slice(1)}
                className="group rounded-2xl border border-sky-100 bg-white p-5 shadow-xs transition hover:-translate-y-0.5 hover:border-sky-300 hover:shadow-md dark:border-sky-900/70 dark:bg-[#0D1E3B]"
              >
                {cardBody}
              </Link>
            ) : (
              <a
                key={res.id}
                href={res.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group rounded-2xl border border-sky-100 bg-white p-5 shadow-xs transition hover:-translate-y-0.5 hover:border-sky-300 hover:shadow-md dark:border-sky-900/70 dark:bg-[#0D1E3B]"
              >
                {cardBody}
              </a>
            );
          })}
        </div>
        )}
      </section>

      {/* 3. VISITOR SAVED BOOKMARKS + SERVICE STATUS */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Saved Bookmarks */}
        <section className="rounded-3xl border border-sky-100 bg-white p-6 shadow-xs dark:border-sky-900/70 dark:bg-[#0D1E3B] lg:col-span-6">
          <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900 dark:text-white">
            <Bookmark className="h-5 w-5 text-sky-500" />
            รายการที่คุณบันทึกไว้ ({totalSaved})
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            บันทึกไว้ในเบราว์เซอร์ของคุณโดยไม่ต้องเข้าสู่ระบบ
          </p>

          {totalSaved === 0 ? (
            <div className="mt-6 rounded-2xl border border-dashed border-sky-200 bg-sky-50/40 p-8 text-center dark:border-sky-800 dark:bg-[#09162E]">
              <Bookmark className="mx-auto mb-2 h-8 w-8 text-sky-300 dark:text-sky-700" />
              <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                ยังไม่มีรายการที่บันทึก — กดปุ่มไอคอนบุ๊กมาร์กบนมอด สารานุกรม หรือบทความเพื่อเก็บไว้อ่านภายหลัง
              </p>
            </div>
          ) : (
            <div className="mt-4 space-y-2.5">
              {bookmarkedMods.map((m) => (
                <Link
                  key={m.id}
                  to={`/mods/${m.slug}`}
                  className="flex items-center gap-3 rounded-xl bg-sky-50/50 px-3.5 py-2.5 text-sm font-bold text-slate-800 hover:bg-sky-100/70 dark:bg-[#09162E] dark:text-slate-100"
                >
                  <Package className="h-4 w-4 shrink-0 text-sky-500" />
                  <span className="truncate flex-1">{m.title}</span>
                  <span className="text-[11px] font-semibold text-sky-600 dark:text-sky-400">มอด</span>
                </Link>
              ))}
              {bookmarkedWiki.map((w) => (
                <Link
                  key={w.id}
                  to={`/encyclopedia/${w.slug}`}
                  className="flex items-center gap-3 rounded-xl bg-sky-50/50 px-3.5 py-2.5 text-sm font-bold text-slate-800 hover:bg-sky-100/70 dark:bg-[#09162E] dark:text-slate-100"
                >
                  <BookOpen className="h-4 w-4 shrink-0 text-cyan-500" />
                  <span className="truncate flex-1">{w.title}</span>
                  <span className="text-[11px] font-semibold text-cyan-600 dark:text-cyan-400">สารานุกรม</span>
                </Link>
              ))}
              {bookmarkedArticles.map((a) => (
                <Link
                  key={a.id}
                  to={`/articles/${a.slug}`}
                  className="flex items-center gap-3 rounded-xl bg-sky-50/50 px-3.5 py-2.5 text-sm font-bold text-slate-800 hover:bg-sky-100/70 dark:bg-[#09162E] dark:text-slate-100"
                >
                  <FileText className="h-4 w-4 shrink-0 text-blue-600" />
                  <span className="truncate flex-1">{a.title}</span>
                  <span className="text-[11px] font-semibold text-blue-600 dark:text-blue-400">บทความ</span>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* System Status */}
        <section className="rounded-3xl border border-sky-100 bg-white p-6 shadow-xs dark:border-sky-900/70 dark:bg-[#0D1E3B] lg:col-span-6">
          <div className="flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900 dark:text-white">
              <Activity className="h-5 w-5 text-sky-500" />
              สถานะระบบและบริการ (Status)
            </h2>
            {db.statuses.length > 0 && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                ระบบพร้อมใช้งาน
              </span>
            )}
          </div>

          {db.statuses.length === 0 ? (
            <div className="mt-4 rounded-2xl border border-dashed border-sky-200 bg-sky-50/40 p-8 text-center text-xs text-slate-500 dark:border-sky-800 dark:bg-[#09162E] dark:text-slate-400">
              ยังไม่ได้เพิ่มรายการมอนิเตอร์สถานะระบบ
            </div>
          ) : (
          <div className="mt-4 space-y-2.5">
            {db.statuses.map((st) => {
              const icon =
                st.status === 'operational' ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                ) : st.status === 'maintenance' ? (
                  <Wrench className="h-4 w-4 text-sky-500" />
                ) : (
                  <AlertCircle className="h-4 w-4 text-amber-500" />
                );
              const label =
                st.status === 'operational'
                  ? 'ปกติ'
                  : st.status === 'maintenance'
                    ? 'ปิดปรับปรุง'
                    : 'ทำงานช้า';
              return (
                <div
                  key={st.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-sky-100 bg-sky-50/40 px-4 py-3 dark:border-sky-900/60 dark:bg-[#09162E]"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                      {icon}
                      <span className="truncate">{st.name}</span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{st.description}</p>
                  </div>
                  <div className="shrink-0 text-right">
                    <div className="font-mono text-xs font-extrabold text-blue-700 dark:text-sky-300">{st.uptime}</div>
                    <div className="text-[11px] text-slate-500">{label}</div>
                  </div>
                </div>
              );
            })}
          </div>
          )}
        </section>
      </div>

      {/* 4. FAQ ACCORDION & COMMUNITY SUBMISSION FORM */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* FAQ */}
        <section className="space-y-4 lg:col-span-7">
          <h2 className="flex items-center gap-2 text-xl font-extrabold text-slate-900 dark:text-white">
            <HelpCircle className="h-5 w-5 text-sky-500" />
            คำถามที่พบบ่อย (FAQ)
          </h2>
          {activeFaqs.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-sky-200 bg-white px-6 py-10 text-center text-xs text-slate-500 dark:border-sky-800 dark:bg-[#0D1E3B] dark:text-slate-400">
              ยังไม่มีคำถามที่พบบ่อย — สามารถเพิ่ม FAQ ได้ในแผงผู้ดูแลระบบ
            </div>
          ) : (
          <div className="space-y-2.5">
            {activeFaqs.map((faq) => {
              const isOpen = openFaqId === faq.id;
              return (
                <div
                  key={faq.id}
                  className="overflow-hidden rounded-2xl border border-sky-100 bg-white shadow-2xs dark:border-sky-900/70 dark:bg-[#0D1E3B]"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                    className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left"
                  >
                    <div>
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-sky-600 dark:text-sky-400">
                        {faq.category}
                      </span>
                      <div className="text-sm font-bold text-slate-900 dark:text-white">{faq.question}</div>
                    </div>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-sky-500 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-sky-100 bg-sky-50/40 px-5 py-4 text-sm leading-relaxed text-slate-600 dark:border-sky-900/60 dark:bg-[#09162E] dark:text-slate-300">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          )}
        </section>

        {/* Zero-backend Community Submission / Contact Form */}
        {db.settings.enableCommunitySubmissions && (
          <section className="rounded-3xl border border-sky-200/80 bg-white p-6 shadow-xs dark:border-sky-900/70 dark:bg-[#0D1E3B] lg:col-span-5">
            <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900 dark:text-white">
              <Send className="h-5 w-5 text-sky-500" />
              ส่งมอด เสนอบทความ หรือติดต่อโฆษณา
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              สร้างข้อความส่งคำร้องขอเพิ่มมอด แจ้งปัญหา หรือติดต่อลงโฆษณาถึงทีมงานได้ทันที
            </p>

            <form onSubmit={handleSubmitContact} className="mt-4 space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300">
                  ประเภทคำร้อง
                </label>
                <select
                  value={subType}
                  onChange={(e) => setSubType(e.target.value as typeof subType)}
                  className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3 py-2.5 text-sm text-slate-900 focus:border-sky-500 focus:outline-none dark:border-sky-800 dark:bg-[#08152C] dark:text-white"
                >
                  <option value="mod">ส่งมอดใหม่เข้าร่วมคลัง</option>
                  <option value="article">เสนอบทความ / ข้อมูลสารานุกรม</option>
                  <option value="ad">ติดต่อลงโฆษณา / โปรโมทแบนเนอร์</option>
                  <option value="bug">แจ้งปัญหา / บั๊กในเว็บไซต์</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300">
                  ชื่อผลงาน / หัวข้อ *
                </label>
                <input
                  type="text"
                  required
                  value={subTitle}
                  onChange={(e) => setSubTitle(e.target.value)}
                  placeholder="เช่น Astralia Sky Compendium Mod v1.0"
                  className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3.5 py-2.5 text-sm text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none dark:border-sky-800 dark:bg-[#08152C] dark:text-white"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300">
                    ชื่อผู้ส่ง / ช่องทางติดต่อ
                  </label>
                  <input
                    type="text"
                    value={subAuthor}
                    onChange={(e) => setSubAuthor(e.target.value)}
                    placeholder="@username"
                    className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3.5 py-2 text-sm text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none dark:border-sky-800 dark:bg-[#08152C] dark:text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300">
                    ลิงก์ไฟล์ / แหล่งอ้างอิง
                  </label>
                  <input
                    type="url"
                    value={subUrl}
                    onChange={(e) => setSubUrl(e.target.value)}
                    placeholder="https://..."
                    className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3.5 py-2 text-sm text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none dark:border-sky-800 dark:bg-[#08152C] dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300">
                  รายละเอียดเพิ่มเติม
                </label>
                <textarea
                  rows={3}
                  value={subNotes}
                  onChange={(e) => setSubNotes(e.target.value)}
                  placeholder="สรุปจุดเด่น เวอร์ชันที่รองรับ หรือรายละเอียดที่ต้องการแจ้ง..."
                  className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3.5 py-2.5 text-sm text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none dark:border-sky-800 dark:bg-[#08152C] dark:text-white"
                />
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="submit"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-blue-700 px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-sky-500/20 hover:from-sky-600 hover:to-blue-800"
                >
                  <Send className="h-3.5 w-3.5" />
                  คัดลอกคำร้องเพื่อส่งทีมงาน
                </button>
                {db.settings.discordUrl && (
                  <a
                    href={db.settings.discordUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-sky-200 bg-sky-50 px-3.5 py-2.5 text-xs font-bold text-blue-700 hover:bg-sky-100 dark:border-sky-800 dark:bg-sky-950/60 dark:text-sky-300"
                  >
                    <MessageSquare className="h-3.5 w-3.5" />
                    เปิด Discord
                  </a>
                )}
              </div>
            </form>
          </section>
        )}
      </div>

      <AdBanner slot="home-mid-leaderboard" />
    </div>
  );
};
