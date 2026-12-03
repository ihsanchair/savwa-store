import Link from "next/link";
import ProductList from "@/components/ProductList";
import { DotActivity, Segments, card } from "@/components/ui";
import { IconPlus, IconTruck, IconWhatsapp } from "@/components/Icons";
import { activity, addDays, checklist, loadProducts, pctChange, STOCK_STYLE, stockState } from "@/lib/catalog";
import { all, first, wibToday } from "@/lib/db";
import { rupiah } from "@/lib/products";

export default async function ProdukOverview() {
  const since30 = addDays(wibToday(), -29);
  const [{ rows, items }, days, prev, top, openOrders] = await Promise.all([
    loadProducts(),
    activity(42),
    activity(84),
    all<{ product_id: string; name: string; qty: number }>(
      `SELECT i.product_id, i.name, SUM(i.qty) qty
       FROM order_items i JOIN orders o ON o.id = i.order_id
       WHERE o.status IN ('dibayar','dikirim','selesai') AND date(datetime(o.created_at,'+7 hours')) >= ?
       GROUP BY i.product_id ORDER BY qty DESC LIMIT 5`,
      since30,
    ),
    first<{ c: number }>("SELECT COUNT(*) c FROM orders WHERE status IN ('baru','dibayar')"),
  ]);

  const active = rows.filter((r) => r.active);
  const sold = days.reduce((s, d) => s + d.sold, 0);
  const soldBefore = prev.slice(0, 42).reduce((s, d) => s + d.sold, 0);
  const change = pctChange(sold, soldBefore);
  const totalStock = active.reduce((s, r) => s + Math.max(0, r.stock), 0);
  const stockValue = active.reduce((s, r) => s + Math.max(0, r.stock) * (r.cost ?? 0), 0);

  const health = { aman: 0, menipis: 0, habis: 0 };
  for (const r of active) health[stockState(r)]++;
  const checks = active.map(checklist);
  const doneAll = checks.reduce((s, c) => s + c.filter((x) => x.done).length, 0);
  const totalAll = checks.reduce((s, c) => s + c.length, 0) || 1;
  const completeness = Math.round((doneAll / totalAll) * 100);
  const noCost = active.filter((r) => r.cost == null).length;
  const noMin = active.filter((r) => r.min_stock === 0).length;

  const attention = active
    .filter((r) => stockState(r) !== "aman" && !r.sold_out)
    .sort((a, b) => a.stock - b.stock)
    .slice(0, 8);

  return (
    <div className="flex flex-col lg:grid lg:h-full lg:grid-cols-[300px_minmax(0,1fr)_300px]">
      {/* Daftar produk */}
      <aside className="order-1 border-b border-[#E7E5E4] bg-white lg:order-none lg:border-b-0 lg:h-full lg:overflow-hidden lg:border-r">
        <ProductList items={items} />
      </aside>

      {/* Tengah */}
      <section className="order-2 min-w-0 space-y-4 p-4 lg:order-none lg:overflow-y-auto lg:p-6">
        <div className="flex items-center gap-2 text-sm text-[#78716C]">
          <span className="rounded-full border border-[#E7E5E4] bg-white px-2.5 py-0.5">Produk</span>
          <span>/</span>
          <span className="font-medium text-[#1C1917]">Ringkasan</span>
        </div>

        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          <Kpi label="Produk aktif" value={String(active.length)} sub={`${rows.length - active.length} disembunyikan`} />
          <Kpi label="Total stok" value={`${totalStock} pcs`} sub={`${health.habis} varian habis`} />
          <Kpi label="Nilai stok (modal)" value={rupiah(stockValue)} sub={noCost ? `${noCost} tanpa modal` : "lengkap"} />
          <Kpi label="Pesanan terbuka" value={String(openOrders?.c ?? 0)} sub="baru + dibayar" href="/admin/pesanan" />
        </div>

        <div className={`${card} p-5`}>
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-sm font-medium">Aktivitas penjualan</p>
              <p className="mt-1 flex items-baseline gap-2">
                <span className="text-3xl font-semibold tabular-nums">{sold.toLocaleString("id-ID")}</span>
                {change != null && (
                  <span className={`text-sm font-semibold ${change >= 0 ? "text-[#17804A]" : "text-[#B83232]"}`}>
                    {change >= 0 ? "+" : ""}
                    {change}%
                  </span>
                )}
                <span className="text-sm text-[#78716C]">pcs terjual dalam 6 minggu</span>
              </p>
            </div>
          </div>
          <DotActivity days={days} />
        </div>

        <div className="grid gap-4 xl:grid-cols-2">
          <div className={`${card} p-5`}>
            <div className="mb-3 flex items-center justify-between">
              <p className="text-sm font-medium">Perlu perhatian</p>
              <span className="text-xs text-[#A8A29E]">{attention.length} varian</span>
            </div>
            {attention.length === 0 ? (
              <p className="text-sm text-[#78716C]">Semua stok aman.</p>
            ) : (
              <ul className="divide-y divide-[#F0EEEB]">
                {attention.map((r) => {
                  const s = STOCK_STYLE[stockState(r)];
                  return (
                    <li key={r.id}>
                      <Link href={`/admin/produk/${encodeURIComponent(r.id)}`} className="flex items-center gap-3 py-2 text-sm">
                        <span className="h-6 w-6 shrink-0 rounded-md" style={{ background: r.color }} />
                        <span className="min-w-0 flex-1 truncate">
                          {r.name} <span className="text-[#A8A29E]">· {r.size}</span>
                        </span>
                        <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${s.chip}`}>
                          {s.label} · {r.stock}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
          <div className={`${card} p-5`}>
            <div className="mb-3 flex items-center justify-between">
              <p className="text-sm font-medium">Terlaris 30 hari</p>
              <Link href="/admin/rekap" className="text-xs text-[#78716C] underline">
                Rekap
              </Link>
            </div>
            {top.length === 0 ? (
              <p className="text-sm text-[#78716C]">Belum ada penjualan yang dibayar.</p>
            ) : (
              <ol className="space-y-2.5">
                {top.map((t, i) => (
                  <li key={t.product_id} className="text-sm">
                    <div className="flex justify-between gap-2">
                      <Link href={`/admin/produk/${encodeURIComponent(t.product_id)}`} className="truncate">
                        <span className="mr-2 text-[#A8A29E]">{i + 1}</span>
                        {t.name}
                      </Link>
                      <span className="tabular-nums text-[#78716C]">{t.qty} pcs</span>
                    </div>
                    <div className="mt-1 h-1.5 rounded-full bg-[#F0EEEB]">
                      <div className="h-1.5 rounded-full bg-[#22A05B]" style={{ width: `${(t.qty / top[0].qty) * 100}%` }} />
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </div>
      </section>

      {/* Panel kanan */}
      <aside className="order-3 space-y-4 p-4 lg:order-none lg:overflow-y-auto lg:border-l lg:border-[#E7E5E4] lg:p-5">
        <div className={`${card} p-5`}>
          <p className="text-sm font-medium">Kesehatan stok</p>
          <div className="mt-3 flex h-2.5 overflow-hidden rounded-full bg-[#F0EEEB]">
            {(["aman", "menipis", "habis"] as const).map((k) =>
              health[k] ? (
                <span key={k} className={STOCK_STYLE[k].dot} style={{ width: `${(health[k] / (active.length || 1)) * 100}%` }} />
              ) : null,
            )}
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
            {(["aman", "menipis", "habis"] as const).map((k) => (
              <div key={k}>
                <span className="flex items-center gap-1.5 text-[#78716C]">
                  <span className={`h-2 w-2 rounded-full ${STOCK_STYLE[k].dot}`} />
                  {STOCK_STYLE[k].label}
                </span>
                <span className="mt-0.5 block text-lg font-semibold tabular-nums">{health[k]}</span>
              </div>
            ))}
          </div>
        </div>

        <div className={`${card} p-5`}>
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium">Kelengkapan data</p>
            <span className="text-sm font-semibold tabular-nums">{completeness}%</span>
          </div>
          <Segments done={Math.round(completeness / 10)} total={10} className="mt-3" />
          <ul className="mt-4 space-y-2 text-sm">
            <li className="flex justify-between">
              <span className="text-[#78716C]">Belum ada harga modal</span>
              <b className="tabular-nums">{noCost}</b>
            </li>
            <li className="flex justify-between">
              <span className="text-[#78716C]">Belum ada batas minimum</span>
              <b className="tabular-nums">{noMin}</b>
            </li>
            <li className="flex justify-between">
              <span className="text-[#78716C]">Stok belum dicatat</span>
              <b className="tabular-nums">{active.filter((r) => r.stock <= 0 && !r.sold_out).length}</b>
            </li>
          </ul>
        </div>

        <div className={`${card} space-y-2 p-5`}>
          <p className="mb-1 text-sm font-medium">Aksi cepat</p>
          <Link href="/admin/pesanan/baru" className="flex items-center justify-center gap-2 rounded-xl bg-[#1C1917] py-2.5 text-sm font-semibold text-white">
            <IconWhatsapp className="h-4 w-4" /> Catat pesanan WA
          </Link>
          <Link href="/admin/belanja" className="flex items-center justify-center gap-2 rounded-xl border border-[#E7E5E4] py-2.5 text-sm font-semibold">
            <IconTruck className="h-4 w-4" /> Belanja ke pusat
          </Link>
          <Link href="/admin/produk/baru" className="flex items-center justify-center gap-2 rounded-xl border border-[#E7E5E4] py-2.5 text-sm font-semibold">
            <IconPlus className="h-4 w-4" /> Tambah produk
          </Link>
        </div>
      </aside>
    </div>
  );
}

function Kpi({ label, value, sub, href }: { label: string; value: string; sub: string; href?: string }) {
  const body = (
    <>
      <p className="text-xs text-[#78716C]">{label}</p>
      <p className="mt-1 truncate text-xl font-semibold tabular-nums">{value}</p>
      <p className="mt-0.5 truncate text-xs text-[#A8A29E]">{sub}</p>
    </>
  );
  return href ? (
    <Link href={href} className={`${card} block p-4 hover:border-[#D6D3D1]`}>
      {body}
    </Link>
  ) : (
    <div className={`${card} p-4`}>{body}</div>
  );
}
