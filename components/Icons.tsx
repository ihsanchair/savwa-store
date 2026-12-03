// Ikon garis sederhana (gaya lucide), 24x24, stroke currentColor.
type P = { className?: string };
const base = (className = "h-[18px] w-[18px]") => ({
  className,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
});

export const IconBox = ({ className }: P) => (
  <svg {...base(className)}>
    <path d="M21 8 12 3 3 8v8l9 5 9-5V8Z" />
    <path d="m3 8 9 5 9-5M12 13v8" />
  </svg>
);
export const IconReceipt = ({ className }: P) => (
  <svg {...base(className)}>
    <path d="M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2V3Z" />
    <path d="M9 8h6M9 12h6" />
  </svg>
);
export const IconTruck = ({ className }: P) => (
  <svg {...base(className)}>
    <path d="M3 6h11v10H3zM14 10h4l3 3v3h-7" />
    <circle cx="7" cy="18" r="1.6" />
    <circle cx="17" cy="18" r="1.6" />
  </svg>
);
export const IconUsers = ({ className }: P) => (
  <svg {...base(className)}>
    <circle cx="9" cy="8" r="3.2" />
    <path d="M3 20c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5M16 4.8a3 3 0 0 1 0 6.2M18 14.8c1.9.6 3 2.4 3 5.2" />
  </svg>
);
export const IconChart = ({ className }: P) => (
  <svg {...base(className)}>
    <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />
  </svg>
);
export const IconPlus = ({ className }: P) => (
  <svg {...base(className)}>
    <path d="M12 5v14M5 12h14" />
  </svg>
);
export const IconLogout = ({ className }: P) => (
  <svg {...base(className)}>
    <path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10" />
  </svg>
);
export const IconSearch = ({ className }: P) => (
  <svg {...base(className)}>
    <circle cx="11" cy="11" r="6.5" />
    <path d="m20 20-4-4" />
  </svg>
);
export const IconChevronLeft = ({ className }: P) => (
  <svg {...base(className)}>
    <path d="m15 6-6 6 6 6" />
  </svg>
);
export const IconChevronRight = ({ className }: P) => (
  <svg {...base(className)}>
    <path d="m9 6 6 6-6 6" />
  </svg>
);
export const IconCheck = ({ className }: P) => (
  <svg {...base(className)}>
    <path d="m5 12 4.5 4.5L19 7" />
  </svg>
);
export const IconWhatsapp = ({ className }: P) => (
  <svg {...base(className)}>
    <path d="M4 20l1.3-3.9A8 8 0 1 1 8 18.8L4 20Z" />
    <path d="M9 9.5c.3 2 2.2 4.2 4.6 4.8l1.2-1.2 1.7.8" />
  </svg>
);
export const IconStore = ({ className }: P) => (
  <svg {...base(className)}>
    <path d="M4 9h16l-1-5H5L4 9ZM5 9v11h14V9M10 20v-6h4v6" />
  </svg>
);
export const IconActivity = ({ className }: P) => (
  <svg {...base(className)}>
    <path d="M3 12h4l3-7 4 14 3-7h4" />
  </svg>
);
