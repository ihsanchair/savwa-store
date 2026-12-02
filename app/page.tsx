import Store from "./Store";
import { all, type ProductRow } from "@/lib/db";
import type { Product } from "@/lib/products";

export const dynamic = "force-dynamic";

export default async function Home() {
  const rows = await all<ProductRow>(
    "SELECT * FROM products WHERE active = 1 ORDER BY sort",
  );
  // Hanya field publik: harga modal dan stok tidak ikut dikirim ke browser
  const products: Product[] = rows.map((r) => ({
    id: r.id,
    name: r.name,
    category: r.category,
    price: r.price,
    size: r.size,
    color: r.color,
    note: r.note ?? undefined,
    soldOut: r.sold_out === 1,
    bestSeller: r.best_seller === 1,
  }));
  return <Store products={products} />;
}
