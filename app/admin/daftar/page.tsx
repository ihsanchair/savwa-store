import Link from "next/link";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import AuthCard, { Field, Notice, authButton, authInput } from "@/components/AuthCard";
import { adminCount, currentAdmin, PASSWORD_MIN } from "@/lib/auth";
import { registerAction } from "../actions";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Daftar | Savwa",
  robots: { index: false, follow: false },
};

export default async function DaftarPage({
  searchParams,
}: {
  searchParams: Promise<{ err?: string; name?: string; email?: string; menunggu?: string }>;
}) {
  const sp = await searchParams;
  if (await currentAdmin()) redirect("/admin");
  const first = (await adminCount()) === 0;

  if (sp.menunggu) {
    return (
      <AuthCard
        title="Pendaftaran terkirim"
        footer={
          <Link href="/admin/login" className="font-semibold text-[#1C1917] underline">
            Kembali ke halaman masuk
          </Link>
        }
      >
        <p className="text-sm leading-relaxed text-[#57534E]">
          Akunmu sudah dibuat dan sedang menunggu persetujuan pemilik toko. Setelah disetujui di menu{" "}
          <b>Akun</b>, kamu bisa masuk dengan email dan password yang tadi didaftarkan.
        </p>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title={first ? "Buat akun pemilik" : "Daftar akun admin"}
      subtitle={
        first
          ? "Belum ada akun sama sekali. Akun pertama otomatis menjadi pemilik toko."
          : "Setelah daftar, akunmu perlu disetujui pemilik toko dulu."
      }
      footer={
        first ? null : (
          <>
            Sudah punya akun?{" "}
            <Link href="/admin/login" className="font-semibold text-[#1C1917] underline">
              Masuk
            </Link>
          </>
        )
      }
    >
      <form action={registerAction} className="space-y-3">
        {sp.err && <Notice tone="error">{sp.err}</Notice>}
        <Field label="Nama">
          <input name="name" defaultValue={sp.name ?? ""} autoComplete="name" required maxLength={60} autoFocus className={authInput} />
        </Field>
        <Field label="Email">
          <input type="email" name="email" defaultValue={sp.email ?? ""} autoComplete="email" required className={authInput} />
        </Field>
        <Field label={`Password (minimal ${PASSWORD_MIN} karakter)`}>
          <input type="password" name="password" autoComplete="new-password" required minLength={PASSWORD_MIN} className={authInput} />
        </Field>
        <Field label="Ulangi password">
          <input type="password" name="password2" autoComplete="new-password" required minLength={PASSWORD_MIN} className={authInput} />
        </Field>
        <button className={`${authButton} mt-2`}>{first ? "Buat akun & masuk" : "Daftar"}</button>
      </form>
    </AuthCard>
  );
}
