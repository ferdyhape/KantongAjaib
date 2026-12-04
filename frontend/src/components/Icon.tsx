import type { ReactNode } from 'react'

// Simple line icons (Feather style). Decorative: a label is always present in text or aria-label.
const paths: Record<string, ReactNode> = {
  plus: <path d="M12 5v14M5 12h14" />,
  home: <path d="M3 11l9-8 9 8M5 10v10h14V10" />,
  gear: (
    <>
      <path d="M4 7h9M19 7h1M4 17h1M11 17h9" />
      <circle cx="16" cy="7" r="2.5" />
      <circle cx="8" cy="17" r="2.5" />
    </>
  ),
  moon: <path d="M21 13A9 9 0 1111 3a7 7 0 0010 10z" />,
  out: <path d="M9 4H5v16h4M16 8l4 4-4 4M20 12H9" />,
  up: <path d="M12 19V5M5 12l7-7 7 7" />,
  search: <path d="M11 4a7 7 0 100 14 7 7 0 000-14zM20 20l-4-4" />,
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  share: <path d="M12 15V4M8 8l4-4 4 4M5 13v6a1 1 0 001 1h12a1 1 0 001-1v-6" />,
  swap: <path d="M7 4L3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7" />,
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  food: <path d="M6 3v8a3 3 0 003 3v7M9 3v6M12 3v6M17 21V3c-2 1-3 4-3 8h3" />,
  bus: (
    <>
      <rect x="4" y="3" width="16" height="14" rx="3" />
      <path d="M4 11h16M8 21v-4M16 21v-4" />
    </>
  ),
  bolt: <path d="M13 2L4 14h7l-1 8 9-12h-7z" />,
  coin: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v10M9.5 9.5C10 8.6 11 8 12 8c1.7 0 2.5 1 2.5 2s-.8 1.7-2.5 2-2.5 1-2.5 2 .8 2 2.5 2c1 0 2-.5 2.5-1.5" />
    </>
  ),
  close: <path d="M6 6l12 12M18 6L6 18" />,
  archive: <path d="M3 4h18v4H3zM5 8v12h14V8M10 12h4" />,
  restore: <path d="M3 12a9 9 0 109-9 9 9 0 00-7 3.5M3 4v4h4" />,
  tag: <path d="M3 12V3h9l9 9-9 9zM8 8h.01" />,
  calendar: <path d="M4 5h16v15H4zM4 10h16M8 3v4M16 3v4" />,
  mail: <path d="M3 5h18v14H3zM3 6l9 7 9-7" />,
  globe: <path d="M12 3a9 9 0 100 18 9 9 0 000-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" />,
  wallet: <path d="M3 7h16a2 2 0 012 2v10H5a2 2 0 01-2-2zM3 7l12-3v3M16 14h.01" />,
  palette: <path d="M12 3a9 9 0 100 18c1.5 0 2-1 1.5-2s0-2 1.5-2h2a3 3 0 003-3A9 9 0 0012 3zM7.5 11h.01M10 7.5h.01M14.5 7.5h.01" />,
  download: <path d="M12 4v11M7 11l5 5 5-5M4 20h16" />,
  bell: <path d="M6 16V11a6 6 0 1112 0v5l2 2H4zM10 21h4" />,
  chev: <path d="M9 6l6 6-6 6" />,
  lock: <path d="M5 11h14v9H5zM8 11V8a4 4 0 118 0v3" />,
  bag: <path d="M5 8h14l-1 12H6zM9 8V6a3 3 0 016 0v2" />,
  chart: <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />,
  calc: (
    <>
      <rect x="5" y="3" width="14" height="18" rx="2" />
      <path d="M8 7h8M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01" />
    </>
  ),
  pencil: <path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4" />,
  copy: <path d="M8 8h12v12H8zM16 8V4H4v12h4" />,
  doc: <path d="M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h7" />,
  alert: <path d="M12 3L2 20h20zM12 10v5M12 18h.01" />,
  loan: <path d="M12 3a9 9 0 100 18 9 9 0 000-18zM15 9l-6 6M9 10v5h5" />,
  more: <path d="M5 12h.01M12 12h.01M19 12h.01" />,
  eye: <path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 100 6 3 3 0 000-6z" />,
  'eye-off': <path d="M3 3l18 18M10.6 6.1A9.6 9.6 0 0112 6c6 0 10 6 10 6a17 17 0 01-3.2 3.9M6.6 6.7A17 17 0 002 12s4 6 10 6a9.5 9.5 0 004.2-1M9.9 9.9a3 3 0 004.2 4.2" />,
  minus: <path d="M5 12h14" />,
  back: <path d="M15 6l-6 6 6 6" />,
}

export type IconName = keyof typeof paths

export default function Icon({ name }: { name: IconName }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="22"
      height="22"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  )
}
