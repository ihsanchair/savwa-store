import { env } from "cloudflare:workers";

export const getDB = (): D1Database => env.DB;

export async function all<T = Record<string, unknown>>(
  sql: string,
  ...args: unknown[]
): Promise<T[]> {
  const r = await getDB()
    .prepare(sql)
    .bind(...args)
    .all<T>();
  return r.results;
}

export async function first<T = Record<string, unknown>>(
  sql: string,
  ...args: unknown[]
): Promise<T | null> {
  return getDB()
    .prepare(sql)
    .bind(...args)
    .first<T>();
}

export const stmt = (sql: string, ...args: unknown[]) =>
  getDB()
    .prepare(sql)
    .bind(...args);

export const batch = (statements: D1PreparedStatement[]) =>
  getDB().batch(statements);

// ---- Tipe baris ----
export type ProductRow = {
  id: string;
  name: string;
  category: "reguler" | "mini" | "pouch" | "hampers" | "lainnya";
  size: string;
  price: number;
  cost: number | null;
  stock: number;
  min_stock: number;
  color: string;
  note: string | null;
  sold_out: number;
  best_seller: number;
  active: number;
  sort: number;
};

export type OrderStatus = "baru" | "dibayar" | "dikirim" | "selesai" | "batal";
export const STATUSES: OrderStatus[] = [
  "baru",
  "dibayar",
  "dikirim",
  "selesai",
  "batal",
];
export const STATUS_LABEL: Record<OrderStatus, string> = {
  baru: "Baru",
  dibayar: "Dibayar",
  dikirim: "Dikirim",
  selesai: "Selesai",
  batal: "Batal",
};

// ---- Format tanggal (WIB) ----
export function parseDb(ts: string): Date {
  return new Date(ts.includes("T") ? ts : ts.replace(" ", "T") + "Z");
}
export function fmtDateTime(ts: string): string {
  return parseDb(ts).toLocaleString("id-ID", {
    timeZone: "Asia/Jakarta",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}
export function fmtDate(ts: string): string {
  return parseDb(ts.length === 10 ? ts + "T00:00:00Z" : ts).toLocaleDateString(
    "id-ID",
    { timeZone: "Asia/Jakarta", day: "numeric", month: "short", year: "numeric" },
  );
}

export function waLink(phone: string | null, text?: string): string | null {
  if (!phone) return null;
  let d = phone.replace(/\D/g, "");
  if (d.startsWith("0")) d = "62" + d.slice(1);
  if (d.length < 8) return null;
  return `https://wa.me/${d}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}

/** Tanggal hari ini (YYYY-MM-DD) menurut WIB. */
export function wibToday(): string {
  return new Date(Date.now() + 7 * 3600 * 1000).toISOString().slice(0, 10);
}
