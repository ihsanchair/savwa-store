// Data & perhitungan untuk halaman manajemen produk.
import { all, wibToday, type ProductRow } from "@/lib/db";

export const CATEGORY_LABEL: Record<ProductRow["category"], string> = {
  reguler: "Toples Reguler",
  mini: "Toples Mini",
  pouch: "Pouch",
  hampers: "Hampers",
  lainnya: "Camilan Lain",
};
export const CATEGORY_KEYS = Object.keys(CATEGORY_LABEL) as ProductRow["category"][];

export type StockState = "aman" | "menipis" | "habis";
export function stockState(p: Pick<ProductRow, "stock" | "min_stock">): StockState {
  if (p.stock <= 0) return "habis";
  if (p.min_stock > 0 && p.stock < p.min_stock) return "menipis";
  return "aman";
}
export const STOCK_STYLE: Record<StockState, { label: string; dot: string; chip: string }> = {
  aman: { label: "Aman", dot: "bg-[#22A05B]", chip: "bg-[#E8F6EE] text-[#17804A]" },
  menipis: { label: "Menipis", dot: "bg-[#EA7A2B]", chip: "bg-[#FDEFE4] text-[#C25E16]" },
  habis: { label: "Habis", dot: "bg-[#D64545]", chip: "bg-[#FCEAEA] text-[#B83232]" },
};

/** Checklist kelengkapan data produk (dipakai di kartu & panel kanan). */
export function checklist(p: ProductRow) {
  return [
    { label: "Harga jual", done: p.price > 0 },
    { label: "Harga modal", done: p.cost != null },
    { label: "Batas minimum stok", done: p.min_stock > 0 },
    { label: "Stok tercatat", done: p.stock > 0 || !!p.sold_out },
    { label: "Tampil di toko", done: !!p.active },
  ];
}

export function addDays(date: string, n: number): string {
  const d = new Date(date + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

export type DayActivity = { date: string; sold: number; pending: number; restock: number };

/** Aktivitas per hari (WIB) selama `days` hari terakhir; opsional untuk satu produk. */
export async function activity(days: number, productId?: string): Promise<DayActivity[]> {
  const today = wibToday();
  const start = addDays(today, -(days - 1));
  const pf = productId ? " AND i.product_id = ?" : "";
  const pp = productId ? " AND pi.product_id = ?" : "";
  const args = productId ? [start, productId] : [start];
  const [orders, buys] = await Promise.all([
    all<{ d: string; sold: number; pending: number }>(
      `SELECT date(datetime(o.created_at,'+7 hours')) d,
              SUM(CASE WHEN o.status IN ('dibayar','dikirim','selesai') THEN i.qty ELSE 0 END) sold,
              SUM(CASE WHEN o.status = 'baru' THEN i.qty ELSE 0 END) pending
       FROM order_items i JOIN orders o ON o.id = i.order_id
       WHERE date(datetime(o.created_at,'+7 hours')) >= ?${pf}
       GROUP BY d`,
      ...args,
    ),
    all<{ d: string; restock: number }>(
      `SELECT p.date d, SUM(pi.qty) restock
       FROM purchase_items pi JOIN purchases p ON p.id = pi.purchase_id
       WHERE p.date >= ?${pp} GROUP BY d`,
      ...args,
    ),
  ]);
  const map = new Map<string, DayActivity>();
  for (let i = 0; i < days; i++) {
    const date = addDays(start, i);
    map.set(date, { date, sold: 0, pending: 0, restock: 0 });
  }
  for (const o of orders) {
    const r = map.get(o.d);
    if (r) {
      r.sold = o.sold;
      r.pending = o.pending;
    }
  }
  for (const b of buys) {
    const r = map.get(b.d);
    if (r) r.restock = b.restock;
  }
  return [...map.values()];
}

export function shortDate(date: string): string {
  return new Date(date + "T00:00:00Z").toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
}

export async function loadProducts() {
  const rows = await all<ProductRow>("SELECT * FROM products ORDER BY sort, name");
  const items = rows.map((p) => ({
    id: p.id,
    name: p.name,
    size: p.size,
    category: p.category,
    categoryLabel: CATEGORY_LABEL[p.category] ?? p.category,
    color: p.color,
    stock: p.stock,
    state: stockState(p),
    active: !!p.active,
    missingCost: p.cost == null,
  }));
  return { rows, items };
}

export function pctChange(now: number, before: number): number | null {
  if (!before) return null;
  return Math.round(((now - before) / before) * 1000) / 10;
}
