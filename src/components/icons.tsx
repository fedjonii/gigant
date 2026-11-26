import type { SVGProps } from 'react';

type P = SVGProps<SVGSVGElement>;
const base = (p: P) => ({
  width: '1em',
  height: '1em',
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.6,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
  ...p,
});

export const ArrowRight = (p: P) => (
  <svg {...base(p)}>
    <path d="M4 12h15M13 6l6 6-6 6" />
  </svg>
);
export const ArrowLeft = (p: P) => (
  <svg {...base(p)}>
    <path d="M20 12H5M11 6l-6 6 6 6" />
  </svg>
);
export const ArrowDown = (p: P) => (
  <svg {...base(p)}>
    <path d="M12 4v15M6 13l6 6 6-6" />
  </svg>
);
export const Chevron = (p: P) => (
  <svg {...base(p)}>
    <path d="M7 10l5 5 5-5" />
  </svg>
);
export const SearchIcon = (p: P) => (
  <svg {...base(p)}>
    <circle cx="13.5" cy="10.5" r="6" />
    <path d="M9.2 14.8L4 20" />
  </svg>
);
export const Calendar = (p: P) => (
  <svg {...base(p)}>
    <rect x="4" y="5" width="16" height="15" rx="2" />
    <path d="M4 10h16M8 3v4M16 3v4M8 13.5h.01M12 13.5h.01M16 13.5h.01M8 16.5h.01M12 16.5h.01M16 16.5h.01" />
  </svg>
);
export const Send = (p: P) => (
  <svg {...base(p)}>
    <path d="M21 3L10 14M21 3l-6.5 18-3.5-7-7-3.5L21 3z" />
  </svg>
);
export const Phone = (p: P) => (
  <svg {...base(p)}>
    <path d="M5 4h3.5l1.8 4.5-2.3 1.4a11 11 0 005.1 5.1l1.4-2.3L19 14.5V18a2 2 0 01-2 2A14 14 0 013 6a2 2 0 012-2z" />
  </svg>
);
export const Mail = (p: P) => (
  <svg {...base(p)}>
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="M3.5 6.5L12 13l8.5-6.5" />
  </svg>
);
export const Close = (p: P) => (
  <svg {...base(p)}>
    <path d="M5 5l14 14M19 5L5 19" />
  </svg>
);
export const Plus = (p: P) => (
  <svg {...base(p)}>
    <path d="M12 4v16M4 12h16" />
  </svg>
);
export const Sliders = (p: P) => (
  <svg {...base(p)}>
    <path d="M4 7h9M17 7h3M4 17h3M11 17h9" />
    <circle cx="15" cy="7" r="2" />
    <circle cx="9" cy="17" r="2" />
  </svg>
);
export const Pin = (p: P) => (
  <svg {...base(p)}>
    <path d="M12 21s-7-6.2-7-11.5A7 7 0 0119 9.5C19 14.8 12 21 12 21z" />
    <circle cx="12" cy="9.5" r="2.5" />
  </svg>
);
export const Expand = (p: P) => (
  <svg {...base(p)}>
    <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
  </svg>
);
export const Play = (p: P) => (
  <svg {...base(p)}>
    <path d="M8 5l11 7-11 7V5z" fill="currentColor" />
  </svg>
);
export const Star = (p: P) => (
  <svg {...base({ ...p, fill: 'currentColor', stroke: 'none' })}>
    <path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4L2.8 9.5l6.4-.8L12 2.8z" />
  </svg>
);
export const Quote = (p: P) => (
  <svg viewBox="0 0 40 36" width="1em" height="0.9em" fill="currentColor" aria-hidden {...p}>
    <path d="M8 0h8l-2 12c-1.5 9-5 18-12 24 3-7 5-15 4-24H2L8 0zm22 0h8l-2 12c-1.5 9-5 18-12 24 3-7 5-15 4-24h-4l6-12z" />
  </svg>
);

export const WhatsApp = (p: P) => (
  <svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" aria-hidden {...p}>
    <path d="M12.04 2a9.9 9.9 0 00-8.5 15l-1.4 5 5.2-1.36A9.9 9.9 0 1012.04 2zm0 18.1a8.2 8.2 0 01-4.18-1.14l-.3-.18-3.08.8.82-3-.2-.31a8.2 8.2 0 1114.15-4.27 8.2 8.2 0 01-7.21 8.1zm4.5-6.14c-.25-.12-1.46-.72-1.69-.8-.23-.08-.39-.12-.55.12-.17.25-.64.8-.78.97-.14.16-.29.18-.53.06a6.7 6.7 0 01-3.34-2.92c-.25-.43.25-.4.72-1.34.08-.16.04-.3-.02-.43-.06-.12-.55-1.33-.76-1.82-.2-.48-.4-.41-.55-.42h-.47a.9.9 0 00-.65.3 2.74 2.74 0 00-.86 2.04 4.76 4.76 0 001 2.53 10.9 10.9 0 004.18 3.7c1.56.67 2.17.73 2.95.62.48-.07 1.46-.6 1.67-1.18.2-.58.2-1.07.14-1.18-.06-.1-.22-.16-.47-.28z" />
  </svg>
);
export const Viber = (p: P) => (
  <svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" aria-hidden {...p}>
    <path d="M11.4 2C9.2 2 5 2.3 3.2 4c-1.4 1.4-1.8 3.4-1.9 6-.1 2.5-.2 7.2 4.3 8.5v2c0 .4.3.9.8.6.7-.5 2-2 2.6-2.7 2.9.2 5.2-.3 5.5-.4 3.5-.9 6.1-3.4 6.4-8.9.4-6.2-1.6-6.8-2.3-7.3C17.6 2.5 15 2 11.4 2zm.2 1.6c3.1 0 5.3.4 6.3 1.1.6.4 2 .9 1.8 6.3-.3 4.6-2.3 6.6-5.2 7.4-.3.1-2.3.5-4.8.4l-2.6 2.6v-2.9C3.4 17.4 2.6 15 2.7 10.2c.1-2.3.5-3.8 1.6-4.9C5.8 3.9 9.6 3.6 11.6 3.6zm.3 2.1a.4.4 0 000 .8 4.8 4.8 0 014.8 4.9.4.4 0 00.8 0 5.6 5.6 0 00-5.6-5.7zM8.6 6.6a1 1 0 00-.7.2c-.5.4-1 1-.9 1.6.4 1.6 1.4 3.4 3 5 1.5 1.6 3.3 2.6 5 3 .6.1 1.2-.4 1.6-.9.3-.4.3-.9-.1-1.2l-1.5-1.1c-.4-.3-.9-.2-1.2.1l-.5.6c-.2.2-.6.2-.8.1-1.4-.6-2.4-1.7-3-3-.1-.3 0-.6.2-.8l.6-.5c.3-.3.4-.8.1-1.2L9.4 7c-.2-.3-.5-.4-.8-.4zm3.5 1.1a.4.4 0 100 .8 2.8 2.8 0 012.8 2.8.4.4 0 00.8 0 3.6 3.6 0 00-3.6-3.6zm.1 1.8a.4.4 0 000 .8 1 1 0 011 1 .4.4 0 00.8 0 1.8 1.8 0 00-1.8-1.8z" />
  </svg>
);
export const Instagram = (p: P) => (
  <svg {...base(p)}>
    <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17.2" cy="6.8" r=".6" fill="currentColor" />
  </svg>
);
export const Facebook = (p: P) => (
  <svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" aria-hidden {...p}>
    <path d="M13.5 21v-7.5H16l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.5V4.4a20 20 0 00-2.2-.1c-2.2 0-3.7 1.3-3.7 3.8v2.4H8.1v3h2.5V21h2.9z" />
  </svg>
);
