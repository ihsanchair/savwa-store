import Planner, { type PlanProduct } from "@/components/Planner";
import { all, fmtDate, wibToday } from "@/lib/db";
import { rupiah } from "@/lib/products";
import { addPurchaseAction } from "@/app/admin/actions";

export default async function Belanja({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; err?: string }>;
}) {
  const sp = await searchParams;
  const products = await all<PlanProduct>(
    `SELECT id, name, category, stock, min_stock, cost FROM products
     WHERE active = 1 AND category IN ('reguler','mini','pouch') ORDER BY sort`,
  );
  const history = await all<{ id: number; date: string; tier: string; shipping: number; note: string | null; qty: number; total: number }>(
    `SELECT p.id, p.date, p.tier, p.shipping, p.note,
            COALESCE(SUM(pi.qty),0) qty, COALESCE(SUM(pi.qty*pi.unit_cost),0) total
     FROM purchases p LEFT JOIN purchase_items pi ON pi.purchase_id = p.id
     GROUP BY p.id ORDER BY p.date DESC, p.id DESC LIMIT 10`,
  );
  const today = wibToday();

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold">Belanja ke pusat</h1>
        <p className="mt-1 text-sm text-[#78716C]">
          Jumlah awal diisi otomatis dari kekurangan stok (pesanan yang belum ada barangnya + batas minimum).
          Ubah sesuai rencana, lihat apakah sudah mencapai minimal order, lalu catat.
        </p>
      </div>
      {sp.ok && <p className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-700">Belanja tersimpan, stok sudah bertambah.</p>}
      {sp.err && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{sp.err}</p>}

      <Planner products={products} action={addPurchaseAction} today={today} />

      <section className="rounded-2xl bg-white p-4 border border-[#E7E5E4]">
        <h2 className="mb-2 font-semibold">Riwayat belanja</h2>
        {history.length === 0 ? (
          <p className="text-sm text-[#78716C]">Belum ada.</p>
        ) : (
          <ul className="divide-y divide-[#F0EEEB] text-sm">
            {history.map((h) => (
              <li key={h.id} className="flex justify-between gap-3 py-2">
                <span>
                  {fmtDate(h.date)} · {h.qty} pcs · {h.tier}
                  {h.note ? <span className="text-[#78716C]"> · {h.note}</span> : null}
                </span>
                <span className="shrink-0 font-semibold">{rupiah(h.total + h.shipping)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
