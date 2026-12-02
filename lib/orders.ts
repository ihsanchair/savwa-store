import { all, batch, first, stmt, type OrderStatus, type ProductRow } from "./db";

export type OrderInput = {
  name: string;
  phone: string;
  address: string;
  note: string;
  shipping?: number;
  status?: OrderStatus;
  source: "web" | "manual";
  items: { id: string; qty: number }[];
};

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function makeCode(): string {
  const wib = new Date(Date.now() + 7 * 3600 * 1000);
  const ymd = wib.toISOString().slice(2, 10).replace(/-/g, "");
  const rnd = crypto.getRandomValues(new Uint8Array(3));
  return `SV${ymd}${Array.from(rnd, (b) => ALPHABET[b % ALPHABET.length]).join("")}`;
}

export class OrderError extends Error {}

export async function createOrder(input: OrderInput): Promise<{ code: string; total: number }> {
  const merged = new Map<string, number>();
  for (const it of input.items) {
    const qty = Math.floor(it.qty);
    if (!it.id || !Number.isFinite(qty) || qty < 1 || qty > 99) continue;
    merged.set(it.id, Math.min(99, (merged.get(it.id) ?? 0) + qty));
  }
  if (merged.size === 0) throw new OrderError("Keranjang kosong.");
  if (merged.size > 40) throw new OrderError("Terlalu banyak item.");

  const ids = [...merged.keys()];
  const products = await all<ProductRow>(
    `SELECT * FROM products WHERE active = 1 AND id IN (${ids.map(() => "?").join(",")})`,
    ...ids,
  );
  if (products.length !== ids.length) throw new OrderError("Ada produk yang tidak tersedia.");

  // Pelanggan: cocokkan berdasarkan nomor HP
  const phone = input.phone.replace(/[^\d+]/g, "");
  let customerId: number | null = null;
  if (phone) {
    const c = await first<{ id: number }>(
      "SELECT id FROM customers WHERE phone = ? LIMIT 1",
      phone,
    );
    if (c) {
      customerId = c.id;
      await stmt(
        "UPDATE customers SET name = ?, address = CASE WHEN ? <> '' THEN ? ELSE address END WHERE id = ?",
        input.name,
        input.address,
        input.address,
        c.id,
      ).run();
    }
  }
  if (customerId === null) {
    const r = await stmt(
      "INSERT INTO customers (name, phone, address) VALUES (?, ?, ?)",
      input.name,
      phone || null,
      input.address || null,
    ).run();
    customerId = Number(r.meta.last_row_id);
  }

  const code = makeCode();
  const status: OrderStatus = input.status ?? "baru";
  const statements = [
    stmt(
      `INSERT INTO orders (code, customer_id, customer_name, phone, address, note, status, shipping, source)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      code,
      customerId,
      input.name,
      phone || null,
      input.address || null,
      input.note || null,
      status,
      Math.max(0, Math.floor(input.shipping ?? 0)),
      input.source,
    ),
  ];
  let total = 0;
  for (const p of products) {
    const qty = merged.get(p.id)!;
    total += qty * p.price;
    statements.push(
      stmt(
        `INSERT INTO order_items (order_id, product_id, name, qty, price, cost)
         VALUES ((SELECT id FROM orders WHERE code = ?), ?, ?, ?, ?, ?)`,
        code,
        p.id,
        p.name,
        qty,
        p.price,
        p.cost,
      ),
    );
    if (status !== "batal") {
      statements.push(stmt("UPDATE products SET stock = stock - ? WHERE id = ?", qty, p.id));
    }
  }
  await batch(statements);
  return { code, total };
}

/** Ubah status pesanan; stok dikembalikan saat batal dan dikurangi lagi bila batal dibatalkan. */
export async function changeStatus(orderId: number, next: OrderStatus) {
  const cur = await first<{ status: OrderStatus }>("SELECT status FROM orders WHERE id = ?", orderId);
  if (!cur || cur.status === next) return;
  const items = await all<{ product_id: string; qty: number }>(
    "SELECT product_id, qty FROM order_items WHERE order_id = ?",
    orderId,
  );
  const statements = [stmt("UPDATE orders SET status = ? WHERE id = ?", next, orderId)];
  const sign = next === "batal" ? 1 : cur.status === "batal" ? -1 : 0;
  if (sign !== 0) {
    for (const it of items) {
      statements.push(
        stmt("UPDATE products SET stock = stock + ? WHERE id = ?", sign * it.qty, it.product_id),
      );
    }
  }
  await batch(statements);
}
