import Link from "next/link";
import { Card, CardContent, CardHeader } from "../../../../components/ui/Card";

export default function RatePage({ params }: { params: { bookingId: string } }) {
  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-xl font-semibold">Rate your ride</div>
          <div className="text-sm text-zinc-400">Booking: {params.bookingId}</div>
        </div>
        <Link className="text-sm text-zinc-300 hover:text-white underline underline-offset-4" href="/public/map">
          Back to map
        </Link>
      </div>

      <Card>
        <CardHeader>
          <div className="text-sm font-semibold">Rating</div>
          <div className="text-xs text-zinc-400">Next: save rating + show summary after ride.</div>
        </CardHeader>

        <CardContent className="space-y-3">
          <label className="text-xs text-zinc-400">Stars (1–5)</label>
          <select className="w-full rounded-xl border border-white/10 bg-zinc-950/40 px-3 py-2 text-sm text-white outline-none">
            <option value="5">5 — Excellent</option>
            <option value="4">4 — Good</option>
            <option value="3">3 — Okay</option>
            <option value="2">2 — Bad</option>
            <option value="1">1 — Very bad</option>
          </select>

          <label className="text-xs text-zinc-400">Comment</label>
          <textarea className="w-full min-h-[110px] rounded-xl border border-white/10 bg-zinc-950/40 px-3 py-2 text-sm text-white outline-none" placeholder="Write feedback..." />

          <button className="w-full rounded-xl bg-cyan-500/90 px-4 py-2 text-sm font-medium text-zinc-950 hover:bg-cyan-500">
            Submit rating (demo)
          </button>
        </CardContent>
      </Card>
    </div>
  );
}
