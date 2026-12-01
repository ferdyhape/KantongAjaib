import type { ReactNode } from 'react'

// Ikon garis sederhana (gaya Feather). Dekoratif: label selalu ada di teks atau aria-label.
const paths: Record<string, ReactNode> = {
  plus: <path d="M12 5v14M5 12h14" />,
  home: <path d="M3 11l9-8 9 8M5 10v10h14V10" />,
  gear: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9L17 7M7 17l-2.1 2.1" />
    </>
  ),
  moon: <path d="M21 13A9 9 0 1111 3a7 7 0 0010 10z" />,
  out: <path d="M9 4H5v16h4M16 8l4 4-4 4M20 12H9" />,
  up: <path d="M12 19V5M5 12l7-7 7 7" />,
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
  more: <path d="M5 12h.01M12 12h.01M19 12h.01" />,
}

export default function Icon({ name }: { name: keyof typeof paths }) {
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
