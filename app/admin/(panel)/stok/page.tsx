import { all, type ProductRow } from "@/lib/db";
import { rupiah } from "@/lib/products";
import { updateProductAction } from "../../actions";

const GROUPS: { key: ProductRow["category"]; label: string }[] = [
  { key: "reguler", label: "Toples Reguler" },
  { key: "mini", label: "Toples Mini" },
  { key: "pouch", label: "Pouch" },
  { key: "hampers", label: "Hampers" },
  { key: "lainnya", label: "Camilan Lain" },
];

const inp = "w-full rounded border border-[#E0CDB0] px-2 py-1 text-sm";

export default async function Stok() {
  const rows = await all<ProductRow>("SELECT * FROM products ORDER BY sort");
  const missing = rows.filter((r) => r.active && r.cost == null).length;
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold">Stok &amp; harga</h1>
        <p className="mt-1 text-sm text-[#6B4A36]">
          Stok berkurang otomatis saat ada pesanan dan bertambah saat kamu catat belanja ke pusat.
          Stok minus berarti pesanan yang belum ada barangnya (pre-order). Harga modal hanya terlihat di sini.
        </p>
        {missing > 0 && (
          <p className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">
            {missing} produk aktif belum punya harga modal (hampers, Kassaba, Lidah Kucing, dll).
            Isi supaya untungnya terhitung.
          </p>
        )}
      </div>
      {GROUPS.map((g) => {
        const items = rows.filter((r) => r.category === g.key);
        if (!items.length) return null;
        return (
          <section key={g.key} className="space-y-2">
            <h2 className="font-semibold">{g.label}</h2>
            {items.map((p) => (
              <form
                key={p.id}
                id={p.id}
                action={updateProductAction}
                className={`rounded-2xl bg-white p-3 shadow-sm ${p.active ? "" : "opacity-60"}`}
              >
                <input type="hidden" name="id" value={p.id} />
                <div className="mb-2 flex items-start justify-between gap-2">
                  <p className="text-sm font-semibold leading-snug">{p.name}</p>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-bold ${
                      p.stock < 0 ? "bg-red-100 text-red-700" : "bg-[#F4EFE6]"
                    }`}
                  >
                    stok {p.stock}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  <label className="text-xs text-[#6B4A36]">
                    Stok
                    <input name="stock" defaultValue={p.stock} inputMode="numeric" className={inp} />
                  </label>
                  <label className="text-xs text-[#6B4A36]">
                    Batas minimum
                    <input name="min_stock" defaultValue={p.min_stock} inputMode="numeric" className={inp} />
                  </label>
                  <label className="text-xs text-[#6B4A36]">
                    Harga jual
                    <input name="price" defaultValue={p.price} inputMode="numeric" className={inp} />
                  </label>
                  <label className="text-xs text-[#6B4A36]">
                    Modal
                    <input
                      name="cost"
                      defaultValue={p.cost ?? ""}
                      placeholder="belum diisi"
                      inputMode="numeric"
                      className={inp}
                    />
                  </label>
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-4 text-xs">
                  <label className="flex items-center gap-1">
                    <input type="checkbox" name="active" defaultChecked={!!p.active} /> Tampil di toko
                  </label>
                  <label className="flex items-center gap-1">
                    <input type="checkbox" name="sold_out" defaultChecked={!!p.sold_out} /> Tandai habis
                  </label>
                  <span className="text-[#6B4A36]">
                    {p.cost != null ? `untung ${rupiah(p.price - p.cost)}/pcs` : ""}
                  </span>
                  <button className="ml-auto rounded-full bg-[#7A2E1E] px-4 py-1.5 font-semibold text-white">
                    Simpan
                  </button>
                </div>
              </form>
            ))}
          </section>
        );
      })}
    </div>
  );
}
