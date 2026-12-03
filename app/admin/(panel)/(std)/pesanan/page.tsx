import Link from "next/link";
import { all, fmtDateTime, STATUSES, STATUS_LABEL, type OrderStatus } from "@/lib/db";
import { rupiah } from "@/lib/products";

const STATUS_STYLE: Record<OrderStatus, string> = {
  baru: "bg-amber-100 text-amber-800",
  dibayar: "bg-sky-100 text-sky-800",
  dikirim: "bg-violet-100 text-violet-800",
  selesai: "bg-green-100 text-green-800",
  batal: "bg-gray-200 text-gray-600",
};

export default async function Pesanan({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;
  const filter = STATUSES.includes(status as OrderStatus) ? (status as OrderStatus) : null;
  const rows = await all<{
    id: number;
    code: string;
    customer_name: string;
    status: OrderStatus;
    shipping: number;
    source: string;
    created_at: string;
    items: number;
    total: number;
  }>(
    `SELECT o.id, o.code, o.customer_name, o.status, o.shipping, o.source, o.created_at,
            COALESCE(SUM(i.qty),0) items, COALESCE(SUM(i.qty*i.price),0) total
     FROM orders o LEFT JOIN order_items i ON i.order_id = o.id
     ${filter ? "WHERE o.status = ?" : ""}
     GROUP BY o.id ORDER BY o.id DESC LIMIT 100`,
    ...(filter ? [filter] : []),
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">Pesanan</h1>
        <Link
          href="/admin/pesanan/baru"
          className="rounded-full bg-[#2E241C] px-4 py-2 text-sm font-semibold text-white"
        >
          + Pesanan manual
        </Link>
      </div>
      <div className="flex flex-wrap gap-2 text-sm">
        <Link
          href="/admin/pesanan"
          className={`rounded-full border px-3 py-1 ${!filter ? "border-[#2E241C] bg-[#2E241C] text-white" : "border-[#E7E5E4] bg-white"}`}
        >
          Semua
        </Link>
        {STATUSES.map((s) => (
          <Link
            key={s}
            href={`/admin/pesanan?status=${s}`}
            className={`rounded-full border px-3 py-1 ${filter === s ? "border-[#2E241C] bg-[#2E241C] text-white" : "border-[#E7E5E4] bg-white"}`}
          >
            {STATUS_LABEL[s]}
          </Link>
        ))}
      </div>

      {rows.length === 0 ? (
        <p className="rounded-2xl bg-white p-6 text-center text-[#78716C]">Belum ada pesanan.</p>
      ) : (
        <ul className="space-y-2">
          {rows.map((o) => (
            <li key={o.id}>
              <Link
                href={`/admin/pesanan/${o.id}`}
                className="flex items-center justify-between gap-3 rounded-2xl bg-white p-4 border border-[#E7E5E4]"
              >
                <div className="min-w-0">
                  <p className="truncate font-semibold">{o.customer_name}</p>
                  <p className="text-xs text-[#78716C]">
                    {o.code} · {fmtDateTime(o.created_at)} · {o.items} item
                    {o.source === "manual" ? " · manual" : ""}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="font-bold">{rupiah(o.total)}</p>
                  <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${STATUS_STYLE[o.status]}`}>
                    {STATUS_LABEL[o.status]}
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
