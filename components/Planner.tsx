"use client";

import { useMemo, useState } from "react";

export type PlanProduct = {
  id: string;
  name: string;
  category: "reguler" | "mini" | "pouch";
  stock: number;
  min_stock: number;
  cost: number | null;
};

const rp = (n: number) => "Rp" + n.toLocaleString("id-ID");

// Syarat minimal order dari Loves Semprong
function tokplesTier(eq: number): string {
  if (eq >= 60) return "Pasukan";
  if (eq >= 12) return "Reseller";
  if (eq >= 6) return "Dropship";
  return "belum capai minimal";
}
function pouchTier(n: number): string {
  if (n >= 120) return "Pasukan";
  if (n >= 48) return "Reseller";
  return "belum capai minimal";
}

export default function Planner({
  products,
  action,
  today,
}: {
  products: PlanProduct[];
  action: (fd: FormData) => void | Promise<void>;
  today: string;
}) {
  // Saran awal: kekurangan stok (stok minus atau di bawah batas minimum)
  const [qty, setQty] = useState<Record<string, number>>(() =>
    Object.fromEntries(
      products.map((p) => [p.id, Math.max(0, Math.max(p.min_stock, 0) - p.stock)]),
    ),
  );
  const [cost, setCost] = useState<Record<string, number>>(() =>
    Object.fromEntries(products.map((p) => [p.id, p.cost ?? 0])),
  );

  const t = useMemo(() => {
    let reg = 0,
      mini = 0,
      pouch = 0,
      total = 0;
    for (const p of products) {
      const q = qty[p.id] || 0;
      if (p.category === "reguler") reg += q;
      if (p.category === "mini") mini += q;
      if (p.category === "pouch") pouch += q;
      total += q * (cost[p.id] || 0);
    }
    return { reg, mini, pouch, eq: reg + mini / 2, total };
  }, [qty, cost, products]);

  const items = products
    .filter((p) => (qty[p.id] || 0) > 0)
    .map((p) => ({ id: p.id, qty: qty[p.id], cost: cost[p.id] || 0 }));

  const groups: [string, PlanProduct["category"]][] = [
    ["Toples Reguler", "reguler"],
    ["Toples Mini", "mini"],
    ["Pouch", "pouch"],
  ];

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="items" value={JSON.stringify(items)} />
      <input type="hidden" name="tier" value={t.eq >= 60 ? "pasukan" : t.eq >= 12 || t.pouch >= 48 ? "reseller" : "dropship"} />

      <div className="sticky top-14 lg:top-3 z-10 rounded-2xl border border-[#E7E5E4] bg-white p-3 text-sm border-[#E7E5E4]">
        <p>
          <b>Toples:</b> {t.reg} reguler + {t.mini} mini = <b>{t.eq}</b> setara reguler →{" "}
          <b className={t.eq >= 6 ? "text-green-700" : "text-red-600"}>{tokplesTier(t.eq)}</b>
        </p>
        <p>
          <b>Pouch:</b> {t.pouch} → <b className={t.pouch >= 48 ? "text-green-700" : "text-[#78716C]"}>{pouchTier(t.pouch)}</b>
        </p>
        <p className="mt-1 text-base font-bold">Perkiraan modal: {rp(t.total)}</p>
        {t.eq > 0 && t.pouch > 0 && (
          <p className="mt-1 text-xs text-amber-700">
            Toples dan pouch tidak bisa digabung untuk mencapai minimal, jadi hitung terpisah (atau beli dalam dua invoice).
          </p>
        )}
        <p className="mt-1 text-xs text-[#78716C]">
          Minimal: Dropship 6 reguler/12 mini · Reseller 12 reguler/24 mini/48 pouch · Pasukan 60/120/120.
          2 mini dihitung 1 reguler.
        </p>
      </div>

      {groups.map(([label, cat]) => (
        <section key={cat} className="space-y-1">
          <h3 className="font-semibold">{label}</h3>
          <div className="divide-y divide-[#F0EEEB] rounded-2xl bg-white border border-[#E7E5E4]">
            {products
              .filter((p) => p.category === cat)
              .map((p) => (
                <div key={p.id} className="flex items-center gap-2 px-3 py-2 text-sm">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{p.name}</p>
                    <p className={`text-xs ${p.stock < 0 ? "text-red-600" : "text-[#78716C]"}`}>
                      stok {p.stock}
                    </p>
                  </div>
                  <input
                    aria-label="Harga modal"
                    value={cost[p.id] || ""}
                    placeholder="modal"
                    inputMode="numeric"
                    onChange={(e) => setCost((c) => ({ ...c, [p.id]: Number(e.target.value.replace(/\D/g, "")) }))}
                    className="w-20 rounded border border-[#E7E5E4] px-2 py-1 text-right"
                  />
                  <input
                    aria-label="Jumlah"
                    type="number"
                    min={0}
                    value={qty[p.id] || 0}
                    onChange={(e) => setQty((q) => ({ ...q, [p.id]: Math.max(0, Number(e.target.value) || 0) }))}
                    className="w-16 rounded border border-[#E7E5E4] px-2 py-1 text-center font-semibold"
                  />
                </div>
              ))}
          </div>
        </section>
      ))}

      <div className="space-y-2 rounded-2xl bg-white p-4 border border-[#E7E5E4]">
        <h3 className="font-semibold">Catat belanja ini</h3>
        <p className="text-xs text-[#78716C]">
          Simpan setelah barang benar-benar dipesan/diterima. Stok akan bertambah sesuai jumlah di atas.
        </p>
        <div className="grid grid-cols-2 gap-2">
          <input type="date" name="date" defaultValue={today} className="rounded-lg border border-[#E7E5E4] px-3 py-2 text-sm" />
          <input name="shipping" placeholder="Ongkir dari pusat (Rp)" inputMode="numeric" className="rounded-lg border border-[#E7E5E4] px-3 py-2 text-sm" />
        </div>
        <input name="note" placeholder="Catatan (no. invoice, dll)" className="w-full rounded-lg border border-[#E7E5E4] px-3 py-2 text-sm" />
        <button
          disabled={items.length === 0}
          className="w-full rounded-full bg-[#2E241C] py-2.5 font-semibold text-white disabled:opacity-40"
        >
          Simpan belanja &amp; tambah stok
        </button>
      </div>
    </form>
  );
}
