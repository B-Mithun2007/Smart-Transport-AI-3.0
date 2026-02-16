import Link from "next/link";
import { Card, CardContent, CardHeader } from "../../../../components/ui/Card";

export default function TrackPage({ params }: { params: { bookingId: string } }) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-xl font-semibold">Track your bus</div>
          <div className="text-sm text-zinc-400">Booking: {params.bookingId}</div>
        </div>
        <Link className="text-sm text-zinc-300 hover:text-white underline underline-offset-4" href="/public/map">
          Back to map
        </Link>
      </div>

      <Card>
        <CardHeader>
          <div className="text-sm font-semibold">Live tracking</div>
          <div className="text-xs text-zinc-400">Next: show the user’s bus only + ETA + stops.</div>
        </CardHeader>
        <CardContent>
          <div className="h-[520px] w-full rounded-2xl border border-white/10 bg-black/30 grid place-items-center text-zinc-400">
            Tracking map placeholder
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
