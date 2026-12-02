import { createOrder, OrderError } from "@/lib/orders";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Permintaan tidak valid." }, { status: 400 });
  }

  // Honeypot: kolom tersembunyi yang tidak diisi manusia
  if (typeof body.website === "string" && body.website !== "") {
    return Response.json({ code: "SV000000XXX", total: 0 });
  }

  const name = String(body.name ?? "").trim().slice(0, 80);
  const phone = String(body.phone ?? "").trim().slice(0, 20);
  const address = String(body.address ?? "").trim().slice(0, 400);
  const note = String(body.note ?? "").trim().slice(0, 300);
  if (!name) return Response.json({ error: "Nama wajib diisi." }, { status: 400 });
  if (phone.replace(/\D/g, "").length < 8)
    return Response.json({ error: "Nomor WhatsApp tidak valid." }, { status: 400 });

  const rawItems = Array.isArray(body.items) ? body.items : [];
  const items = rawItems
    .slice(0, 60)
    .map((i) => ({ id: String((i as { id?: unknown }).id ?? ""), qty: Number((i as { qty?: unknown }).qty) }));

  try {
    const r = await createOrder({ name, phone, address, note, source: "web", items });
    return Response.json(r);
  } catch (e) {
    if (e instanceof OrderError) return Response.json({ error: e.message }, { status: 400 });
    console.error(e);
    return Response.json({ error: "Terjadi kesalahan, coba lagi." }, { status: 500 });
  }
}
