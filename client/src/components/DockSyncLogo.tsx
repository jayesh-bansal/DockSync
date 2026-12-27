import React, { useId } from 'react';

interface DockSyncLogoProps {
  size?: 'sm' | 'md' | 'lg';
  dark?: boolean;
  showText?: boolean;
}

export const DockSyncLogo: React.FC<DockSyncLogoProps> = ({
  size = 'md',
  dark = false,
  showText = true,
}) => {
  const uid = useId().replace(/:/g, '');
  const gradId = `dsGrad-${uid}`;
  const shineId = `dsShine-${uid}`;

  const iconSize =
    size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-12 w-12' : 'h-10 w-10';
  const textSize =
    size === 'sm' ? 'text-base' : size === 'lg' ? 'text-2xl' : 'text-lg';

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        viewBox="0 0 64 64"
        fill="none"
        className={`${iconSize} shrink-0 drop-shadow-sm transition-transform duration-200 group-hover:scale-105`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#4F46E5" />
            <stop offset="52%" stopColor="#0EA5E9" />
            <stop offset="100%" stopColor="#10B981" />
          </linearGradient>
          <linearGradient id={shineId} x1="8" y1="4" x2="40" y2="40" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
        </defs>
        <rect width="64" height="64" rx="16" fill={`url(#${gradId})`} />
        <rect x="2" y="2" width="60" height="60" rx="14" fill={`url(#${shineId})`} />
        <path
          d="M14 26L32 14L50 26V47C50 48.6569 48.6569 50 47 50H17C15.3431 50 14 48.6569 14 47V26Z"
          stroke="white"
          strokeWidth="3.2"
          strokeLinejoin="round"
        />
        <path
          d="M22 33H39M39 33L34.5 28.5M39 33L34.5 37.5"
          stroke="white"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M42 42H25M25 42L29.5 37.5M25 42L29.5 46.5"
          stroke="#D1FAE5"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      {showText && (
        <span className="flex flex-col leading-none">
          <span
            className={`${textSize} font-extrabold tracking-tight ${
              dark ? 'text-white' : 'text-slate-900'
            }`}
          >
            Dock
            <span className="bg-gradient-to-r from-indigo-500 via-sky-500 to-emerald-500 bg-clip-text text-transparent">
              Sync
            </span>
          </span>
          {size !== 'sm' && (
            <span
              className={`mt-0.5 text-[10px] font-semibold uppercase tracking-[0.16em] ${
                dark ? 'text-slate-400' : 'text-slate-400'
              }`}
            >
              Freight Flow
            </span>
          )}
        </span>
      )}
    </span>
  );
};
