import Link from "next/link";
import ProductForm from "@/components/ProductForm";
import { createProductAction } from "@/app/admin/actions";

export default async function ProdukBaru({ searchParams }: { searchParams: Promise<{ err?: string }> }) {
  const { err } = await searchParams;
  return (
    <div className="mx-auto max-w-3xl space-y-4 p-4 lg:p-8">
      <div className="flex items-center gap-2 text-sm text-[#78716C]">
        <Link href="/admin" className="rounded-full border border-[#E7E5E4] bg-white px-2.5 py-0.5 hover:bg-[#F4F3F1]">
          Produk
        </Link>
        <span>/</span>
        <span className="font-medium text-[#1C1917]">Produk baru</span>
      </div>
      <h1 className="text-xl font-semibold">Tambah produk</h1>
      {err && <p className="rounded-xl bg-[#FCEAEA] px-4 py-2.5 text-sm text-[#B83232]">{err}</p>}
      <ProductForm p={null} action={createProductAction} submitLabel="Simpan produk" />
    </div>
  );
}
