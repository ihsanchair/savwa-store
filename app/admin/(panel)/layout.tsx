import Link from "next/link";
import type { Metadata } from "next";
import { requireAuth } from "@/lib/auth";
import { logoutAction } from "../actions";
import { BottomNav, RailNav } from "@/components/AdminNav";
import { IconLogout, IconPlus, IconStore } from "@/components/Icons";
import { Logo, LogoMark } from "@/components/Logo";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Dashboard | Savwa",
  robots: { index: false, follow: false },
};

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  await requireAuth();
  return (
    <div className="min-h-screen bg-[#F4F3F1] text-[#1C1917] lg:p-3">
      <div className="min-h-screen lg:flex lg:min-h-[calc(100vh-24px)] lg:overflow-hidden lg:rounded-2xl lg:border lg:border-[#E7E5E4] lg:bg-white">
        {/* Rel ikon (desktop) */}
        <aside className="sticky top-0 hidden h-[calc(100vh-24px)] w-16 shrink-0 flex-col items-center gap-2 border-r border-[#E7E5E4] py-4 lg:flex">
          <Link href="/admin" className="mb-3 grid h-10 w-10 place-items-center rounded-xl bg-[#2E241C] text-[#F5F0E8]" title="Savwa">
            <LogoMark className="h-5 w-5" />
          </Link>
          <RailNav />
          <div className="my-2 h-px w-8 bg-[#E7E5E4]" />
          <Link
            href="/admin/pesanan/baru"
            title="Catat pesanan WA"
            className="grid h-10 w-10 place-items-center rounded-xl border border-[#E7E5E4] text-[#1C1917] hover:bg-[#F4F3F1]"
          >
            <IconPlus />
          </Link>
          <div className="mt-auto flex flex-col items-center gap-2">
            <a href="/" target="_blank" title="Lihat toko" className="grid h-10 w-10 place-items-center rounded-xl text-[#A8A29E] hover:bg-[#F4F3F1] hover:text-[#1C1917]">
              <IconStore />
            </a>
            <form action={logoutAction}>
              <button title="Keluar" className="grid h-10 w-10 place-items-center rounded-xl text-[#A8A29E] hover:bg-[#F4F3F1] hover:text-[#1C1917]">
                <IconLogout />
              </button>
            </form>
          </div>
        </aside>

        {/* Bilah atas (ponsel) */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-[#E7E5E4] bg-white/95 px-4 py-3 backdrop-blur lg:hidden">
          <Link href="/admin" className="text-[#2E241C]">
            <Logo className="h-4 w-auto" />
          </Link>
          <div className="flex items-center gap-2">
            <Link
              href="/admin/pesanan/baru"
              className="inline-flex items-center gap-1 rounded-full bg-[#1C1917] px-3 py-1.5 text-xs font-semibold text-white"
            >
              <IconPlus className="h-3.5 w-3.5" /> Pesanan WA
            </Link>
            <form action={logoutAction}>
              <button title="Keluar" className="grid h-8 w-8 place-items-center rounded-full text-[#78716C]">
                <IconLogout className="h-4 w-4" />
              </button>
            </form>
          </div>
        </header>

        <main className="min-w-0 flex-1 pb-24 lg:h-[calc(100vh-24px)] lg:overflow-y-auto lg:pb-0">{children}</main>
      </div>
      <BottomNav />
    </div>
  );
}
