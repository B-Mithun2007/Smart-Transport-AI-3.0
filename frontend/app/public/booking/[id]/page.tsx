import Link from "next/link";
import { Card, CardContent, CardHeader } from "../../../../components/ui/Card";

export default function BookingPage({ params }: { params: { id: string } }) {
  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-xl font-semibold">Booking</div>
          <div className="text-sm text-zinc-400">Booking ID: {params.id}</div>
        </div>
        <Link className="text-sm text-zinc-300 hover:text-white underline underline-offset-4" href="/public/map">
          Back to map
        </Link>
      </div>

      <Card>
        <CardHeader>
          <div className="text-sm font-semibold">QR Receipt</div>
          <div className="text-xs text-zinc-400">
            Next: generate QR + scan shows receipt + PDF download.
          </div>
        </CardHeader>

        <CardContent className="space-y-3">
          <div className="rounded-2xl border border-white/10 bg-black/30 p-6 text-center text-zinc-400">
            QR will appear here (backend next)
          </div>

          <div className="flex gap-2">
            <button className="w-1/2 rounded-xl bg-white/10 px-4 py-2 text-sm text-white hover:bg-white/15">
              Send SMS
            </button>
            <button className="w-1/2 rounded-xl bg-emerald-500/20 px-4 py-2 text-sm text-emerald-200 hover:bg-emerald-500/25">
              Send WhatsApp
            </button>
          </div>

          <Link
            href={`/receipt/demo-${params.id}`}
            className="block text-center rounded-xl bg-cyan-500/90 px-4 py-2 text-sm font-medium text-zinc-950 hover:bg-cyan-500"
          >
            Open receipt (demo)
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
