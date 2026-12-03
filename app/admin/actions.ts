"use server";

import { redirect } from "next/navigation";
import {
  endOtherSessions,
  hashPassword,
  login,
  logout,
  normEmail,
  PASSWORD_MIN,
  register,
  requireAuth,
  validEmail,
  verifyPassword,
} from "@/lib/auth";
import { batch, first, stmt, STATUSES, type OrderStatus } from "@/lib/db";
import { changeStatus, createOrder, OrderError } from "@/lib/orders";

const int = (v: FormDataEntryValue | null, d = 0) => {
  const n = Math.floor(Number(String(v ?? "").replace(/[^\d-]/g, "")));
  return Number.isFinite(n) ? n : d;
};
const str = (v: FormDataEntryValue | null, max = 400) =>
  String(v ?? "").trim().slice(0, max);

export async function loginAction(formData: FormData) {
  const email = str(formData.get("email"), 120);
  const r = await login(email, String(formData.get("password") ?? ""));
  if (r === "ok") redirect("/admin");
  const q = new URLSearchParams({ email, err: r });
  redirect(`/admin/login?${q}`);
}

export async function registerAction(formData: FormData) {
  const name = str(formData.get("name"), 60);
  const email = normEmail(str(formData.get("email"), 120));
  const pw = String(formData.get("password") ?? "");
  const pw2 = String(formData.get("password2") ?? "");
  const back = (err: string) =>
    redirect(`/admin/daftar?${new URLSearchParams({ err, name, email })}`);
  if (!name) back("Nama wajib diisi.");
  if (!validEmail(email)) back("Email tidak valid.");
  if (pw.length < PASSWORD_MIN) back(`Password minimal ${PASSWORD_MIN} karakter.`);
  if (pw !== pw2) back("Konfirmasi password tidak sama.");
  if (await first("SELECT id FROM admins WHERE email = ?", email)) back("Email ini sudah terdaftar.");
  const { owner } = await register(name, email, pw);
  redirect(owner ? "/admin" : "/admin/daftar?menunggu=1");
}

export async function logoutAction() {
  await logout();
  redirect("/admin/login");
}

export async function updateProfileAction(formData: FormData) {
  const me = await requireAuth();
  const name = str(formData.get("name"), 60);
  const email = normEmail(str(formData.get("email"), 120));
  if (!name || !validEmail(email)) redirect("/admin/akun?err=Nama+dan+email+wajib+valid");
  const taken = await first<{ id: number }>("SELECT id FROM admins WHERE email = ? AND id != ?", email, me.id);
  if (taken) redirect("/admin/akun?err=Email+sudah+dipakai+akun+lain");
  await stmt("UPDATE admins SET name = ?, email = ? WHERE id = ?", name, email, me.id).run();
  redirect("/admin/akun?ok=profil");
}

export async function changePasswordAction(formData: FormData) {
  const me = await requireAuth();
  const cur = String(formData.get("current") ?? "");
  const pw = String(formData.get("password") ?? "");
  if (!(await verifyPassword(me.id, cur))) redirect("/admin/akun?err=Password+lama+salah");
  if (pw.length < PASSWORD_MIN) redirect(`/admin/akun?err=Password+baru+minimal+${PASSWORD_MIN}+karakter`);
  if (pw !== String(formData.get("password2") ?? "")) redirect("/admin/akun?err=Konfirmasi+password+tidak+sama");
  const { salt, hash } = await hashPassword(pw);
  await stmt("UPDATE admins SET pw_hash = ?, pw_salt = ? WHERE id = ?", hash, salt, me.id).run();
  await endOtherSessions(me.id);
  redirect("/admin/akun?ok=password");
}

export async function approveAdminAction(formData: FormData) {
  await requireAuth();
  await stmt("UPDATE admins SET status = 'active' WHERE id = ? AND status = 'pending'", int(formData.get("id"))).run();
  redirect("/admin/akun?ok=setuju");
}

export async function removeAdminAction(formData: FormData) {
  const me = await requireAuth();
  const id = int(formData.get("id"));
  const target = await first<{ role: string; status: string }>("SELECT role, status FROM admins WHERE id = ?", id);
  if (!target || id === me.id) redirect("/admin/akun");
  // pendaftar yang menunggu boleh ditolak siapa saja; akun aktif hanya bisa dihapus pemilik
  if (target.status === "active" && me.role !== "owner") redirect("/admin/akun?err=Hanya+pemilik+yang+bisa+menghapus+akun+aktif");
  if (target.role === "owner") redirect("/admin/akun?err=Akun+pemilik+tidak+bisa+dihapus");
  await batch([stmt("DELETE FROM sessions WHERE admin_id = ?", id), stmt("DELETE FROM admins WHERE id = ?", id)]);
  redirect(`/admin/akun?ok=${target.status === "pending" ? "tolak" : "hapus"}`);
}

export async function setStatusAction(formData: FormData) {
  await requireAuth();
  const id = int(formData.get("id"));
  const status = str(formData.get("status")) as OrderStatus;
  if (!STATUSES.includes(status)) return;
  await changeStatus(id, status);
  redirect(`/admin/pesanan/${id}`);
}

export async function updateShippingAction(formData: FormData) {
  await requireAuth();
  const id = int(formData.get("id"));
  await stmt(
    "UPDATE orders SET shipping = ?, note = ? WHERE id = ?",
    Math.max(0, int(formData.get("shipping"))),
    str(formData.get("note"), 300) || null,
    id,
  ).run();
  redirect(`/admin/pesanan/${id}`);
}

export async function createManualOrderAction(formData: FormData) {
  await requireAuth();
  let items: { id: string; qty: number }[] = [];
  try {
    items = JSON.parse(String(formData.get("items") ?? "[]"));
  } catch {}
  const name = str(formData.get("name"), 80);
  if (!name) redirect("/admin/pesanan/baru?err=Nama+wajib+diisi");
  const status = str(formData.get("status")) as OrderStatus;
  let code: string;
  try {
    ({ code } = await createOrder({
      name,
      phone: str(formData.get("phone"), 20),
      address: str(formData.get("address")),
      note: str(formData.get("note"), 300),
      shipping: Math.max(0, int(formData.get("shipping"))),
      status: STATUSES.includes(status) ? status : "baru",
      source: "manual",
      items,
    }));
  } catch (e) {
    const msg = e instanceof OrderError ? e.message : "Gagal menyimpan pesanan.";
    redirect(`/admin/pesanan/baru?err=${encodeURIComponent(msg)}`);
  }
  const row = await first<{ id: number }>("SELECT id FROM orders WHERE code = ?", code);
  redirect(`/admin/pesanan/${row?.id ?? ""}`);
}

const CATS = ["reguler", "mini", "pouch", "hampers", "lainnya"];

function productFields(formData: FormData) {
  const costRaw = str(formData.get("cost"), 12);
  const color = str(formData.get("color"), 7);
  const category = str(formData.get("category"), 20);
  return {
    name: str(formData.get("name"), 120),
    category: CATS.includes(category) ? category : "lainnya",
    size: str(formData.get("size"), 60),
    color: /^#[0-9a-fA-F]{6}$/.test(color) ? color : "#C98A4B",
    note: str(formData.get("note"), 200) || null,
    price: Math.max(0, int(formData.get("price"))),
    cost: costRaw === "" ? null : Math.max(0, int(costRaw)),
    stock: int(formData.get("stock")),
    min_stock: Math.max(0, int(formData.get("min_stock"))),
    sold_out: formData.get("sold_out") ? 1 : 0,
    best_seller: formData.get("best_seller") ? 1 : 0,
    active: formData.get("active") ? 1 : 0,
  };
}

export async function updateProductAction(formData: FormData) {
  await requireAuth();
  const id = str(formData.get("id"), 120);
  const f = productFields(formData);
  if (!f.name || !f.size) redirect(`/admin/produk/${encodeURIComponent(id)}`);
  await stmt(
    `UPDATE products SET name = ?, category = ?, size = ?, color = ?, note = ?, price = ?, cost = ?,
       stock = ?, min_stock = ?, sold_out = ?, best_seller = ?, active = ? WHERE id = ?`,
    f.name, f.category, f.size, f.color, f.note, f.price, f.cost,
    f.stock, f.min_stock, f.sold_out, f.best_seller, f.active, id,
  ).run();
  redirect(`/admin/produk/${encodeURIComponent(id)}?ok=1`);
}

export async function createProductAction(formData: FormData) {
  await requireAuth();
  const f = productFields(formData);
  if (!f.name || !f.size) redirect("/admin/produk/baru?err=Nama+dan+ukuran+wajib+diisi");
  const slug = f.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "produk";
  const id = `${slug}-${Math.random().toString(36).slice(2, 6)}`;
  await stmt(
    `INSERT INTO products (id, name, category, size, color, note, price, cost, stock, min_stock, sold_out, best_seller, active, sort)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, (SELECT COALESCE(MAX(sort), 0) + 1 FROM products))`,
    id, f.name, f.category, f.size, f.color, f.note, f.price, f.cost,
    f.stock, f.min_stock, f.sold_out, f.best_seller, f.active,
  ).run();
  redirect(`/admin/produk/${encodeURIComponent(id)}?ok=1`);
}

export async function addPurchaseAction(formData: FormData) {
  await requireAuth();
  let items: { id: string; qty: number; cost: number }[] = [];
  try {
    items = JSON.parse(String(formData.get("items") ?? "[]"));
  } catch {}
  items = items.filter((i) => i.id && Number(i.qty) > 0);
  if (items.length === 0) redirect("/admin/belanja?err=Isi+jumlah+minimal+satu+varian");

  const date = str(formData.get("date"), 10) || new Date().toISOString().slice(0, 10);
  const tier = ["dropship", "reseller", "pasukan"].includes(str(formData.get("tier")))
    ? str(formData.get("tier"))
    : "reseller";
  const code = `P${Date.now()}`;
  const statements = [
    stmt(
      "INSERT INTO purchases (date, tier, shipping, note) VALUES (?, ?, ?, ?)",
      date,
      tier,
      Math.max(0, int(formData.get("shipping"))),
      `${code}|${str(formData.get("note"), 300)}`,
    ),
  ];
  for (const i of items) {
    const qty = Math.min(9999, Math.floor(Number(i.qty)));
    const cost = Math.max(0, Math.floor(Number(i.cost) || 0));
    statements.push(
      stmt(
        `INSERT INTO purchase_items (purchase_id, product_id, qty, unit_cost)
         VALUES ((SELECT id FROM purchases WHERE note LIKE ? LIMIT 1), ?, ?, ?)`,
        `${code}|%`,
        i.id,
        qty,
        cost,
      ),
      stmt(
        "UPDATE products SET stock = stock + ?, cost = COALESCE(cost, ?) WHERE id = ?",
        qty,
        cost || null,
        i.id,
      ),
    );
  }
  // hapus penanda kode dari catatan setelah semua baris terhubung
  statements.push(
    stmt("UPDATE purchases SET note = NULLIF(substr(note, instr(note, '|') + 1), '') WHERE note LIKE ?", `${code}|%`),
  );
  await batch(statements);
  redirect("/admin/belanja?ok=1");
}
