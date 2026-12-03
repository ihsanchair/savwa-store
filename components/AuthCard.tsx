import { Logo } from "./Logo";

export const authInput =
  "w-full rounded-xl border border-[#E7E5E4] bg-white px-3.5 py-2.5 text-sm outline-none placeholder:text-[#A8A29E] focus:border-[#1C1917]";
export const authButton =
  "w-full rounded-xl bg-[#1C1917] py-2.5 text-sm font-semibold text-white hover:bg-black";

export default function AuthCard({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F4F3F1] px-4 py-10 text-[#1C1917]">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex justify-center text-[#2E241C]">
          <Logo className="h-5 w-auto" />
        </div>
        <div className="rounded-2xl border border-[#E7E5E4] bg-white p-6">
          <h1 className="text-lg font-semibold">{title}</h1>
          {subtitle && <p className="mt-1 text-sm text-[#78716C]">{subtitle}</p>}
          <div className="mt-5">{children}</div>
        </div>
        {footer && <div className="mt-4 text-center text-sm text-[#78716C]">{footer}</div>}
      </div>
    </div>
  );
}

export function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-medium text-[#78716C]">{label}</span>
      {children}
    </label>
  );
}

export function Notice({ tone, children }: { tone: "error" | "ok" | "info"; children: React.ReactNode }) {
  const cls = {
    error: "bg-[#FCEAEA] text-[#B83232]",
    ok: "bg-[#E8F6EE] text-[#17804A]",
    info: "bg-[#F4F3F1] text-[#57534E]",
  }[tone];
  return <p className={`rounded-xl px-3.5 py-2.5 text-sm ${cls}`}>{children}</p>;
}
