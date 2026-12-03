import type { Metadata } from "next";
import { authConfigured } from "@/lib/auth";
import { loginAction } from "../actions";
import { Logo } from "@/components/Logo";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Masuk | Savwa",
  robots: { index: false, follow: false },
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ salah?: string }>;
}) {
  const { salah } = await searchParams;
  const ready = authConfigured();
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F4F3F1] px-4">
      <form
        action={loginAction}
        className="w-full max-w-sm space-y-4 rounded-2xl border border-[#E7E5E4] bg-white p-6 border border-[#E7E5E4]"
      >
        <div className="space-y-3 pb-1 text-[#2E241C]">
          <Logo className="h-5 w-auto" />
          <h1 className="text-sm font-medium text-[#78716C]">Masuk ke dashboard</h1>
        </div>
        {!ready && (
          <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
            Password admin belum diatur di server (ADMIN_PASSWORD, minimal 8 karakter).
          </p>
        )}
        {salah && (
          <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">Password salah.</p>
        )}
        <input
          type="password"
          name="password"
          placeholder="Password"
          autoComplete="current-password"
          autoFocus
          className="w-full rounded-lg border border-[#E7E5E4] px-3 py-2 outline-none focus:border-[#2E241C]"
        />
        <button className="w-full rounded-full bg-[#2E241C] py-2.5 font-semibold text-white hover:bg-[#1C1611]">
          Masuk
        </button>
      </form>
    </div>
  );
}
