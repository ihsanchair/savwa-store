import Link from "next/link";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import AuthCard, { Field, Notice, authButton, authInput } from "@/components/AuthCard";
import { adminCount, currentAdmin } from "@/lib/auth";
import { loginAction } from "../actions";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Masuk | Savwa",
  robots: { index: false, follow: false },
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ err?: string; email?: string }>;
}) {
  const { err, email } = await searchParams;
  if ((await adminCount()) === 0) redirect("/admin/daftar");
  if (await currentAdmin()) redirect("/admin");

  return (
    <AuthCard
      title="Masuk ke dashboard"
      subtitle="Khusus pengelola Savwa Store."
      footer={
        <>
          Belum punya akun?{" "}
          <Link href="/admin/daftar" className="font-semibold text-[#1C1917] underline">
            Daftar
          </Link>
        </>
      }
    >
      <form action={loginAction} className="space-y-3">
        {err === "wrong" && <Notice tone="error">Email atau password salah.</Notice>}
        {err === "pending" && (
          <Notice tone="info">Akunmu belum disetujui. Minta pemilik toko menyetujuinya di menu Akun.</Notice>
        )}
        <Field label="Email">
          <input
            type="email"
            name="email"
            defaultValue={email ?? ""}
            autoComplete="email"
            required
            autoFocus={!email}
            className={authInput}
          />
        </Field>
        <Field label="Password">
          <input
            type="password"
            name="password"
            autoComplete="current-password"
            required
            autoFocus={!!email}
            className={authInput}
          />
        </Field>
        <button className={`${authButton} mt-2`}>Masuk</button>
      </form>
    </AuthCard>
  );
}
