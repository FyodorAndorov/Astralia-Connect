export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const idx = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
  const val = bytes / Math.pow(1024, idx);
  return `${val >= 100 || idx === 0 ? val.toFixed(0) : val.toFixed(val >= 10 ? 1 : 2)} ${units[idx]}`;
}

export function formatNumber(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 10_000) return `${(n / 1_000).toFixed(1)}K`;
  return new Intl.NumberFormat('th-TH').format(n);
}

export function formatThaiDate(dateStr: string, lang: 'th' | 'en' = 'th'): string {
  if (!dateStr) return '-';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return new Intl.DateTimeFormat(lang === 'th' ? 'th-TH' : 'en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(d);
}

export function formatDateTime(dateStr: string, lang: 'th' | 'en' = 'th'): string {
  if (!dateStr) return '-';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return new Intl.DateTimeFormat(lang === 'th' ? 'th-TH' : 'en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(d);
}

export function slugify(input: string): string {
  const cleaned = input
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}\s-]/gu, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  return cleaned || `item-${Date.now().toString(36)}`;
}

export function estimateReadTime(text: string): number {
  const plain = text.replace(/[#*`>_[\]()-]/g, ' ').trim();
  if (!plain) return 1;
  // Thai has no spaces between words; approximate ~5 chars per word for Thai script + space-split for Latin
  const thaiChars = (plain.match(/[\u0E00-\u0E7F]/g) || []).length;
  const latinWords = plain
    .replace(/[\u0E00-\u0E7F]+/g, ' ')
    .split(/\s+/)
    .filter(Boolean).length;
  const totalWords = Math.round(thaiChars / 4.8) + latinWords;
  return Math.max(1, Math.ceil(totalWords / 200));
}

export function generateId(prefix = 'id'): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function isAdWithinSchedule(startDate?: string, endDate?: string): boolean {
  const now = new Date();
  if (startDate) {
    const start = new Date(startDate);
    if (!Number.isNaN(start.getTime()) && now < start) return false;
  }
  if (endDate) {
    const end = new Date(endDate);
    end.setHours(23, 59, 59, 999);
    if (!Number.isNaN(end.getTime()) && now > end) return false;
  }
  return true;
}

export function resolveAssetUrl(url?: string): string {
  if (!url) return '';
  if (
    url.startsWith('http://') ||
    url.startsWith('https://') ||
    url.startsWith('data:') ||
    url.startsWith('blob:') ||
    url.startsWith('./') ||
    url.startsWith('/')
  ) {
    return url;
  }
  return `./${url}`;
}
