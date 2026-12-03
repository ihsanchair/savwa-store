import Link from "next/link";
import { notFound } from "next/navigation";
import {
  all,
  first,
  fmtDateTime,
  STATUSES,
  STATUS_LABEL,
  waLink,
  type OrderStatus,
} from "@/lib/db";
import { rupiah } from "@/lib/products";
import { setStatusAction, updateShippingAction } from "@/app/admin/actions";

const STYLE: Record<OrderStatus, string> = {
  baru: "bg-amber-100 text-amber-800",
  dibayar: "bg-sky-100 text-sky-800",
  dikirim: "bg-violet-100 text-violet-800",
  selesai: "bg-green-100 text-green-800",
  batal: "bg-gray-200 text-gray-600",
};

export default async function DetailPesanan({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const orderId = Number(id);
  if (!Number.isInteger(orderId)) notFound();
  const o = await first<{
    id: number;
    code: string;
    customer_name: string;
    phone: string | null;
    address: string | null;
    note: string | null;
    status: OrderStatus;
    shipping: number;
    source: string;
    created_at: string;
  }>("SELECT * FROM orders WHERE id = ?", orderId);
  if (!o) notFound();
  const items = await all<{ name: string; qty: number; price: number; cost: number | null }>(
    "SELECT name, qty, price, cost FROM order_items WHERE order_id = ?",
    orderId,
  );

  const subtotal = items.reduce((s, i) => s + i.qty * i.price, 0);
  const profit = items.reduce((s, i) => s + (i.cost != null ? i.qty * (i.price - i.cost) : 0), 0);
  const unknown = items.some((i) => i.cost == null);
  const wa = waLink(
    o.phone,
    `Halo ${o.customer_name}, pesanan ${o.code} dari Savwa Store. Total ${rupiah(subtotal + o.shipping)}. Terima kasih 🙏`,
  );

  return (
    <div className="space-y-4">
      <Link href="/admin/pesanan" className="text-sm text-[#78716C] underline">
        ← Semua pesanan
      </Link>
      <div className="rounded-2xl bg-white p-4 border border-[#E7E5E4]">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="text-lg font-bold">{o.customer_name}</h1>
            <p className="text-xs text-[#78716C]">
              {o.code} · {fmtDateTime(o.created_at)} · {o.source === "web" ? "dari website" : "manual"}
            </p>
          </div>
          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${STYLE[o.status]}`}>
            {STATUS_LABEL[o.status]}
          </span>
        </div>
        <div className="mt-3 space-y-1 text-sm">
          <p>📞 {o.phone ?? "-"}</p>
          <p>📍 {o.address ?? "-"}</p>
          {o.note && <p>📝 {o.note}</p>}
        </div>
        {wa && (
          <a
            href={wa}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-block rounded-full bg-[#1F9D55] px-4 py-2 text-sm font-semibold text-white"
          >
            Chat WhatsApp
          </a>
        )}
      </div>

      <div className="rounded-2xl bg-white p-4 border border-[#E7E5E4]">
        <h2 className="mb-2 font-semibold">Item</h2>
        <ul className="divide-y divide-[#F0EEEB] text-sm">
          {items.map((i, k) => (
            <li key={k} className="flex justify-between gap-3 py-2">
              <span>
                {i.name} <span className="text-[#78716C]">× {i.qty}</span>
              </span>
              <span className="font-semibold">{rupiah(i.qty * i.price)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-2 space-y-1 border-t border-[#F0EEEB] pt-2 text-sm">
          <p className="flex justify-between"><span>Subtotal</span><span>{rupiah(subtotal)}</span></p>
          <p className="flex justify-between"><span>Ongkir</span><span>{rupiah(o.shipping)}</span></p>
          <p className="flex justify-between text-base font-bold"><span>Total ditagih</span><span>{rupiah(subtotal + o.shipping)}</span></p>
          <p className="flex justify-between text-[#78716C]">
            <span>Untung{unknown ? " (sebagian modal belum diisi)" : ""}</span>
            <span>{rupiah(profit)}</span>
          </p>
        </div>
      </div>

      <div className="rounded-2xl bg-white p-4 border border-[#E7E5E4]">
        <h2 className="mb-2 font-semibold">Ubah status</h2>
        <div className="flex flex-wrap gap-2">
          {STATUSES.map((s) => (
            <form key={s} action={setStatusAction}>
              <input type="hidden" name="id" value={o.id} />
              <input type="hidden" name="status" value={s} />
              <button
                disabled={s === o.status}
                className={`rounded-full border px-3 py-1.5 text-sm font-medium ${
                  s === o.status
                    ? "border-[#2E241C] bg-[#2E241C] text-white"
                    : "border-[#E7E5E4] hover:border-[#2E241C]"
                }`}
              >
                {STATUS_LABEL[s]}
              </button>
            </form>
          ))}
        </div>
        <p className="mt-2 text-xs text-[#78716C]">
          Membatalkan pesanan mengembalikan stok; mengaktifkan lagi mengurangi stok lagi.
        </p>
      </div>

      <form action={updateShippingAction} className="space-y-3 rounded-2xl bg-white p-4 border border-[#E7E5E4]">
        <h2 className="font-semibold">Ongkir &amp; catatan</h2>
        <input type="hidden" name="id" value={o.id} />
        <input
          name="shipping"
          defaultValue={o.shipping}
          inputMode="numeric"
          placeholder="Ongkir (Rp)"
          className="w-full rounded-lg border border-[#E7E5E4] px-3 py-2 text-sm"
        />
        <input
          name="note"
          defaultValue={o.note ?? ""}
          placeholder="Catatan"
          className="w-full rounded-lg border border-[#E7E5E4] px-3 py-2 text-sm"
        />
        <button className="rounded-full bg-[#2E241C] px-4 py-2 text-sm font-semibold text-white">
          Simpan
        </button>
      </form>
    </div>
  );
}
