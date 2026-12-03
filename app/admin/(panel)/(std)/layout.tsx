export default function StdLayout({ children }: { children: React.ReactNode }) {
  return <div className="mx-auto max-w-5xl px-4 py-5 lg:px-8 lg:py-7">{children}</div>;
}
