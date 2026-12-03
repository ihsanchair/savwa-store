import type { ProductRow } from "@/lib/db";
import { CATEGORY_KEYS, CATEGORY_LABEL } from "@/lib/catalog";
import { rupiah } from "@/lib/products";
import { Segments, card } from "./ui";

const cellInput =
  "mt-0.5 w-full bg-transparent text-sm font-medium text-[#1C1917] outline-none placeholder:font-normal placeholder:text-[#C4C0BC]";

function Cell({ label, req, children, full }: { label: string; req?: boolean; children: React.ReactNode; full?: boolean }) {
  return (
    <label className={`block bg-white px-4 py-2.5 focus-within:bg-[#FAFAF9] ${full ? "sm:col-span-2" : ""}`}>
      <span className="text-[11px] text-[#78716C]">
        {label}
        {req && <span className="ml-1 text-[#A8A29E]">Wajib</span>}
      </span>
      {children}
    </label>
  );
}

function Section({ title, done, total, children }: { title: string; done: number; total: number; children: React.ReactNode }) {
  return (
    <section className={`${card} overflow-hidden`}>
      <header className="flex items-center gap-3 border-b border-[#E7E5E4] px-4 py-3">
        <h3 className="text-sm font-semibold">{title}</h3>
        <span className="text-xs tabular-nums text-[#78716C]">
          {done}/{total}
        </span>
        <Segments done={done} total={total} className="w-14" />
      </header>
      <div className="grid gap-px bg-[#E7E5E4] sm:grid-cols-2">
        {children}
      </div>
    </section>
  );
}

export default function ProductForm({
  p,
  action,
  submitLabel,
}: {
  p: ProductRow | null;
  action: (fd: FormData) => Promise<void>;
  submitLabel: string;
}) {
  const v = p ?? ({ name: "", category: "reguler", size: "", price: 0, cost: null, stock: 0, min_stock: 0, color: "#C98A4B", note: "", sold_out: 0, best_seller: 0, active: 1 } as unknown as ProductRow);
  const umumDone = [v.name, v.category, v.size, v.color].filter(Boolean).length + (v.note ? 1 : 0);
  const hargaDone = [v.price > 0, v.cost != null, v.stock > 0 || !!v.sold_out, v.min_stock > 0].filter(Boolean).length;
  return (
    <form action={action} className="space-y-4">
      {p && <input type="hidden" name="id" value={p.id} />}

      <Section title="Umum" done={umumDone} total={5}>
        <Cell label="Nama produk" req full>
          <input name="name" defaultValue={v.name} required maxLength={120} className={cellInput} placeholder="mis. Toples Reguler Keju" />
        </Cell>
        <Cell label="Kategori" req>
          <select name="category" defaultValue={v.category} className={cellInput}>
            {CATEGORY_KEYS.map((k) => (
              <option key={k} value={k}>
                {CATEGORY_LABEL[k]}
              </option>
            ))}
          </select>
        </Cell>
        <Cell label="Ukuran / isi" req>
          <input name="size" defaultValue={v.size} required maxLength={60} className={cellInput} placeholder="mis. 330 gr" />
        </Cell>
        <Cell label="Warna label">
          <span className="mt-0.5 flex items-center gap-2">
            <input type="color" name="color" defaultValue={v.color} className="h-6 w-8 cursor-pointer rounded border border-[#E7E5E4] bg-transparent" />
            <span className="text-xs text-[#A8A29E]">dipakai di toko &amp; dashboard</span>
          </span>
        </Cell>
        <Cell label="Catatan">
          <input name="note" defaultValue={v.note ?? ""} maxLength={200} className={cellInput} placeholder="mis. Pre-order 3 hari" />
        </Cell>
      </Section>

      <Section title="Harga & stok" done={hargaDone} total={4}>
        <Cell label="Harga jual (Rp)" req>
          <input name="price" defaultValue={v.price || ""} inputMode="numeric" required className={cellInput} placeholder="0" />
        </Cell>
        <Cell label="Harga modal (Rp)">
          <input name="cost" defaultValue={v.cost ?? ""} inputMode="numeric" className={cellInput} placeholder="belum diisi" />
        </Cell>
        <Cell label="Stok sekarang">
          <input name="stock" defaultValue={v.stock} inputMode="numeric" className={cellInput} />
        </Cell>
        <Cell label="Batas minimum (ingatkan restock)">
          <input name="min_stock" defaultValue={v.min_stock} inputMode="numeric" className={cellInput} />
        </Cell>
        {p && (
          <div className="bg-white px-4 py-2.5 sm:col-span-2">
            <span className="text-[11px] text-[#78716C]">Untung per pcs</span>
            <p className="mt-0.5 text-sm font-medium">
              {v.cost != null ? (
                <>
                  {rupiah(v.price - v.cost)}
                  <span className="ml-2 text-xs font-normal text-[#78716C]">
                    margin {v.price ? Math.round(((v.price - v.cost) / v.price) * 100) : 0}%
                  </span>
                </>
              ) : (
                <span className="font-normal text-[#A8A29E]">Isi harga modal untuk menghitung</span>
              )}
            </p>
          </div>
        )}
      </Section>

      <section className={`${card} p-4`}>
        <h3 className="mb-3 text-sm font-semibold">Tampilan di toko</h3>
        <div className="flex flex-wrap gap-2 text-sm">
          <Toggle name="active" on={!!v.active} label="Tampil di toko" />
          <Toggle name="sold_out" on={!!v.sold_out} label="Tandai habis" />
          <Toggle name="best_seller" on={!!v.best_seller} label="Best seller" />
        </div>
      </section>

      <div className="sticky bottom-20 z-10 flex justify-end gap-2 lg:bottom-3">
        <button className="rounded-xl bg-[#1C1917] px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-black/10">
          {submitLabel}
        </button>
      </div>
    </form>
  );
}

function Toggle({ name, on, label }: { name: string; on: boolean; label: string }) {
  return (
    <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#E7E5E4] px-3 py-1.5 has-[:checked]:border-[#1C1917] has-[:checked]:bg-[#1C1917] has-[:checked]:text-white">
      <input type="checkbox" name={name} defaultChecked={on} className="sr-only" />
      {label}
    </label>
  );
}
