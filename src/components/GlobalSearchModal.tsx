import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Compass,
  Download,
  FileText,
  Package,
  Search,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

interface SearchResultItem {
  id: string;
  type: 'mod' | 'update' | 'wiki' | 'article' | 'resource';
  typeLabel: string;
  title: string;
  subtitle: string;
  to: string;
  badge?: string;
}

export const GlobalSearchModal: React.FC = () => {
  const { db, searchOpen, setSearchOpen } = useApp();
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (searchOpen) {
      setQuery('');
      setActiveIndex(0);
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [searchOpen]);

  const results = useMemo<SearchResultItem[]>(() => {
    const q = query.trim().toLowerCase();
    const list: SearchResultItem[] = [];

    for (const m of db.mods) {
      if (m.status !== 'published') continue;
      const hay = `${m.title} ${m.gameName || ''} ${m.tagline} ${m.category} ${m.tags.join(' ')} ${m.author}`.toLowerCase();
      if (!q || hay.includes(q)) {
        list.push({
          id: `m-${m.id}`,
          type: 'mod',
          typeLabel: 'มอด',
          title: m.title,
          subtitle: m.gameName ? `${m.gameName} · ${m.tagline}` : m.tagline,
          to: `/mods/${m.slug}`,
          badge: m.versions[0] ? `v${m.versions[0].version}` : m.category,
        });
      }
    }

    for (const sec of db.customSections || []) {
      if (!sec.active) continue;
      const hay = `${sec.title} ${sec.badge} ${sec.summary} ${sec.content}`.toLowerCase();
      if (!q || hay.includes(q)) {
        list.push({
          id: `sec-${sec.id}`,
          type: 'resource',
          typeLabel: sec.badge || 'อื่นๆ',
          title: sec.title,
          subtitle: sec.summary,
          to: '/hub',
          badge: sec.badge,
        });
      }
    }

    for (const p of db.programs || []) {
      if (p.status !== 'published') continue;
      const latest = p.versions.find((v) => v.isLatest) || p.versions[0];
      const hay = `${p.name} ${p.tagline} ${p.category} ${p.features.join(' ')} ${p.tags.join(' ')}`.toLowerCase();
      if (!q || hay.includes(q)) {
        list.push({
          id: `p-${p.id}`,
          type: 'update',
          typeLabel: 'โปรแกรม',
          title: p.name,
          subtitle: p.tagline,
          to: `/programs/${p.slug}`,
          badge: latest ? `v${latest.version}` : p.category,
        });
      }
    }

    for (const u of db.updates) {
      if (u.status !== 'published') continue;
      const hay = `${u.title} ${u.productName} ${u.version} ${u.summary} ${u.channel}`.toLowerCase();
      if (!q || hay.includes(q)) {
        list.push({
          id: `u-${u.id}`,
          type: 'update',
          typeLabel: 'อัพเดท',
          title: u.title,
          subtitle: u.summary,
          to: `/updates`,
          badge: `v${u.version}`,
        });
      }
    }

    for (const w of db.encyclopedia) {
      if (w.status !== 'published') continue;
      const hay = `${w.title} ${w.subtitle} ${w.summary} ${w.tags.join(' ')}`.toLowerCase();
      if (!q || hay.includes(q)) {
        list.push({
          id: `w-${w.id}`,
          type: 'wiki',
          typeLabel: 'สารานุกรม',
          title: w.title,
          subtitle: w.summary,
          to: `/encyclopedia/${w.slug}`,
          badge: w.tags[0],
        });
      }
    }

    for (const a of db.articles) {
      if (a.status !== 'published') continue;
      const hay = `${a.title} ${a.excerpt} ${a.category} ${a.tags.join(' ')} ${a.author}`.toLowerCase();
      if (!q || hay.includes(q)) {
        list.push({
          id: `a-${a.id}`,
          type: 'article',
          typeLabel: 'บทความ',
          title: a.title,
          subtitle: a.excerpt,
          to: `/articles/${a.slug}`,
          badge: a.category,
        });
      }
    }

    for (const r of db.resources) {
      if (!r.active) continue;
      const hay = `${r.title} ${r.description} ${r.badge}`.toLowerCase();
      if (!q || hay.includes(q)) {
        list.push({
          id: `r-${r.id}`,
          type: 'resource',
          typeLabel: 'ชุมชน/อื่นๆ',
          title: r.title,
          subtitle: r.description,
          to: r.url.startsWith('#/') ? r.url.slice(1) : '/hub',
          badge: r.badge,
        });
      }
    }

    return list.slice(0, 14);
  }, [db, query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  if (!searchOpen) return null;

  const selectItem = (item: SearchResultItem) => {
    setSearchOpen(false);
    navigate(item.to);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      setSearchOpen(false);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (results.length ? (prev + 1) % results.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (results.length ? (prev - 1 + results.length) % results.length : 0));
    } else if (e.key === 'Enter' && results[activeIndex]) {
      e.preventDefault();
      selectItem(results[activeIndex]);
    }
  };

  const renderIcon = (type: SearchResultItem['type']) => {
    switch (type) {
      case 'mod':
        return <Package className="h-4 w-4 text-sky-500" />;
      case 'update':
        return <Download className="h-4 w-4 text-blue-600 dark:text-blue-400" />;
      case 'wiki':
        return <BookOpen className="h-4 w-4 text-cyan-500" />;
      case 'article':
        return <FileText className="h-4 w-4 text-indigo-500 dark:text-indigo-400" />;
      default:
        return <Compass className="h-4 w-4 text-sky-600 dark:text-sky-300" />;
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/55 px-4 pt-16 sm:pt-24 backdrop-blur-sm"
      onClick={() => setSearchOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-label="ค้นหาทั้งเว็บไซต์"
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-2xl border border-sky-200/80 bg-white shadow-2xl shadow-blue-950/25 dark:border-sky-800/60 dark:bg-[#0D1C36]"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        <div className="flex items-center gap-3 border-b border-sky-100 px-4 py-3.5 dark:border-sky-900/70">
          <Search className="h-5 w-5 shrink-0 text-sky-500" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ค้นหามอด, อัพเดทโปรแกรม, สารานุกรม, บทความ หรือเครื่องมือ..."
            className="w-full bg-transparent text-sm sm:text-base text-slate-900 placeholder-slate-400 focus:outline-none dark:text-white dark:placeholder-slate-500"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
            >
              <X className="h-4 w-4" />
            </button>
          )}
          <kbd className="hidden sm:inline-flex items-center rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-[11px] text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
            ESC
          </kbd>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-2">
          {results.length === 0 ? (
            <div className="py-12 text-center">
              <Search className="mx-auto mb-2.5 h-8 w-8 text-slate-300 dark:text-slate-600" />
              <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
                ไม่พบผลลัพธ์สำหรับ &ldquo;{query}&rdquo;
              </p>
              <p className="mt-1 text-xs text-slate-400">ลองค้นหาด้วยคำสั้นลง เช่น UI, Shaders, GitHub, SHA-256</p>
            </div>
          ) : (
            <div className="space-y-1">
              {results.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectItem(item)}
                  onMouseEnter={() => setActiveIndex(idx)}
                  className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left transition ${
                    idx === activeIndex
                      ? 'bg-sky-50 text-sky-950 dark:bg-sky-500/15 dark:text-white'
                      : 'text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-white/5'
                  }`}
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-100/80 dark:bg-sky-900/50">
                    {renderIcon(item.type)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="truncate text-sm font-bold">{item.title}</span>
                      <span className="shrink-0 rounded-md bg-sky-100 px-1.5 py-0.5 text-[10px] font-bold text-sky-700 dark:bg-sky-900/70 dark:text-sky-300">
                        {item.typeLabel}
                      </span>
                      {item.badge && (
                        <span className="hidden sm:inline-block shrink-0 rounded-md bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                          {item.badge}
                        </span>
                      )}
                    </div>
                    <p className="truncate text-xs text-slate-500 dark:text-slate-400">{item.subtitle}</p>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-slate-300 dark:text-slate-600" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-sky-100 bg-sky-50/50 px-4 py-2 text-[11px] text-slate-500 dark:border-sky-900/60 dark:bg-[#09152A] dark:text-slate-400">
          <span>ใช้ปุ่มลูกศร ↑ ↓ เพื่อเลือก และ Enter เพื่อเปิด</span>
          <span>พบ {results.length} รายการ</span>
        </div>
      </div>
    </div>
  );
};
