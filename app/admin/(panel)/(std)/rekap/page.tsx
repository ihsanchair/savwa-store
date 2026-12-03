import Link from "next/link";
import { all, first, STATUS_LABEL, type OrderStatus } from "@/lib/db";
import { rupiah } from "@/lib/products";

const REV = "o.status IN ('dibayar','dikirim','selesai')";
const MONTH = "strftime('%Y-%m', datetime(o.created_at,'+7 hours'))";

function currentMonth(): string {
  return new Date(Date.now() + 7 * 3600 * 1000).toISOString().slice(0, 7);
}
function shift(m: string, d: number): string {
  const [y, mo] = m.split("-").map(Number);
  const dt = new Date(Date.UTC(y, mo - 1 + d, 1));
  return dt.toISOString().slice(0, 7);
}
function label(m: string): string {
  const [y, mo] = m.split("-").map(Number);
  return new Date(Date.UTC(y, mo - 1, 1)).toLocaleDateString("id-ID", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

export default async function Rekap({
  searchParams,
}: {
  searchParams: Promise<{ bulan?: string }>;
}) {
  const sp = await searchParams;
  const m = /^\d{4}-\d{2}$/.test(sp.bulan ?? "") ? sp.bulan! : currentMonth();

  const [sum, top, trend, statuses, low] = await Promise.all([
    first<{ orders: number; revenue: number; cost: number; profit: number; no_cost: number }>(
      `SELECT COUNT(DISTINCT o.id) orders,
              COALESCE(SUM(i.qty*i.price),0) revenue,
              COALESCE(SUM(CASE WHEN i.cost IS NOT NULL THEN i.qty*i.cost END),0) cost,
              COALESCE(SUM(CASE WHEN i.cost IS NOT NULL THEN i.qty*(i.price-i.cost) END),0) profit,
              COALESCE(SUM(CASE WHEN i.cost IS NULL THEN i.qty*i.price END),0) no_cost
       FROM orders o JOIN order_items i ON i.order_id = o.id
       WHERE ${REV} AND ${MONTH} = ?`,
      m,
    ),
    all<{ name: string; qty: number; revenue: number; profit: number }>(
      `SELECT i.name, SUM(i.qty) qty, SUM(i.qty*i.price) revenue,
              COALESCE(SUM(CASE WHEN i.cost IS NOT NULL THEN i.qty*(i.price-i.cost) END),0) profit
       FROM orders o JOIN order_items i ON i.order_id = o.id
       WHERE ${REV} AND ${MONTH} = ?
       GROUP BY i.product_id ORDER BY qty DESC LIMIT 8`,
      m,
    ),
    all<{ m: string; revenue: number; profit: number }>(
      `SELECT ${MONTH} m, SUM(i.qty*i.price) revenue,
              COALESCE(SUM(CASE WHEN i.cost IS NOT NULL THEN i.qty*(i.price-i.cost) END),0) profit
       FROM orders o JOIN order_items i ON i.order_id = o.id
       WHERE ${REV} GROUP BY m ORDER BY m DESC LIMIT 6`,
    ),
    all<{ status: OrderStatus; c: number }>("SELECT status, COUNT(*) c FROM orders GROUP BY status"),
    all<{ name: string; size: string; stock: number; min_stock: number }>(
      `SELECT name, size, stock, min_stock FROM products
       WHERE active = 1 AND category IN ('reguler','mini','pouch')
         AND (stock < 0 OR (min_stock > 0 AND stock < min_stock))
       ORDER BY stock LIMIT 12`,
    ),
  ]);

  const st = Object.fromEntries(statuses.map((s) => [s.status, s.c])) as Record<string, number>;
  const margin = sum && sum.revenue - sum.no_cost > 0 ? Math.round((sum.profit / (sum.revenue - sum.no_cost)) * 100) : 0;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">Rekap {label(m)}</h1>
        <div className="flex gap-2 text-sm">
          <Link href={`/admin/rekap?bulan=${shift(m, -1)}`} className="rounded-full bg-white px-3 py-1 border border-[#E7E5E4]">
            ‹
          </Link>
          <Link href="/admin/rekap" className="rounded-full bg-white px-3 py-1 border border-[#E7E5E4]">
            Bulan ini
          </Link>
          <Link href={`/admin/rekap?bulan=${shift(m, 1)}`} className="rounded-full bg-white px-3 py-1 border border-[#E7E5E4]">
            ›
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat title="Omzet" value={rupiah(sum?.revenue ?? 0)} />
        <Stat title="Modal" value={rupiah(sum?.cost ?? 0)} />
        <Stat title="Untung" value={rupiah(sum?.profit ?? 0)} accent sub={`margin ${margin}%`} />
        <Stat title="Pesanan" value={String(sum?.orders ?? 0)} sub="dibayar ke atas" />
      </div>
      {!!sum?.no_cost && (
        <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">
          {rupiah(sum.no_cost)} omzet berasal dari produk yang modalnya belum diisi, jadi belum
          masuk hitungan untung. Isi di menu <Link href="/admin" className="underline">Produk</Link>.
        </p>
      )}

      <section className="rounded-2xl bg-white p-4 border border-[#E7E5E4]">
        <h2 className="mb-3 font-semibold">Perlu ditindaklanjuti</h2>
        <div className="flex flex-wrap gap-2 text-sm">
          {(["baru", "dibayar", "dikirim"] as OrderStatus[]).map((s) => (
            <Link
              key={s}
              href={`/admin/pesanan?status=${s}`}
              className="rounded-full border border-[#E7E5E4] px-3 py-1.5"
            >
              {STATUS_LABEL[s]}: <b>{st[s] ?? 0}</b>
            </Link>
          ))}
        </div>
      </section>

      <div className="grid gap-4 sm:grid-cols-2">
        <section className="rounded-2xl bg-white p-4 border border-[#E7E5E4]">
          <h2 className="mb-3 font-semibold">Varian terlaris</h2>
          {top.length === 0 ? (
            <p className="text-sm text-[#78716C]">Belum ada penjualan bulan ini.</p>
          ) : (
            <ul className="divide-y divide-[#F0EEEB] text-sm">
              {top.map((t) => (
                <li key={t.name} className="flex justify-between gap-3 py-2">
                  <span className="min-w-0 truncate">{t.name}</span>
                  <span className="shrink-0 text-right">
                    {t.qty}× · <b>{rupiah(t.profit)}</b>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-2xl bg-white p-4 border border-[#E7E5E4]">
          <h2 className="mb-3 font-semibold">Stok perlu perhatian</h2>
          {low.length === 0 ? (
            <p className="text-sm text-[#78716C]">Aman. Atur batas minimum di menu Stok.</p>
          ) : (
            <ul className="divide-y divide-[#F0EEEB] text-sm">
              {low.map((p) => (
                <li key={p.name + p.size} className="flex justify-between gap-3 py-2">
                  <span className="min-w-0 truncate">
                    {p.size} {p.name}
                  </span>
                  <span className={`shrink-0 font-semibold ${p.stock < 0 ? "text-red-600" : ""}`}>
                    {p.stock < 0 ? `kurang ${-p.stock}` : `sisa ${p.stock}`}
                  </span>
                </li>
              ))}
            </ul>
          )}
          <Link href="/admin/belanja" className="mt-3 inline-block text-sm font-semibold text-[#2E241C] underline">
            Rencanakan belanja ke pusat →
          </Link>
        </section>
      </div>

      <section className="rounded-2xl bg-white p-4 border border-[#E7E5E4]">
        <h2 className="mb-3 font-semibold">6 bulan terakhir</h2>
        {trend.length === 0 ? (
          <p className="text-sm text-[#78716C]">Belum ada data.</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="text-left text-xs text-[#78716C]">
              <tr>
                <th className="py-1">Bulan</th>
                <th className="py-1 text-right">Omzet</th>
                <th className="py-1 text-right">Untung</th>
              </tr>
            </thead>
            <tbody>
              {trend.map((t) => (
                <tr key={t.m} className="border-t border-[#F0EEEB]">
                  <td className="py-2">
                    <Link href={`/admin/rekap?bulan=${t.m}`} className="underline">
                      {label(t.m)}
                    </Link>
                  </td>
                  <td className="py-2 text-right">{rupiah(t.revenue)}</td>
                  <td className="py-2 text-right font-semibold">{rupiah(t.profit)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}

function Stat({ title, value, sub, accent }: { title: string; value: string; sub?: string; accent?: boolean }) {
  return (
    <div className={`rounded-2xl p-4 border border-[#E7E5E4] ${accent ? "bg-[#2E241C] text-white" : "bg-white"}`}>
      <p className={`text-xs ${accent ? "text-white/80" : "text-[#78716C]"}`}>{title}</p>
      <p className="mt-1 text-lg font-bold sm:text-xl">{value}</p>
      {sub && <p className={`mt-0.5 text-xs ${accent ? "text-white/80" : "text-[#78716C]"}`}>{sub}</p>}
    </div>
  );
}
