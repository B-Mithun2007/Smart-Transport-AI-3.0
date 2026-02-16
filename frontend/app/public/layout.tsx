import Link from "next/link";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      {/* Background */}
      <div className="fixed inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-cyan-600/25 via-zinc-950 to-zinc-950" />

      {/* Top bar */}
      <header className="sticky top-0 z-20 border-b border-white/10 bg-zinc-950/60 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <Link href="/public/login" className="font-semibold tracking-tight">
            TN Govt Bus • Public
          </Link>

          <nav className="flex items-center gap-3 text-sm text-zinc-300">
            <Link className="hover:text-white" href="/public/search">
              Search
            </Link>
            <Link className="hover:text-white" href="/public/map">
              Map
            </Link>
          </nav>
        </div>
      </header>

      {/* Content */}
      <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>

      {/* Footer */}
      <footer className="border-t border-white/10 py-6 text-center text-xs text-zinc-400">
        Tamil • English • Hindi (MVP) — Coimbatore
      </footer>
    </div>
  );
}
