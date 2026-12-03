"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { IconBox, IconChart, IconReceipt, IconTruck, IconUsers } from "./Icons";

const NAV = [
  { href: "/admin", label: "Produk", Icon: IconBox, match: (p: string) => p === "/admin" || p.startsWith("/admin/produk") },
  { href: "/admin/pesanan", label: "Pesanan", Icon: IconReceipt, match: (p: string) => p.startsWith("/admin/pesanan") },
  { href: "/admin/belanja", label: "Belanja", Icon: IconTruck, match: (p: string) => p.startsWith("/admin/belanja") },
  { href: "/admin/pelanggan", label: "Pelanggan", Icon: IconUsers, match: (p: string) => p.startsWith("/admin/pelanggan") },
  { href: "/admin/rekap", label: "Rekap", Icon: IconChart, match: (p: string) => p.startsWith("/admin/rekap") },
];

export function RailNav() {
  const path = usePathname();
  return (
    <>
      {NAV.map(({ href, label, Icon, match }) => {
        const on = match(path);
        return (
          <Link
            key={href}
            href={href}
            title={label}
            className={`group relative grid h-10 w-10 place-items-center rounded-xl transition ${
              on ? "bg-[#F4F3F1] text-[#1C1917]" : "text-[#A8A29E] hover:bg-[#F4F3F1] hover:text-[#1C1917]"
            }`}
          >
            <Icon />
            <span className="pointer-events-none absolute left-12 z-50 hidden whitespace-nowrap rounded-md bg-[#1C1917] px-2 py-1 text-xs text-white group-hover:block">
              {label}
            </span>
          </Link>
        );
      })}
    </>
  );
}

export function BottomNav() {
  const path = usePathname();
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-[#E7E5E4] bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden">
      {NAV.map(({ href, label, Icon, match }) => {
        const on = match(path);
        return (
          <Link
            key={href}
            href={href}
            className={`flex flex-col items-center gap-0.5 py-2 text-[11px] font-medium ${on ? "text-[#1C1917]" : "text-[#A8A29E]"}`}
          >
            <Icon className="h-5 w-5" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
