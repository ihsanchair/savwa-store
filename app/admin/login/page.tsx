import type { Metadata } from "next";
import { authConfigured } from "@/lib/auth";
import { loginAction } from "../actions";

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
    <div className="flex min-h-screen items-center justify-center bg-[#F4EFE6] px-4">
      <form
        action={loginAction}
        className="w-full max-w-sm space-y-4 rounded-2xl border border-[#E0D2BA] bg-white p-6 shadow-sm"
      >
        <h1 className="text-xl font-bold text-[#7A2E1E]">Masuk dashboard</h1>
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
          className="w-full rounded-lg border border-[#E0CDB0] px-3 py-2 outline-none focus:border-[#7A2E1E]"
        />
        <button className="w-full rounded-full bg-[#7A2E1E] py-2.5 font-semibold text-white hover:bg-[#5F2316]">
          Masuk
        </button>
      </form>
    </div>
  );
}
