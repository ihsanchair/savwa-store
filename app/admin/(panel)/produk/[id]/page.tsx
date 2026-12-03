import Link from "next/link";
import { notFound } from "next/navigation";
import ProductForm from "@/components/ProductForm";
import { Chip, DotActivity, Segments, WeekBars, card } from "@/components/ui";
import { IconCheck, IconChevronLeft, IconChevronRight, IconStore, IconWhatsapp } from "@/components/Icons";
import { updateProductAction } from "@/app/admin/actions";
import { activity, CATEGORY_LABEL, checklist, pctChange, shortDate, STOCK_STYLE, stockState } from "@/lib/catalog";
import { all, first, fmtDate, fmtDateTime, STATUS_LABEL, type OrderStatus, type ProductRow } from "@/lib/db";
import { rupiah } from "@/lib/products";

export default async function ProdukDetail({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ tab?: string; ok?: string }>;
}) {
  const { id: raw } = await params;
  const { tab, ok } = await searchParams;
  const id = decodeURIComponent(raw);
  const p = await first<ProductRow>("SELECT * FROM products WHERE id = ?", id);
  if (!p) notFound();

  const [order, days84, history, buys] = await Promise.all([
    all<{ id: string }>("SELECT id FROM products ORDER BY sort, name"),
    activity(84, id),
    tab === "riwayat"
      ? all<{ oid: number; code: string; customer_name: string; status: OrderStatus; created_at: string; qty: number; price: number }>(
          `SELECT o.id oid, o.code, o.customer_name, o.status, o.created_at, i.qty, i.price
           FROM order_items i JOIN orders o ON o.id = i.order_id
           WHERE i.product_id = ? ORDER BY o.created_at DESC LIMIT 40`,
          id,
        )
      : Promise.resolve([]),
    tab === "riwayat"
      ? all<{ date: string; qty: number; unit_cost: number; tier: string }>(
          `SELECT p.date, pi.qty, pi.unit_cost, p.tier FROM purchase_items pi
           JOIN purchases p ON p.id = pi.purchase_id WHERE pi.product_id = ? ORDER BY p.date DESC LIMIT 20`,
          id,
        )
      : Promise.resolve([]),
  ]);

  const idx = order.findIndex((o) => o.id === id);
  const prevId = idx > 0 ? order[idx - 1].id : null;
  const nextId = idx >= 0 && idx < order.length - 1 ? order[idx + 1].id : null;

  const days = days84.slice(42);
  const sold = days.reduce((s, d) => s + d.sold, 0);
  const change = pctChange(sold, days84.slice(0, 42).reduce((s, d) => s + d.sold, 0));
  const weeks = Array.from({ length: 12 }, (_, w) => {
    const chunk = days84.slice(w * 7, w * 7 + 7);
    return { label: shortDate(chunk[0].date), value: chunk.reduce((s, d) => s + d.sold + d.pending, 0) };
  });
  const last4 = weeks.slice(-4).reduce((s, w) => s + w.value, 0) / 4;
  const cover = last4 > 0 && p.stock > 0 ? Math.floor(p.stock / (last4 / 7)) : null;

  const state = stockState(p);
  const st = STOCK_STYLE[state];
  const list = checklist(p);
  const done = list.filter((c) => c.done).length;
  const enc = encodeURIComponent(id);

  return (
    <div className="flex flex-col lg:grid lg:h-full lg:grid-cols-[300px_minmax(0,1fr)_300px]">
      {/* Kiri: ringkasan produk */}
      <aside className="space-y-4 p-4 lg:overflow-y-auto lg:border-r lg:border-[#E7E5E4] lg:p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">Ringkasan produk</h2>
          <Link href="/admin" className="text-xs text-[#78716C] underline lg:hidden">
            Semua produk
          </Link>
        </div>
        <div className="relative grid aspect-[16/7] lg:aspect-[4/3] place-items-center overflow-hidden rounded-2xl" style={{ background: p.color }}>
          <span className="px-6 text-center text-2xl font-semibold leading-tight text-white/95 drop-shadow-sm">
            {p.name.replace(/^(Toples (Reguler|Mini)|Pouch|Hampers)\s*/i, "") || p.name}
          </span>
          <span className="absolute bottom-3 left-3 rounded-md bg-black/25 px-2 py-0.5 text-xs font-medium text-white">
            {p.size}
          </span>
        </div>
        <div>
          <h1 className="text-lg font-semibold leading-snug">{p.name}</h1>
          <p className="mt-0.5 text-sm text-[#78716C]">
            {CATEGORY_LABEL[p.category]} · {p.size}
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            <Chip>
              <span className={`h-1.5 w-1.5 rounded-full ${st.dot}`} />
              {st.label}
            </Chip>
            {!!p.best_seller && <Chip className="border-[#FBD9BF] bg-[#FDEFE4] text-[#C25E16]">Best seller</Chip>}
            {!p.active && <Chip className="text-[#78716C]">Disembunyikan</Chip>}
            {!!p.sold_out && <Chip className="text-[#B83232]">Ditandai habis</Chip>}
          </div>
        </div>
        <div className={`${card} p-4`}>
          <div className="flex justify-between text-xs text-[#78716C]">
            <span>Kelengkapan data</span>
            <span>
              {done} dari {list.length}
            </span>
          </div>
          <p className="mt-1 text-2xl font-semibold">{Math.round((done / list.length) * 100)}%</p>
          <Segments done={done} total={list.length} className="mt-2" />
        </div>
        <dl className="space-y-2 text-sm">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-[#A8A29E]">Identitas</p>
          <Row k="ID produk" v={<code className="text-xs">{p.id}</code>} />
          <Row k="Harga jual" v={rupiah(p.price)} />
          <Row k="Harga modal" v={p.cost != null ? rupiah(p.cost) : <span className="text-[#A8A29E]">belum diisi</span>} />
          <Row k="Stok" v={`${p.stock} pcs`} />
        </dl>
        <div className="grid grid-cols-2 gap-2">
          <Link href={`/admin/pesanan/baru?produk=${enc}`} className="flex items-center justify-center gap-1.5 rounded-xl border border-[#E7E5E4] py-2 text-sm font-medium hover:bg-[#F4F3F1]">
            <IconWhatsapp className="h-4 w-4" /> Pesanan
          </Link>
          <a href="/" target="_blank" className="flex items-center justify-center gap-1.5 rounded-xl border border-[#E7E5E4] py-2 text-sm font-medium hover:bg-[#F4F3F1]">
            <IconStore className="h-4 w-4" /> Di toko
          </a>
        </div>
      </aside>

      {/* Tengah */}
      <section className="min-w-0 space-y-4 p-4 lg:overflow-y-auto lg:p-6">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2 text-sm text-[#78716C]">
            <Link href="/admin" className="rounded-full border border-[#E7E5E4] bg-white px-2.5 py-0.5 hover:bg-[#F4F3F1]">
              Produk
            </Link>
            <span>/</span>
            <span className="truncate font-medium text-[#1C1917]">{p.name}</span>
          </div>
          <div className="flex shrink-0 gap-1.5">
            <Nav href={prevId ? `/admin/produk/${encodeURIComponent(prevId)}` : null} label="Sebelumnya">
              <IconChevronLeft className="h-4 w-4" />
            </Nav>
            <Nav href={nextId ? `/admin/produk/${encodeURIComponent(nextId)}` : null} label="Berikutnya">
              <IconChevronRight className="h-4 w-4" />
            </Nav>
          </div>
        </div>

        {ok && <p className="rounded-xl bg-[#E8F6EE] px-4 py-2.5 text-sm text-[#17804A]">Perubahan tersimpan.</p>}

        <div className={`${card} p-5`}>
          <p className="text-sm font-medium">Aktivitas</p>
          <p className="mb-4 mt-1 flex items-baseline gap-2">
            <span className="text-3xl font-semibold tabular-nums">{sold}</span>
            {change != null && (
              <span className={`text-sm font-semibold ${change >= 0 ? "text-[#17804A]" : "text-[#B83232]"}`}>
                {change >= 0 ? "+" : ""}
                {change}%
              </span>
            )}
            <span className="text-sm text-[#78716C]">pcs terjual dalam 6 minggu</span>
          </p>
          <DotActivity days={days} />
        </div>

        <div className="flex gap-1 border-b border-[#E7E5E4] text-sm">
          <Tab href={`/admin/produk/${enc}`} on={tab !== "riwayat"}>
            Atribut
          </Tab>
          <Tab href={`/admin/produk/${enc}?tab=riwayat`} on={tab === "riwayat"}>
            Riwayat
          </Tab>
        </div>

        {tab === "riwayat" ? (
          <div className="space-y-4">
            <div className={`${card} overflow-hidden`}>
              <p className="border-b border-[#E7E5E4] px-4 py-3 text-sm font-semibold">Pesanan</p>
              {history.length === 0 ? (
                <p className="px-4 py-4 text-sm text-[#78716C]">Belum pernah dipesan.</p>
              ) : (
                <ul className="divide-y divide-[#F0EEEB]">
                  {history.map((h, i) => (
                    <li key={i}>
                      <Link href={`/admin/pesanan/${h.oid}`} className="flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-[#FAFAF9]">
                        <span className="min-w-0 flex-1">
                          <span className="block truncate font-medium">{h.customer_name}</span>
                          <span className="text-xs text-[#A8A29E]">
                            {h.code} · {fmtDateTime(h.created_at)}
                          </span>
                        </span>
                        <span className="text-xs text-[#78716C]">{STATUS_LABEL[h.status]}</span>
                        <span className="w-14 text-right tabular-nums">×{h.qty}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className={`${card} overflow-hidden`}>
              <p className="border-b border-[#E7E5E4] px-4 py-3 text-sm font-semibold">Belanja ke pusat</p>
              {buys.length === 0 ? (
                <p className="px-4 py-4 text-sm text-[#78716C]">Belum ada catatan belanja.</p>
              ) : (
                <ul className="divide-y divide-[#F0EEEB]">
                  {buys.map((b, i) => (
                    <li key={i} className="flex items-center gap-3 px-4 py-2.5 text-sm">
                      <span className="flex-1">{fmtDate(b.date)}</span>
                      <span className="text-xs capitalize text-[#78716C]">{b.tier}</span>
                      <span className="text-xs text-[#78716C]">@{rupiah(b.unit_cost)}</span>
                      <span className="w-14 text-right tabular-nums">+{b.qty}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        ) : (
          <ProductForm p={p} action={updateProductAction} submitLabel="Simpan perubahan" />
        )}
      </section>

      {/* Kanan */}
      <aside className="space-y-4 p-4 lg:overflow-y-auto lg:border-l lg:border-[#E7E5E4] lg:p-5">
        <div className={`${card} p-5`}>
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium">Kondisi stok</p>
            <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${st.chip}`}>{st.label}</span>
          </div>
          <p className="mt-2 text-3xl font-semibold tabular-nums">
            {p.stock} <span className="text-base font-normal text-[#78716C]">pcs</span>
          </p>
          <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-[#F0EEEB]">
            <div
              className={`h-full ${st.dot}`}
              style={{ width: `${Math.min(100, (Math.max(0, p.stock) / Math.max(1, p.min_stock * 2, p.stock)) * 100)}%` }}
            />
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3 text-xs text-[#78716C]">
            <div>
              Batas minimum
              <b className="mt-0.5 block text-lg text-[#1C1917]">{p.min_stock || "–"}</b>
            </div>
            <div>
              Cukup untuk
              <b className="mt-0.5 block text-lg text-[#1C1917]">{cover != null ? `±${cover} hari` : "–"}</b>
            </div>
          </div>
        </div>

        <div className={`${card} p-5`}>
          <div className="mb-3 flex items-center justify-between">
            <p className="text-sm font-medium">Pesanan per minggu</p>
            <span className="text-xs text-[#A8A29E]">12 minggu</span>
          </div>
          <WeekBars weeks={weeks} />
          <p className="mt-3 text-xs text-[#78716C]">
            Rata-rata 4 minggu terakhir <b className="text-[#1C1917]">{last4.toFixed(1)} pcs/minggu</b>
          </p>
        </div>

        <div className={`${card} p-5`}>
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium">Checklist produk</p>
            <span className="text-xs font-semibold tabular-nums">{Math.round((done / list.length) * 100)}%</span>
          </div>
          <p className="mt-0.5 text-xs text-[#A8A29E]">
            Langkah {done} dari {list.length}
          </p>
          <Segments done={done} total={list.length} className="mt-3" />
          <ul className="mt-4 space-y-3">
            {list.map((c) => (
              <li key={c.label} className="flex items-center gap-2.5 text-sm">
                <span
                  className={`grid h-5 w-5 place-items-center rounded-md border ${
                    c.done ? "border-[#1C1917] bg-[#1C1917] text-white" : "border-[#D6D3D1] text-transparent"
                  }`}
                >
                  <IconCheck className="h-3.5 w-3.5" />
                </span>
                <span className={c.done ? "" : "text-[#78716C]"}>{c.label}</span>
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </div>
  );
}

function Row({ k, v }: { k: string; v: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <dt className="text-[#78716C]">{k}</dt>
      <dd className="truncate font-medium">{v}</dd>
    </div>
  );
}

function Nav({ href, label, children }: { href: string | null; label: string; children: React.ReactNode }) {
  const cls = "grid h-8 w-8 place-items-center rounded-full border border-[#E7E5E4] bg-white";
  return href ? (
    <Link href={href} title={label} className={`${cls} hover:bg-[#F4F3F1]`}>
      {children}
    </Link>
  ) : (
    <span className={`${cls} text-[#D6D3D1]`}>{children}</span>
  );
}

function Tab({ href, on, children }: { href: string; on: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className={`-mb-px border-b-2 px-3 py-2 font-medium ${on ? "border-[#1C1917] text-[#1C1917]" : "border-transparent text-[#78716C] hover:text-[#1C1917]"}`}
    >
      {children}
    </Link>
  );
}
