import React from 'react';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showTagline?: boolean;
  tagline?: string;
  siteName?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  size = 'md',
  showTagline = false,
  tagline,
  siteName = 'Astralia Connect',
}) => {
  const iconSize = size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-12 w-12' : 'h-9 w-9';
  const titleSize =
    size === 'sm' ? 'text-base' : size === 'lg' ? 'text-2xl' : 'text-lg';

  const words = siteName.trim().split(/\s+/);
  const firstWord = words[0] || 'Astralia';
  const restWords = words.slice(1).join(' ');

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div
        className={`${iconSize} relative flex shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-sky-400 via-sky-500 to-blue-700 shadow-md shadow-sky-500/25 ring-1 ring-white/30`}
      >
        <svg viewBox="0 0 64 64" fill="none" className="h-[82%] w-[82%]" aria-hidden="true">
          <circle
            cx="32"
            cy="32"
            r="22"
            stroke="white"
            strokeOpacity="0.28"
            strokeWidth="2"
            strokeDasharray="4 4"
          />
          <path
            d="M32 10L36.8 27.2L54 32L36.8 36.8L32 54L27.2 36.8L10 32L27.2 27.2L32 10Z"
            fill="white"
          />
          <circle cx="49" cy="15" r="3.2" fill="#BAE6FD" />
          <circle cx="15" cy="49" r="2.5" fill="#E0F2FE" />
        </svg>
      </div>
      <div className="flex flex-col leading-tight">
        <span className={`${titleSize} font-extrabold tracking-tight text-slate-900 dark:text-white`}>
          <span>{firstWord}</span>
          {restWords && (
            <span className="ml-1 bg-gradient-to-r from-sky-500 to-blue-700 bg-clip-text text-transparent dark:from-sky-300 dark:to-blue-400">
              {restWords}
            </span>
          )}
        </span>
        {showTagline && tagline && (
          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 line-clamp-1">
            {tagline}
          </span>
        )}
      </div>
    </div>
  );
};
