import Link from "next/link";
import LineBuilder from "@/components/LineBuilder";
import { all, STATUSES, STATUS_LABEL, type ProductRow } from "@/lib/db";
import { createManualOrderAction } from "@/app/admin/actions";

const field = "w-full rounded-lg border border-[#E7E5E4] bg-white px-3 py-2 text-sm";

export default async function PesananBaru({
  searchParams,
}: {
  searchParams: Promise<{ err?: string; produk?: string }>;
}) {
  const { err, produk } = await searchParams;
  const rows = await all<ProductRow>("SELECT * FROM products WHERE active = 1 ORDER BY sort");
  const products = rows.map((r) => ({ id: r.id, name: r.name, size: r.size, price: r.price }));
  return (
    <div className="space-y-4">
      <Link href="/admin/pesanan" className="text-sm text-[#78716C] underline">
        ← Semua pesanan
      </Link>
      <h1 className="text-xl font-bold">Pesanan manual</h1>
      <p className="text-sm text-[#78716C]">Untuk pesanan yang masuk lewat chat, titip, atau offline.</p>
      {err && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{err}</p>}
      <form action={createManualOrderAction} className="space-y-3 rounded-2xl bg-white p-4 border border-[#E7E5E4]">
        <input name="name" placeholder="Nama pembeli" className={field} required />
        <input name="phone" placeholder="No. WhatsApp" inputMode="tel" className={field} />
        <textarea name="address" placeholder="Alamat" rows={2} className={field} />
        <LineBuilder products={products} initial={produk} />
        <div className="grid grid-cols-2 gap-2">
          <input name="shipping" placeholder="Ongkir (Rp)" inputMode="numeric" className={field} />
          <select name="status" defaultValue="dibayar" className={field}>
            {STATUSES.filter((s) => s !== "batal").map((s) => (
              <option key={s} value={s}>
                {STATUS_LABEL[s]}
              </option>
            ))}
          </select>
        </div>
        <input name="note" placeholder="Catatan (opsional)" className={field} />
        <button className="w-full rounded-full bg-[#2E241C] py-2.5 font-semibold text-white">
          Simpan pesanan
        </button>
      </form>
    </div>
  );
}
