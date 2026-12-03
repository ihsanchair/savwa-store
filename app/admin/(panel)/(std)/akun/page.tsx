import { all } from "@/lib/db";
import { fmtDateTime } from "@/lib/db";
import { requireAuth, PASSWORD_MIN, type Admin } from "@/lib/auth";
import {
  approveAdminAction,
  changePasswordAction,
  logoutAction,
  removeAdminAction,
  updateProfileAction,
} from "@/app/admin/actions";
import { Notice } from "@/components/AuthCard";
import { card, inputCls } from "@/components/ui";

const OK: Record<string, string> = {
  profil: "Profil tersimpan.",
  password: "Password diganti. Perangkat lain otomatis keluar.",
  setuju: "Akun disetujui. Sekarang dia bisa masuk.",
  tolak: "Pendaftaran ditolak.",
  hapus: "Akun dihapus.",
};

export default async function AkunPage({ searchParams }: { searchParams: Promise<{ ok?: string; err?: string }> }) {
  const me = await requireAuth();
  const { ok, err } = await searchParams;
  const admins = await all<Admin>(
    "SELECT id, name, email, role, status, created_at, last_login_at FROM admins ORDER BY status DESC, role DESC, id",
  );
  const pending = admins.filter((a) => a.status === "pending");
  const active = admins.filter((a) => a.status === "active");

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold">Akun</h1>
          <p className="text-sm text-[#78716C]">
            Masuk sebagai <b className="text-[#1C1917]">{me.name}</b> · {me.role === "owner" ? "Pemilik" : "Admin"}
          </p>
        </div>
        <form action={logoutAction}>
          <button className="rounded-xl border border-[#E7E5E4] bg-white px-4 py-2 text-sm font-medium hover:bg-[#F4F3F1]">
            Keluar
          </button>
        </form>
      </div>

      {ok && OK[ok] && <Notice tone="ok">{OK[ok]}</Notice>}
      {err && <Notice tone="error">{err}</Notice>}

      {pending.length > 0 && (
        <section className={`${card} overflow-hidden border-[#FBD9BF]`}>
          <header className="border-b border-[#F0EEEB] bg-[#FDEFE4] px-5 py-3">
            <h2 className="text-sm font-semibold text-[#C25E16]">Menunggu persetujuan · {pending.length}</h2>
          </header>
          <ul className="divide-y divide-[#F0EEEB]">
            {pending.map((a) => (
              <li key={a.id} className="flex flex-wrap items-center gap-3 px-5 py-3">
                <Avatar name={a.name} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{a.name}</p>
                  <p className="truncate text-xs text-[#78716C]">
                    {a.email} · daftar {fmtDateTime(a.created_at)}
                  </p>
                </div>
                <div className="flex gap-2">
                  <form action={removeAdminAction}>
                    <input type="hidden" name="id" value={a.id} />
                    <button className="rounded-lg border border-[#E7E5E4] px-3 py-1.5 text-xs font-medium hover:bg-[#F4F3F1]">
                      Tolak
                    </button>
                  </form>
                  <form action={approveAdminAction}>
                    <input type="hidden" name="id" value={a.id} />
                    <button className="rounded-lg bg-[#1C1917] px-3 py-1.5 text-xs font-semibold text-white">Setujui</button>
                  </form>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className={`${card} overflow-hidden`}>
        <header className="flex items-center justify-between border-b border-[#F0EEEB] px-5 py-3">
          <h2 className="text-sm font-semibold">Pengelola toko</h2>
          <span className="text-xs text-[#A8A29E]">Pendaftar baru daftar di /admin/daftar</span>
        </header>
        <ul className="divide-y divide-[#F0EEEB]">
          {active.map((a) => (
            <li key={a.id} className="flex items-center gap-3 px-5 py-3">
              <Avatar name={a.name} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">
                  {a.name}
                  {a.id === me.id && <span className="ml-1.5 text-xs font-normal text-[#A8A29E]">(kamu)</span>}
                </p>
                <p className="truncate text-xs text-[#78716C]">
                  {a.email}
                  {a.last_login_at ? ` · terakhir masuk ${fmtDateTime(a.last_login_at)}` : ""}
                </p>
              </div>
              <span
                className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                  a.role === "owner" ? "bg-[#1C1917] text-white" : "bg-[#F4F3F1] text-[#57534E]"
                }`}
              >
                {a.role === "owner" ? "Pemilik" : "Admin"}
              </span>
              {me.role === "owner" && a.id !== me.id && a.role !== "owner" && (
                <form action={removeAdminAction}>
                  <input type="hidden" name="id" value={a.id} />
                  <button className="text-xs text-[#B83232] underline">Hapus</button>
                </form>
              )}
            </li>
          ))}
        </ul>
      </section>

      <div className="grid gap-5 md:grid-cols-2">
        <form action={updateProfileAction} className={`${card} space-y-3 p-5`}>
          <h2 className="text-sm font-semibold">Profil</h2>
          <label className="block text-xs text-[#78716C]">
            Nama
            <input name="name" defaultValue={me.name} required maxLength={60} className={`${inputCls} mt-1`} />
          </label>
          <label className="block text-xs text-[#78716C]">
            Email
            <input type="email" name="email" defaultValue={me.email} required className={`${inputCls} mt-1`} />
          </label>
          <button className="rounded-xl bg-[#1C1917] px-4 py-2 text-sm font-semibold text-white">Simpan profil</button>
        </form>

        <form action={changePasswordAction} className={`${card} space-y-3 p-5`}>
          <h2 className="text-sm font-semibold">Ganti password</h2>
          <label className="block text-xs text-[#78716C]">
            Password lama
            <input type="password" name="current" autoComplete="current-password" required className={`${inputCls} mt-1`} />
          </label>
          <label className="block text-xs text-[#78716C]">
            Password baru (min. {PASSWORD_MIN} karakter)
            <input type="password" name="password" autoComplete="new-password" required minLength={PASSWORD_MIN} className={`${inputCls} mt-1`} />
          </label>
          <label className="block text-xs text-[#78716C]">
            Ulangi password baru
            <input type="password" name="password2" autoComplete="new-password" required minLength={PASSWORD_MIN} className={`${inputCls} mt-1`} />
          </label>
          <button className="rounded-xl bg-[#1C1917] px-4 py-2 text-sm font-semibold text-white">Ganti password</button>
        </form>
      </div>
    </div>
  );
}

function Avatar({ name }: { name: string }) {
  const ini = name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
  return (
    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#2E241C] text-xs font-semibold text-[#F5F0E8]">
      {ini}
    </span>
  );
}
