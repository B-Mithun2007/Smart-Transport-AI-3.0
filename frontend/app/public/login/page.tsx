import Link from "next/link";
import { Card, CardContent } from "../../../components/ui/Card";
import { LoginForm } from "../../../components/auth/LoginForm";


export default function PublicLoginPage() {
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <div className="space-y-4">
        <h1 className="text-3xl font-semibold leading-tight">
          Government Buses.
          <span className="block text-cyan-300">Book + track in real time.</span>
        </h1>

        <p className="text-sm text-zinc-400">
          Tamil Nadu (MVP: Coimbatore). Multilingual support: Tamil • English • Hindi.
        </p>

        <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-zinc-300">
          Demo OTP: <span className="font-semibold text-white">123456</span>
          <div className="mt-2 text-xs text-zinc-400">
            (Backend OTP via SMS/WhatsApp will be wired later.)
          </div>
        </div>

        <div className="flex gap-3 text-sm">
          <Link className="text-zinc-300 hover:text-white underline underline-offset-4" href="/">
            ← Home
          </Link>
          <Link className="text-zinc-300 hover:text-white underline underline-offset-4" href="/gov/login">
            Government portal →
          </Link>
        </div>
      </div>

      <Card className="md:justify-self-end md:w-[420px]">
        <CardContent className="pt-6">
          <LoginForm variant="PUBLIC" onSuccessRedirectTo="/public/map" />
        </CardContent>
      </Card>
    </div>
  );
}
