import Link from "next/link";

export default function Page() {
  return (
    <main className="min-h-screen grid place-items-center px-6">
      <div className="max-w-xl w-full rounded-2xl border border-white/10 bg-white/5 p-6">
        <h1 className="text-2xl font-semibold text-cyan-300">TN Govt Bus Portal</h1>
        <p className="mt-2 text-sm text-zinc-400">Choose a portal:</p>

        <div className="mt-5 flex gap-3">
          <Link
            className="rounded-xl bg-cyan-500/90 px-4 py-2 text-sm font-medium text-zinc-950 hover:bg-cyan-500"
            href="/public/login"
          >
            Public
          </Link>

          <Link
            className="rounded-xl bg-emerald-500/20 px-4 py-2 text-sm font-medium text-emerald-200 hover:bg-emerald-500/25"
            href="/gov/login"
          >
            Government
          </Link>
        </div>
      </div>
    </main>
  );
}
