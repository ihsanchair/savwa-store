import { all, fmtDate, waLink } from "@/lib/db";
import { rupiah } from "@/lib/products";

export default async function Pelanggan() {
  const rows = await all<{
    id: number;
    name: string;
    phone: string | null;
    address: string | null;
    orders: number;
    spent: number;
    last: string | null;
  }>(
    `SELECT c.id, c.name, c.phone, c.address,
            COUNT(DISTINCT CASE WHEN o.status <> 'batal' THEN o.id END) orders,
            COALESCE(SUM(CASE WHEN o.status <> 'batal' THEN i.qty*i.price END),0) spent,
            MAX(o.created_at) last
     FROM customers c
     LEFT JOIN orders o ON o.customer_id = c.id
     LEFT JOIN order_items i ON i.order_id = o.id
     GROUP BY c.id ORDER BY last DESC, c.id DESC LIMIT 200`,
  );
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Pelanggan</h1>
      {rows.length === 0 ? (
        <p className="rounded-2xl bg-white p-6 text-center text-[#78716C]">Belum ada pelanggan.</p>
      ) : (
        <ul className="space-y-2">
          {rows.map((c) => {
            const wa = waLink(c.phone);
            return (
              <li key={c.id} className="flex items-center justify-between gap-3 rounded-2xl bg-white p-4 border border-[#E7E5E4]">
                <div className="min-w-0">
                  <p className="truncate font-semibold">{c.name}</p>
                  <p className="truncate text-xs text-[#78716C]">
                    {c.phone ?? "-"}
                    {c.address ? ` · ${c.address}` : ""}
                  </p>
                  <p className="text-xs text-[#78716C]">
                    {c.orders} pesanan · {rupiah(c.spent)}
                    {c.last ? ` · terakhir ${fmtDate(c.last)}` : ""}
                  </p>
                </div>
                {wa && (
                  <a
                    href={wa}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="shrink-0 rounded-full bg-[#1F9D55] px-3 py-1.5 text-xs font-semibold text-white"
                  >
                    WhatsApp
                  </a>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
