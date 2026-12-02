// Menghasilkan migrations/0002_seed_products.sql dari lib/products.ts + harga modal (reseller).
// Jalankan: node --experimental-strip-types scripts/gen-seed.ts
import { writeFileSync } from "node:fs";
import { PRODUCTS } from "../lib/products.ts";

// Harga modal jenjang Reseller (Rp). Yang tidak ada = belum diketahui (null).
const COST: Record<string, number> = {
  "reguler-original": 30000,
  "reguler-wijen": 35000,
  "reguler-durian": 38000,
  "reguler-cokelat": 38000,
  "reguler-cokelat-kacang": 38000,
  "reguler-dark-chocolate": 38000,
  "reguler-cokelat-keju": 44000,
  "reguler-keju": 44000,
  "reguler-kacang": 44000,
  "reguler-teh-hijau": 44000,
  "reguler-cokelat-hazelnut": 44000,
  "reguler-signature-coffee": 51000,
  "reguler-gluten-free": 52000,
  "reguler-gluten-free-dark-chocolate": 58000,
  "reguler-cokelat-renyah": 58000,
  "mini-wijen": 23000,
  "mini-cokelat": 25000,
  "mini-cokelat-keju": 29000,
  "mini-keju": 29000,
  "mini-cokelat-hazelnut": 29000,
  "mini-gluten-free": 33000,
  "mini-gluten-free-dark-chocolate": 36000,
  "pouch-cokelat": 16000,
  "pouch-wijen": 16000,
  "pouch-keju": 19000,
  "pouch-cokelat-hazelnut": 19000,
  "pouch-cokelat-keju": 19000,
};

const q = (s: string | undefined) =>
  s === undefined ? "NULL" : `'${s.replace(/'/g, "''")}'`;

const rows = PRODUCTS.map((p, i) => {
  const cost = COST[p.id];
  return `(${q(p.id)}, ${q(p.name)}, ${q(p.category)}, ${q(p.size)}, ${p.price}, ${
    cost ?? "NULL"
  }, 0, 0, ${q(p.color)}, ${q(p.note)}, ${p.soldOut ? 1 : 0}, ${p.bestSeller ? 1 : 0}, 1, ${i})`;
});

const sql = `-- Seed produk (dihasilkan oleh scripts/gen-seed.ts)
INSERT INTO products (id, name, category, size, price, cost, stock, min_stock, color, note, sold_out, best_seller, active, sort) VALUES
${rows.join(",\n")};
`;
writeFileSync(new URL("../migrations/0002_seed_products.sql", import.meta.url), sql);
console.log(`${rows.length} produk, ${Object.keys(COST).length} dengan modal`);
