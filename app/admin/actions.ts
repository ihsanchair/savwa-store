"use server";

import { redirect } from "next/navigation";
import { login, logout, requireAuth } from "@/lib/auth";
import { batch, first, stmt, STATUSES, type OrderStatus } from "@/lib/db";
import { changeStatus, createOrder, OrderError } from "@/lib/orders";

const int = (v: FormDataEntryValue | null, d = 0) => {
  const n = Math.floor(Number(String(v ?? "").replace(/[^\d-]/g, "")));
  return Number.isFinite(n) ? n : d;
};
const str = (v: FormDataEntryValue | null, max = 400) =>
  String(v ?? "").trim().slice(0, max);

export async function loginAction(formData: FormData) {
  const ok = await login(String(formData.get("password") ?? ""));
  redirect(ok ? "/admin" : "/admin/login?salah=1");
}

export async function logoutAction() {
  await logout();
  redirect("/admin/login");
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

export async function updateProductAction(formData: FormData) {
  await requireAuth();
  const costRaw = str(formData.get("cost"), 12);
  await stmt(
    `UPDATE products SET price = ?, cost = ?, stock = ?, min_stock = ?, sold_out = ?, active = ? WHERE id = ?`,
    Math.max(0, int(formData.get("price"))),
    costRaw === "" ? null : Math.max(0, int(costRaw)),
    int(formData.get("stock")),
    Math.max(0, int(formData.get("min_stock"))),
    formData.get("sold_out") ? 1 : 0,
    formData.get("active") ? 1 : 0,
    str(formData.get("id"), 120),
  ).run();
  redirect(`/admin/stok#${encodeURIComponent(str(formData.get("id"), 120))}`);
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
