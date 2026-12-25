import type { SVGProps } from "react";

const base: SVGProps<SVGSVGElement> = {
  width: 20,
  height: 20,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
};

const PATHS: Record<string, React.ReactNode> = {
  spark: <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z" />,
  globe: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z" />
    </>
  ),
  code: <path d="M8 7l-5 5 5 5M16 7l5 5-5 5M13.5 4l-3 16" />,
  server: (
    <>
      <rect x="3" y="4" width="18" height="7" rx="2" />
      <rect x="3" y="13" width="18" height="7" rx="2" />
      <path d="M7 7.5h.01M7 16.5h.01" />
    </>
  ),
  phone: (
    <>
      <rect x="7" y="2.5" width="10" height="19" rx="2.5" />
      <path d="M11 18.5h2" />
    </>
  ),
  shield: <path d="M12 3l8 3v6c0 4.4-3.2 7.7-8 9-4.8-1.3-8-4.6-8-9V6l8-3z" />,
  palette: (
    <>
      <path d="M12 21a9 9 0 110-18c5 0 9 3.6 9 8 0 2.5-2 4-4 4h-1.5c-1 0-1.5.8-1.5 1.6 0 .5.2.9.4 1.3.3.5-.1 1.1-.6 1.1H12z" />
      <circle cx="7.5" cy="11" r="1" />
      <circle cx="10.5" cy="7.5" r="1" />
      <circle cx="15" cy="8" r="1" />
    </>
  ),
  check: <path d="M4 12.5l5 5L20 6.5" />,
  chain: <path d="M10 14a4 4 0 005.7 0l3-3A4 4 0 1013 5.3l-1 1M14 10a4 4 0 00-5.7 0l-3 3A4 4 0 0011 18.7l1-1" />,
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
};

export function CatIcon({ icon, size = 20 }: { icon: string; size?: number }) {
  return (
    <svg {...base} width={size} height={size} aria-hidden>
      {PATHS[icon] ?? PATHS.code}
    </svg>
  );
}

export function ArrowIcon() {
  return (
    <svg {...base} width={15} height={15} aria-hidden>
      {PATHS.arrow}
    </svg>
  );
}
