import type { DayActivity } from "@/lib/catalog";
import { shortDate } from "@/lib/catalog";

export const card = "rounded-2xl border border-[#E7E5E4] bg-white";
export const inputCls =
  "w-full rounded-lg border border-[#E7E5E4] bg-white px-2.5 py-1.5 text-sm outline-none focus:border-[#2E241C]";

/** Bar bersegmen ala "▬▬▬▬▬" untuk skor kelengkapan. */
export function Segments({ done, total, className = "" }: { done: number; total: number; className?: string }) {
  return (
    <div className={`flex gap-1 ${className}`}>
      {Array.from({ length: total }, (_, i) => (
        <span key={i} className={`h-1.5 flex-1 rounded-full ${i < done ? "bg-[#1C1917]" : "bg-[#E7E5E4]"}`} />
      ))}
    </div>
  );
}

export function Chip({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border border-[#E7E5E4] bg-white px-2.5 py-0.5 text-xs font-medium text-[#1C1917] ${className}`}
    >
      {children}
    </span>
  );
}

export function Swatch({ color, name, className = "h-10 w-10 text-sm" }: { color: string; name: string; className?: string }) {
  const initials = name
    .replace(/^(Toples|Pouch|Hampers)\s+(Reguler|Mini)?\s*/i, "")
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
  return (
    <span
      className={`grid shrink-0 place-items-center rounded-xl font-semibold text-white ${className}`}
      style={{ background: color }}
    >
      {initials || "•"}
    </span>
  );
}

const ROWS = 9;

/** Grafik titik aktivitas: satu kolom per hari, titik bertumpuk dari bawah. */
export function DotActivity({ days }: { days: DayActivity[] }) {
  const max = Math.max(1, ...days.map((d) => d.sold + d.pending + d.restock));
  const per = Math.max(1, Math.ceil(max / ROWS));
  const dots = (n: number) => (n > 0 ? Math.max(1, Math.round(n / per)) : 0);
  const sold = days.reduce((s, d) => s + d.sold, 0);
  const pending = days.reduce((s, d) => s + d.pending, 0);
  const restock = days.reduce((s, d) => s + d.restock, 0);

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#78716C]">
        <Legend cls="bg-[#22A05B]" label={`Terjual · ${sold}`} />
        <Legend cls="bg-[#EA7A2B]" label={`Belum bayar · ${pending}`} />
        <Legend cls="bg-[#E9B949]" label={`Masuk dari pusat · ${restock}`} />
        <span className="ml-auto">1 titik = {per} pcs</span>
      </div>
      <div className="overflow-x-auto pb-1">
        <div className="flex min-w-max justify-between gap-[3px]">
          {days.map((d, idx) => {
            const g = dots(d.sold);
            const o = Math.min(ROWS - g, dots(d.pending));
            const y = Math.min(ROWS - g - o, dots(d.restock));
            const cells = [
              ...Array(ROWS - g - o - y).fill("bg-[#EEEDEB]"),
              ...Array(y).fill("bg-[#E9B949]"),
              ...Array(o).fill("bg-[#EA7A2B]"),
              ...Array(g).fill("bg-[#22A05B]"),
            ];
            const last = idx === days.length - 1;
            return (
              <div key={d.date} className="flex flex-col items-center">
                <div
                  title={`${shortDate(d.date)}: terjual ${d.sold}, belum bayar ${d.pending}, masuk ${d.restock}`}
                  className={`flex flex-col gap-[3px] rounded-sm ${last ? "outline outline-1 outline-offset-2 outline-[#A8A29E]" : ""}`}
                >
                  {cells.map((c, i) => (
                    <span key={i} className={`h-[9px] w-[9px] rounded-[2px] ${c}`} />
                  ))}
                </div>
                <span className="relative mt-2 h-3 w-[9px] text-[10px] text-[#A8A29E]">
                  {last ? (
                    <b className="absolute right-0 whitespace-nowrap text-[#1C1917]">Hari ini</b>
                  ) : idx % 7 === 0 && idx < days.length - 4 ? (
                    <span className="absolute left-0 whitespace-nowrap">{shortDate(d.date)}</span>
                  ) : null}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function Legend({ cls, label }: { cls: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className={`h-2 w-2 rounded-[2px] ${cls}`} />
      {label}
    </span>
  );
}

/** Batang mingguan sederhana (dipakai di panel kanan). */
export function WeekBars({ weeks }: { weeks: { label: string; value: number }[] }) {
  const max = Math.max(1, ...weeks.map((w) => w.value));
  return (
    <div>
      <div className="flex h-28 items-end gap-1.5">
        {weeks.map((w, i) => (
          <div key={i} className="flex h-full flex-1 flex-col items-center justify-end" title={`${w.label}: ${w.value} pcs`}>
            <div
              className={`w-full rounded-t-[3px] ${w.value ? "bg-[#EA7A2B]" : "bg-[#EEEDEB]"}`}
              style={{ height: `${Math.max(4, (w.value / max) * 100)}%` }}
            />
          </div>
        ))}
      </div>
      <div className="mt-1.5 flex justify-between text-[10px] text-[#A8A29E]">
        <span>{weeks[0]?.label}</span>
        <span>{weeks[weeks.length - 1]?.label}</span>
      </div>
    </div>
  );
}
