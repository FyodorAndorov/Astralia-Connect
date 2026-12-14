import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Megaphone, Sparkles, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { AdItem, AdSlot } from '../types/content';
import { isAdWithinSchedule, resolveAssetUrl } from '../utils/format';

interface AdBannerProps {
  slot: AdSlot;
  className?: string;
  previewAd?: AdItem;
}

function isInternalHashLink(url: string): string | null {
  if (url.startsWith('#/')) return url.slice(1);
  if (url.startsWith('/')) return url;
  return null;
}

export const AdBanner: React.FC<AdBannerProps> = ({ slot, className = '', previewAd }) => {
  const { db, recordAdClick } = useApp();
  const [dismissed, setDismissed] = useState(false);

  const ad = useMemo(() => {
    if (previewAd) return previewAd;
    if (!db.settings.enableAds) return null;
    const candidates = db.ads
      .filter((a) => a.slot === slot && a.active && isAdWithinSchedule(a.startDate, a.endDate))
      .sort((a, b) => a.priority - b.priority);
    return candidates[0] || null;
  }, [db.ads, db.settings.enableAds, previewAd, slot]);

  if (!ad || (slot === 'top-announcement' && dismissed && !previewAd)) return null;

  const internalRoute = isInternalHashLink(ad.targetUrl);
  const handleClick = () => {
    if (!previewAd) recordAdClick(ad.id);
  };

  // 1. Top Announcement Slim Strip
  if (slot === 'top-announcement') {
    const content = (
      <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-center text-xs sm:text-sm font-medium text-white">
        <span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-bold tracking-wide backdrop-blur-sm">
          <Megaphone className="h-3 w-3" />
          {ad.badgeText || 'ประกาศ'}
        </span>
        <span className="font-semibold">{ad.title}</span>
        {ad.ctaText && (
          <span className="inline-flex items-center gap-0.5 underline decoration-white/70 underline-offset-4 font-bold text-sky-100 hover:text-white">
            {ad.ctaText}
            <ArrowUpRight className="h-3.5 w-3.5" />
          </span>
        )}
      </div>
    );

    return (
      <div
        className={`relative bg-gradient-to-r from-blue-700 via-sky-600 to-blue-700 dark:from-blue-900 dark:via-sky-800 dark:to-blue-900 px-10 py-2.5 border-b border-white/15 ${className}`}
      >
        {internalRoute ? (
          <Link to={internalRoute} onClick={handleClick} className="block">
            {content}
          </Link>
        ) : (
          <a
            href={ad.targetUrl || '#'}
            target={ad.targetUrl.startsWith('http') ? '_blank' : undefined}
            rel="noopener noreferrer"
            onClick={handleClick}
            className="block"
          >
            {content}
          </a>
        )}
        {!previewAd && (
          <button
            type="button"
            onClick={() => setDismissed(true)}
            aria-label="ปิดแถบประกาศ"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-white/75 hover:bg-white/15 hover:text-white transition"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>
    );
  }

  // 2. Sidebar Compact Promo Card
  if (slot === 'sidebar-card') {
    if (ad.style === 'image-clean' && ad.imageUrl) {
      const inner = (
        <div className={`group relative overflow-hidden rounded-2xl border border-sky-200/80 bg-white shadow-sm transition hover:shadow-lg dark:border-sky-800/70 dark:bg-[#0D1E3B] ${className}`}>
          <img
            src={resolveAssetUrl(ad.imageUrl)}
            alt={ad.title || 'โฆษณา'}
            className="w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
          {ad.badgeText && (
            <span className="absolute right-2.5 top-2.5 rounded-full bg-slate-950/70 px-2.5 py-0.5 text-[10px] font-bold text-white backdrop-blur-sm">
              {ad.badgeText}
            </span>
          )}
        </div>
      );
      if (internalRoute) {
        return <Link to={internalRoute} onClick={handleClick} className="block">{inner}</Link>;
      }
      if (ad.targetUrl) {
        return (
          <a
            href={ad.targetUrl}
            target={ad.targetUrl.startsWith('http') ? '_blank' : undefined}
            rel="noopener noreferrer"
            onClick={handleClick}
            className="block"
          >
            {inner}
          </a>
        );
      }
      return inner;
    }

    const cardBg =
      ad.style === 'royal-gradient'
        ? 'bg-gradient-to-br from-blue-700 via-blue-800 to-slate-900 text-white border-blue-500/30'
        : ad.style === 'sky-gradient'
          ? 'bg-gradient-to-br from-sky-500 via-blue-600 to-blue-800 text-white border-sky-400/30'
          : 'bg-gradient-to-br from-sky-50 via-white to-blue-50 dark:from-[#0F2342] dark:via-[#102240] dark:to-[#0C1A33] text-slate-900 dark:text-white border-sky-200 dark:border-sky-800/60';

    const isDarkSurface = ad.style === 'royal-gradient' || ad.style === 'sky-gradient' || ad.style === 'image';

    return (
      <div
        className={`group relative overflow-hidden rounded-2xl border p-5 shadow-sm transition-all hover:shadow-lg hover:shadow-sky-500/10 ${cardBg} ${className}`}
      >
        {ad.style === 'image' && ad.imageUrl && (
          <>
            <img
              src={resolveAssetUrl(ad.imageUrl)}
              alt={ad.title}
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-blue-950/70 to-blue-900/40" />
          </>
        )}
        <div className="relative z-10 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                isDarkSurface
                  ? 'bg-white/20 text-white backdrop-blur-sm'
                  : 'bg-sky-100 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300'
              }`}
            >
              <Sparkles className="h-3 w-3" />
              {ad.badgeText || 'โปรโมท'}
            </span>
            <span
              className={`text-[10px] font-semibold uppercase tracking-wider ${
                isDarkSurface ? 'text-sky-200/80' : 'text-slate-400 dark:text-slate-500'
              }`}
            >
              Sponsored
            </span>
          </div>

          <h4 className="text-base font-bold leading-snug">{ad.title}</h4>
          <p
            className={`text-xs leading-relaxed ${
              isDarkSurface ? 'text-sky-100/90' : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            {ad.subtitle}
          </p>

          {internalRoute ? (
            <Link
              to={internalRoute}
              onClick={handleClick}
              className={`mt-1 inline-flex w-full items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
                isDarkSurface
                  ? 'bg-white text-blue-700 hover:bg-sky-50'
                  : 'bg-gradient-to-r from-sky-500 to-blue-600 text-white hover:from-sky-600 hover:to-blue-700 shadow-sm shadow-sky-500/25'
              }`}
            >
              {ad.ctaText || 'ดูเพิ่มเติม'}
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          ) : (
            <a
              href={ad.targetUrl || '#'}
              target={ad.targetUrl.startsWith('http') ? '_blank' : undefined}
              rel="noopener noreferrer"
              onClick={handleClick}
              className={`mt-1 inline-flex w-full items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
                isDarkSurface
                  ? 'bg-white text-blue-700 hover:bg-sky-50'
                  : 'bg-gradient-to-r from-sky-500 to-blue-600 text-white hover:from-sky-600 hover:to-blue-700 shadow-sm shadow-sky-500/25'
              }`}
            >
              {ad.ctaText || 'ดูเพิ่มเติม'}
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          )}
        </div>
      </div>
    );
  }

  // 3. Wide Banner Slots (home-hero-banner, home-mid-leaderboard, article-inline)
  if (ad.style === 'image-clean' && ad.imageUrl) {
    const inner = (
      <div
        className={`group relative overflow-hidden rounded-2xl border border-sky-200/80 bg-white shadow-md shadow-sky-900/5 transition hover:shadow-xl dark:border-sky-800/70 dark:bg-[#0D1E3B] ${className}`}
      >
        <img
          src={resolveAssetUrl(ad.imageUrl)}
          alt={ad.title || 'แบนเนอร์โฆษณา'}
          className="max-h-72 w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.015]"
        />
        {ad.badgeText && (
          <span className="absolute right-3 top-3 rounded-full bg-slate-950/70 px-3 py-0.5 text-[11px] font-bold text-white backdrop-blur-sm">
            {ad.badgeText}
          </span>
        )}
      </div>
    );
    if (internalRoute) {
      return <Link to={internalRoute} onClick={handleClick} className="block">{inner}</Link>;
    }
    if (ad.targetUrl) {
      return (
        <a
          href={ad.targetUrl}
          target={ad.targetUrl.startsWith('http') ? '_blank' : undefined}
          rel="noopener noreferrer"
          onClick={handleClick}
          className="block"
        >
          {inner}
        </a>
      );
    }
    return inner;
  }

  const wideStyle =
    ad.style === 'royal-gradient'
      ? 'bg-gradient-to-r from-[#0B2356] via-[#1D4ED8] to-[#0EA5E9] text-white border-blue-400/30'
      : ad.style === 'ice-glass'
        ? 'bg-gradient-to-r from-sky-50 via-white to-blue-50 dark:from-[#0E203E] dark:via-[#11264A] dark:to-[#0C1D3A] text-slate-900 dark:text-white border-sky-200 dark:border-sky-800/60'
        : 'bg-gradient-to-r from-sky-600 via-blue-600 to-blue-800 text-white border-sky-300/30';

  const isLightWide = ad.style === 'ice-glass';

  const ctaButton = internalRoute ? (
    <Link
      to={internalRoute}
      onClick={handleClick}
      className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-5 py-3 text-sm font-bold transition shadow-md ${
        isLightWide
          ? 'bg-gradient-to-r from-sky-500 to-blue-600 text-white hover:from-sky-600 hover:to-blue-700 shadow-sky-500/20'
          : 'bg-white text-blue-700 hover:bg-sky-50 shadow-blue-950/25'
      }`}
    >
      {ad.ctaText || 'ดูรายละเอียด'}
      <ArrowUpRight className="h-4 w-4" />
    </Link>
  ) : (
    <a
      href={ad.targetUrl || '#'}
      target={ad.targetUrl.startsWith('http') ? '_blank' : undefined}
      rel="noopener noreferrer"
      onClick={handleClick}
      className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-5 py-3 text-sm font-bold transition shadow-md ${
        isLightWide
          ? 'bg-gradient-to-r from-sky-500 to-blue-600 text-white hover:from-sky-600 hover:to-blue-700 shadow-sky-500/20'
          : 'bg-white text-blue-700 hover:bg-sky-50 shadow-blue-950/25'
      }`}
    >
      {ad.ctaText || 'ดูรายละเอียด'}
      <ArrowUpRight className="h-4 w-4" />
    </a>
  );

  return (
    <div
      className={`group relative overflow-hidden rounded-2xl border shadow-md shadow-sky-900/5 transition-all hover:shadow-xl hover:shadow-sky-500/15 ${wideStyle} ${className}`}
    >
      {ad.style === 'image' && ad.imageUrl && (
        <>
          <img
            src={resolveAssetUrl(ad.imageUrl)}
            alt={ad.title}
            className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.03]"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#06183D]/92 via-[#0C2B68]/75 to-[#0EA5E9]/25" />
        </>
      )}

      {/* Decorative ambient constellation ring */}
      {ad.style !== 'image' && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-16 h-56 w-56 rounded-full bg-white/10 blur-2xl"
        />
      )}

      <div className="relative z-10 flex flex-col justify-between gap-5 p-6 sm:flex-row sm:items-center sm:p-7">
        <div className="max-w-2xl space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-0.5 text-xs font-bold ${
                isLightWide
                  ? 'bg-sky-100 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300'
                  : 'bg-white/20 text-white backdrop-blur-sm'
              }`}
            >
              <Megaphone className="h-3.5 w-3.5" />
              {ad.badgeText || 'โฆษณา / โปรโมท'}
            </span>
            <span
              className={`text-[11px] font-semibold uppercase tracking-wider ${
                isLightWide ? 'text-slate-400' : 'text-sky-100/75'
              }`}
            >
              Astralia Showcase
            </span>
          </div>
          <h3 className="text-lg font-extrabold tracking-tight sm:text-xl">{ad.title}</h3>
          <p
            className={`text-sm leading-relaxed ${
              isLightWide ? 'text-slate-600 dark:text-slate-300' : 'text-sky-50/90'
            }`}
          >
            {ad.subtitle}
          </p>
        </div>
        {ctaButton}
      </div>
    </div>
  );
};
