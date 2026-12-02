import Link from "next/link";
import type { Metadata } from "next";
import { requireAuth } from "@/lib/auth";
import { logoutAction } from "../actions";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Dashboard | Savwa",
  robots: { index: false, follow: false },
};

const NAV = [
  { href: "/admin", label: "Rekap" },
  { href: "/admin/pesanan", label: "Pesanan" },
  { href: "/admin/stok", label: "Stok" },
  { href: "/admin/belanja", label: "Belanja" },
  { href: "/admin/pelanggan", label: "Pelanggan" },
];

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  await requireAuth();
  return (
    <div className="min-h-screen bg-[#F4EFE6] pb-20 text-[#3B2418] sm:pb-0">
      <header className="sticky top-0 z-20 border-b border-[#E0D2BA] bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <span className="text-lg font-bold text-[#7A2E1E]">savwa · dashboard</span>
          <nav className="hidden gap-1 sm:flex">
            {NAV.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                className="rounded-full px-3 py-1.5 text-sm font-medium hover:bg-[#F4EFE6]"
              >
                {n.label}
              </Link>
            ))}
          </nav>
          <form action={logoutAction}>
            <button className="text-sm text-[#6B4A36] underline">Keluar</button>
          </form>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-5">{children}</main>
      <nav className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-5 border-t border-[#E0D2BA] bg-white sm:hidden">
        {NAV.map((n) => (
          <Link key={n.href} href={n.href} className="py-3 text-center text-xs font-semibold">
            {n.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
