"use client";

import { useState } from "react";

export type PickProduct = {
  id: string;
  name: string;
  size: string;
  price: number;
};

const rp = (n: number) => "Rp" + n.toLocaleString("id-ID");

export default function LineBuilder({ products, initial }: { products: PickProduct[]; initial?: string }) {
  const start = initial && products.some((p) => p.id === initial) ? initial : undefined;
  const [lines, setLines] = useState<{ id: string; qty: number }[]>(start ? [{ id: start, qty: 1 }] : []);
  const [pick, setPick] = useState(start ?? products[0]?.id ?? "");

  const add = () => {
    if (!pick) return;
    setLines((l) => {
      const ex = l.find((x) => x.id === pick);
      return ex
        ? l.map((x) => (x.id === pick ? { ...x, qty: x.qty + 1 } : x))
        : [...l, { id: pick, qty: 1 }];
    });
  };
  const byId = (id: string) => products.find((p) => p.id === id)!;
  const total = lines.reduce((s, l) => s + l.qty * byId(l.id).price, 0);

  return (
    <div className="space-y-3">
      <input type="hidden" name="items" value={JSON.stringify(lines)} />
      <div className="flex gap-2">
        <select
          value={pick}
          onChange={(e) => setPick(e.target.value)}
          className="min-w-0 flex-1 rounded-lg border border-[#E7E5E4] bg-white px-3 py-2 text-sm"
        >
          {products.map((p) => (
            <option key={p.id} value={p.id}>
              {p.size} · {p.name} ({rp(p.price)})
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={add}
          className="shrink-0 rounded-lg bg-[#2E241C] px-4 py-2 text-sm font-semibold text-white"
        >
          Tambah
        </button>
      </div>
      {lines.length > 0 && (
        <ul className="divide-y divide-[#F0EEEB] rounded-lg border border-[#E7E5E4] bg-white text-sm">
          {lines.map((l) => (
            <li key={l.id} className="flex items-center gap-2 px-3 py-2">
              <span className="min-w-0 flex-1 truncate">
                {byId(l.id).size} {byId(l.id).name}
              </span>
              <input
                type="number"
                min={1}
                max={99}
                value={l.qty}
                onChange={(e) =>
                  setLines((ls) =>
                    ls.map((x) => (x.id === l.id ? { ...x, qty: Math.max(1, Number(e.target.value) || 1) } : x)),
                  )
                }
                className="w-16 rounded border border-[#E7E5E4] px-2 py-1 text-center"
              />
              <span className="w-24 text-right font-semibold">{rp(l.qty * byId(l.id).price)}</span>
              <button
                type="button"
                onClick={() => setLines((ls) => ls.filter((x) => x.id !== l.id))}
                className="text-lg leading-none text-[#78716C]"
                aria-label="Hapus"
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
      <p className="text-right text-sm font-bold">Subtotal {rp(total)}</p>
    </div>
  );
}
