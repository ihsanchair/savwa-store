"use client";

import { Logo } from "@/components/Logo";

import { useEffect, useMemo, useState } from "react";
import {
  CATEGORIES,
  rupiah,
  type Category,
  type Product,
} from "@/lib/products";

const WA_NUMBER = process.env.NEXT_PUBLIC_WA_NUMBER ?? "6281234567890";
const CART_KEY = "savwa-cart-v1";

type Cart = Record<string, number>;

export default function Store({ products }: { products: Product[] }) {
  const [filter, setFilter] = useState<Category | "semua">("semua");
  const [query, setQuery] = useState("");
  const [cart, setCart] = useState<Cart>({});
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [note, setNote] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(CART_KEY);
      // Memulihkan keranjang dari localStorage hanya sekali setelah mount
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (raw) setCart(JSON.parse(raw));
    } catch {}
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {}
  }, [cart, loaded]);

  const visible = useMemo(
    () =>
      products.filter(
        (p) =>
          (filter === "semua" || p.category === filter) &&
          p.name.toLowerCase().includes(query.trim().toLowerCase()),
      ),
    [products, filter, query],
  );

  const lines = useMemo(
    () =>
      Object.entries(cart)
        .map(([id, qty]) => ({
          product: products.find((p) => p.id === id),
          qty,
        }))
        .filter((l): l is { product: Product; qty: number } => !!l.product && l.qty > 0),
    [cart, products],
  );
  const count = lines.reduce((s, l) => s + l.qty, 0);
  const total = lines.reduce((s, l) => s + l.qty * l.product.price, 0);

  const add = (id: string, d = 1) =>
    setCart((c) => {
      const next = Math.max(0, (c[id] ?? 0) + d);
      const copy = { ...c };
      if (next === 0) delete copy[id];
      else copy[id] = next;
      return copy;
    });

  const checkout = async () => {
    setError("");
    if (!name.trim()) return setError("Nama penerima wajib diisi.");
    if (phone.replace(/\D/g, "").length < 8)
      return setError("Isi nomor WhatsApp yang aktif.");
    setSending(true);
    try {
      const res = await fetch("/api/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone,
          address,
          note,
          website,
          items: lines.map((l) => ({ id: l.product.id, qty: l.qty })),
        }),
      });
      const data = (await res.json()) as { code?: string; error?: string };
      if (!res.ok) throw new Error(data.error ?? "Gagal membuat pesanan.");
      const text = [
        `Halo Savwa Store, saya mau pesan (kode ${data.code}):`,
        "",
        ...lines.map(
          (l, i) =>
            `${i + 1}. ${l.product.name} x${l.qty} = ${rupiah(l.qty * l.product.price)}`,
        ),
        "",
        `Subtotal: ${rupiah(total)} (belum termasuk ongkir)`,
        "",
        `Nama: ${name}`,
        `Alamat: ${address || "-"}`,
        note ? `Catatan: ${note}` : "",
      ]
        .filter((l, i, a) => !(l === "" && a[i - 1] === ""))
        .join("\n");
      setCart({});
      window.location.assign(
        `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(text)}`,
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "Terjadi kesalahan.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FBF6EE] text-[#3B2418]">
      <header className="sticky top-0 z-30 border-b border-[#E8D9C3] bg-[#FBF6EE]/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <a href="#" className="text-[#2E241C]" aria-label="Savwa">
            <Logo className="h-5 w-auto sm:h-6" />
          </a>
          <button
            onClick={() => setOpen(true)}
            className="relative rounded-full bg-[#7A2E1E] px-4 py-2 text-sm font-semibold text-white hover:bg-[#5F2316]"
          >
            Keranjang
            {count > 0 && (
              <span className="ml-2 rounded-full bg-white px-2 py-0.5 text-xs font-bold text-[#7A2E1E]">
                {count}
              </span>
            )}
          </button>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-4 pb-6 pt-10 text-center">
        <p className="text-sm font-semibold uppercase tracking-widest text-[#C98A4B]">
          Kue semprong &amp; camilan
        </p>
        <h1 className="mx-auto mt-2 max-w-2xl text-4xl font-bold leading-tight sm:text-5xl">
          Renyah, wangi, cocok untuk teman ngobrol dan hampers
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-[#6B4A36]">
          Pilih varian favoritmu, masukkan ke keranjang, lalu selesaikan pesanan
          lewat WhatsApp. Pengiriman Jabodetabek.
        </p>
      </section>

      <section className="mx-auto max-w-6xl px-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((c) => (
              <button
                key={c.key}
                onClick={() => setFilter(c.key)}
                className={`rounded-full border px-4 py-1.5 text-sm font-medium transition ${
                  filter === c.key
                    ? "border-[#7A2E1E] bg-[#7A2E1E] text-white"
                    : "border-[#E0CDB0] bg-white hover:border-[#7A2E1E]"
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari varian..."
            className="w-full rounded-full border border-[#E0CDB0] bg-white px-4 py-2 text-sm outline-none focus:border-[#7A2E1E] sm:w-64"
          />
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 pb-16 sm:grid-cols-3 lg:grid-cols-4 sm:gap-4">
          {visible.map((p) => (
            <ProductCard key={p.id} p={p} qty={cart[p.id] ?? 0} onAdd={add} />
          ))}
          {visible.length === 0 && (
            <p className="col-span-full py-12 text-center text-[#6B4A36]">
              Produk tidak ditemukan.
            </p>
          )}
        </div>
      </section>

      <footer className="border-t border-[#E8D9C3] py-8 text-center text-sm text-[#6B4A36]">
        <p>© savwa.store · Pengiriman Jabodetabek</p>
        <p className="mt-1">Harga belum termasuk ongkos kirim.</p>
      </footer>

      {count > 0 && !open && (
        <button
          onClick={() => setOpen(true)}
          className="fixed inset-x-4 bottom-4 z-30 mx-auto flex max-w-md items-center justify-between rounded-full bg-[#7A2E1E] px-6 py-3 font-semibold text-white shadow-lg sm:hidden"
        >
          <span>{count} item</span>
          <span>{rupiah(total)} · Lihat keranjang</span>
        </button>
      )}

      {open && (
        <div className="fixed inset-0 z-40 flex justify-end">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setOpen(false)}
          />
          <aside className="relative flex h-full w-full max-w-md flex-col bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-[#E8D9C3] px-5 py-4">
              <h2 className="text-lg font-bold">Keranjang</h2>
              <button
                onClick={() => setOpen(false)}
                className="text-2xl leading-none text-[#6B4A36]"
                aria-label="Tutup"
              >
                ×
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-4">
              {lines.length === 0 ? (
                <p className="py-10 text-center text-[#6B4A36]">
                  Keranjang masih kosong.
                </p>
              ) : (
                <ul className="divide-y divide-[#F0E4D0]">
                  {lines.map(({ product: p, qty }) => (
                    <li key={p.id} className="flex items-start gap-3 py-3">
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold">{p.name}</p>
                        <p className="text-xs text-[#6B4A36]">
                          {p.size} · {rupiah(p.price)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => add(p.id, -1)}
                          className="h-7 w-7 rounded-full border border-[#E0CDB0]"
                        >
                          −
                        </button>
                        <span className="w-5 text-center text-sm">{qty}</span>
                        <button
                          onClick={() => add(p.id, 1)}
                          className="h-7 w-7 rounded-full border border-[#E0CDB0]"
                        >
                          +
                        </button>
                      </div>
                      <p className="w-24 text-right text-sm font-semibold">
                        {rupiah(p.price * qty)}
                      </p>
                    </li>
                  ))}
                </ul>
              )}

              {lines.length > 0 && (
                <div className="mt-4 space-y-3">
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Nama penerima"
                    className="w-full rounded-lg border border-[#E0CDB0] px-3 py-2 text-sm outline-none focus:border-[#7A2E1E]"
                  />
                  <input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Nomor WhatsApp (08xx...)"
                    inputMode="tel"
                    className="w-full rounded-lg border border-[#E0CDB0] px-3 py-2 text-sm outline-none focus:border-[#7A2E1E]"
                  />
                  <input
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    tabIndex={-1}
                    autoComplete="off"
                    aria-hidden="true"
                    className="absolute left-[-9999px] h-0 w-0 opacity-0"
                  />
                  <textarea
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Alamat lengkap (untuk cek ongkir)"
                    rows={3}
                    className="w-full rounded-lg border border-[#E0CDB0] px-3 py-2 text-sm outline-none focus:border-[#7A2E1E]"
                  />
                  <input
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Catatan (opsional, misal kartu ucapan)"
                    className="w-full rounded-lg border border-[#E0CDB0] px-3 py-2 text-sm outline-none focus:border-[#7A2E1E]"
                  />
                </div>
              )}
            </div>

            <div className="border-t border-[#E8D9C3] px-5 py-4">
              <div className="mb-3 flex justify-between font-semibold">
                <span>Subtotal</span>
                <span>{rupiah(total)}</span>
              </div>
              <p className="mb-3 text-xs text-[#6B4A36]">
                Ongkir dihitung setelah alamat dikonfirmasi lewat WhatsApp.
              </p>
              {error && (
                <p className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
                  {error}
                </p>
              )}
              <button
                disabled={lines.length === 0 || sending}
                onClick={checkout}
                className="w-full rounded-full bg-[#1F9D55] py-3 font-semibold text-white hover:bg-[#188046] disabled:cursor-not-allowed disabled:opacity-40"
              >
                {sending ? "Memproses..." : "Pesan via WhatsApp"}
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

function ProductCard({
  p,
  qty,
  onAdd,
}: {
  p: Product;
  qty: number;
  onAdd: (id: string, d?: number) => void;
}) {
  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-[#E8D9C3] bg-white">
      <div
        className="relative flex aspect-[4/3] items-center justify-center"
        style={{
          background: `radial-gradient(circle at 35% 30%, ${p.color}EE, ${p.color}99)`,
        }}
      >
        <span className="px-3 text-center text-sm font-semibold text-white drop-shadow">
          {p.size}
        </span>
        {p.bestSeller && (
          <span className="absolute left-2 top-2 rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-bold text-[#7A2E1E]">
            ★ Favorit
          </span>
        )}
        {p.soldOut && (
          <span className="absolute inset-0 flex items-center justify-center bg-black/50 text-sm font-bold text-white">
            HABIS
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-3">
        <h3 className="text-sm font-semibold leading-snug">{p.name}</h3>
        {p.note && <p className="mt-0.5 text-xs text-[#6B4A36]">{p.note}</p>}
        <p className="mt-2 text-base font-bold text-[#7A2E1E]">
          {rupiah(p.price)}
        </p>
        <div className="mt-auto pt-3">
          {p.soldOut ? (
            <button
              disabled
              className="w-full rounded-full bg-[#E8D9C3] py-2 text-sm font-semibold text-[#6B4A36]"
            >
              Habis
            </button>
          ) : qty === 0 ? (
            <button
              onClick={() => onAdd(p.id, 1)}
              className="w-full rounded-full border border-[#7A2E1E] py-2 text-sm font-semibold text-[#7A2E1E] hover:bg-[#7A2E1E] hover:text-white"
            >
              + Keranjang
            </button>
          ) : (
            <div className="flex items-center justify-between rounded-full bg-[#7A2E1E] px-2 py-1 text-white">
              <button onClick={() => onAdd(p.id, -1)} className="h-7 w-7 text-lg">
                −
              </button>
              <span className="text-sm font-semibold">{qty}</span>
              <button onClick={() => onAdd(p.id, 1)} className="h-7 w-7 text-lg">
                +
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
