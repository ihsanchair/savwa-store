"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { IconPlus, IconSearch } from "./Icons";

export type ListItem = {
  id: string;
  name: string;
  size: string;
  category: string;
  categoryLabel: string;
  color: string;
  stock: number;
  state: "aman" | "menipis" | "habis";
  active: boolean;
  missingCost: boolean;
};

const DOT = { aman: "bg-[#22A05B]", menipis: "bg-[#EA7A2B]", habis: "bg-[#D64545]" };
const FILTERS = [
  { key: "semua", label: "Semua" },
  { key: "habis", label: "Habis" },
  { key: "menipis", label: "Menipis" },
  { key: "modal", label: "Tanpa modal" },
  { key: "nonaktif", label: "Disembunyikan" },
] as const;

export default function ProductList({ items, selected }: { items: ListItem[]; selected?: string }) {
  const [q, setQ] = useState("");
  const [f, setF] = useState<(typeof FILTERS)[number]["key"]>("semua");

  const counts = useMemo(
    () => ({
      semua: items.length,
      habis: items.filter((i) => i.active && i.state === "habis").length,
      menipis: items.filter((i) => i.active && i.state === "menipis").length,
      modal: items.filter((i) => i.active && i.missingCost).length,
      nonaktif: items.filter((i) => !i.active).length,
    }),
    [items],
  );

  const shown = items.filter((i) => {
    if (q && !`${i.name} ${i.size} ${i.categoryLabel}`.toLowerCase().includes(q.toLowerCase())) return false;
    if (f === "habis") return i.active && i.state === "habis";
    if (f === "menipis") return i.active && i.state === "menipis";
    if (f === "modal") return i.active && i.missingCost;
    if (f === "nonaktif") return !i.active;
    return true;
  });

  const groups = [...new Set(shown.map((i) => i.categoryLabel))];

  return (
    <div className="flex h-full flex-col">
      <div className="space-y-2.5 p-4 pb-3">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">Produk</h2>
          <Link
            href="/admin/produk/baru"
            className="inline-flex items-center gap-1 rounded-full border border-[#E7E5E4] px-2.5 py-1 text-xs font-medium hover:bg-[#F4F3F1]"
          >
            <IconPlus className="h-3.5 w-3.5" /> Tambah
          </Link>
        </div>
        <label className="flex items-center gap-2 rounded-xl border border-[#E7E5E4] bg-[#FAFAF9] px-3 py-2 text-sm text-[#A8A29E]">
          <IconSearch className="h-4 w-4" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={`Cari ${items.length} produk…`}
            className="w-full bg-transparent text-[#1C1917] outline-none placeholder:text-[#A8A29E]"
          />
        </label>
        <div className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-0.5">
          {FILTERS.map((x) => (
            <button
              key={x.key}
              onClick={() => setF(x.key)}
              className={`shrink-0 rounded-full border px-2.5 py-1 text-xs font-medium ${
                f === x.key ? "border-[#1C1917] bg-[#1C1917] text-white" : "border-[#E7E5E4] bg-white text-[#1C1917]"
              }`}
            >
              {x.label} <span className={f === x.key ? "text-white/60" : "text-[#A8A29E]"}>{counts[x.key]}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-2 pb-4">
        {groups.length === 0 && <p className="px-3 py-6 text-center text-sm text-[#A8A29E]">Tidak ada produk.</p>}
        {groups.map((g) => (
          <div key={g} className="mb-2">
            <p className="px-2 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wide text-[#A8A29E]">{g}</p>
            {shown
              .filter((i) => i.categoryLabel === g)
              .map((i) => (
                <Link
                  key={i.id}
                  href={`/admin/produk/${encodeURIComponent(i.id)}`}
                  className={`flex items-center gap-3 rounded-xl px-2 py-2 ${
                    selected === i.id ? "bg-[#F4F3F1]" : "hover:bg-[#FAFAF9]"
                  } ${i.active ? "" : "opacity-50"}`}
                >
                  <span className="h-8 w-8 shrink-0 rounded-lg" style={{ background: i.color }} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{i.name}</span>
                    <span className="block truncate text-xs text-[#A8A29E]">
                      {i.size}
                      {i.missingCost && i.active ? " · tanpa modal" : ""}
                    </span>
                  </span>
                  <span className="flex items-center gap-1.5 text-xs tabular-nums text-[#78716C]">
                    <span className={`h-1.5 w-1.5 rounded-full ${DOT[i.state]}`} />
                    {i.stock}
                  </span>
                </Link>
              ))}
          </div>
        ))}
      </div>
    </div>
  );
}
