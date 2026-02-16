import Link from "next/link";
import { Card, CardContent, CardHeader } from "../../../../components/ui/Card";

const STOPS = [
  "Gandhipuram Bus Stand",
  "RS Puram",
  "Saravanampatti",
  "Ukkadam Bus Stand",
  "Sundarapuram",
  "Singanallur Bus Stand",
  "Railway Station",
  "Town Hall",
  "Lakshmi Mills",
  "Hopes College",
  "KMCH",
  "Peelamedu",
  "Kalapatti",
  "Thudiyalur",
  "Periyanaickenpalayam",
  "Podanur",
  "Kurichi",
  "Vadavalli",
  "Bharathiyar University",
  "Omni Bus Stand",
];

export default function SearchPage({
  searchParams,
}: {
  searchParams: { lang?: string };
}) {
  const lang = searchParams?.lang ?? "ta";

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-xl font-semibold">Where are you going?</div>
          <div className="text-sm text-zinc-400">
            Coimbatore (MVP) • Language: <span className="text-white">{lang}</span>
          </div>
        </div>
        <Link className="text-sm text-zinc-300 hover:text-white underline underline-offset-4" href="/public/language">
          Change language
        </Link>
      </div>

      <Card>
        <CardHeader>
          <div className="text-sm font-semibold">From / To</div>
          <div className="text-xs text-zinc-400">Next step: connect to backend + dataset.</div>
        </CardHeader>

        <CardContent className="space-y-4 pt-2">
          <div className="grid gap-3 md:grid-cols-2">
            <div className="space-y-1">
              <label className="text-xs text-zinc-400">From</label>
              <select className="w-full rounded-xl border border-white/10 bg-zinc-950/40 px-3 py-2 text-sm text-white outline-none">
                {STOPS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs text-zinc-400">To</label>
              <select className="w-full rounded-xl border border-white/10 bg-zinc-950/40 px-3 py-2 text-sm text-white outline-none">
                {STOPS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <Link
            href="/public/map"
            className="inline-flex items-center justify-center rounded-xl bg-cyan-500/90 px-4 py-2 text-sm font-medium text-zinc-950 hover:bg-cyan-500"
          >
            Show buses on map
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
