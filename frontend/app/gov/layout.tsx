import Link from "next/link";

export default function GovLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen">
      {/* Background */}
      <div className="fixed inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-emerald-600/15 via-zinc-950 to-zinc-950" />

      {/* Header */}
      <header className="sticky top-0 z-20 border-b border-white/10 bg-zinc-950/70 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <Link href="/gov/login" className="font-semibold tracking-tight">
            TN Govt Bus • Government
          </Link>

          <nav className="flex items-center gap-3 text-sm text-zinc-300">
            <Link className="hover:text-white" href="/gov/dashboard">
              Dashboard
            </Link>
            <Link className="hover:text-white" href="/gov/service">
              Service
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8">
        {children}
      </main>
    </div>
  );
}
