import Link from "next/link";
import { Card, CardContent } from "../../../components/ui/Card";
import { LoginForm } from "../../../components/auth/LoginForm";


export default function GovLoginPage() {
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <div className="space-y-4">
        <h1 className="text-3xl font-semibold leading-tight">
          Fleet Control.
          <span className="block text-emerald-300">Ratings + service queue.</span>
        </h1>

        <p className="text-sm text-zinc-400">
          Monitor all buses, hover to see driver, and auto-flag bottom 2% for service.
        </p>

        <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-zinc-300">
          Demo OTP: <span className="font-semibold text-white">123456</span>
          <div className="mt-2 text-xs text-zinc-400">
            (Real OTP providers will be wired later.)
          </div>
        </div>

        <div className="flex gap-3 text-sm">
          <Link className="text-zinc-300 hover:text-white underline underline-offset-4" href="/">
            ← Home
          </Link>
          <Link className="text-zinc-300 hover:text-white underline underline-offset-4" href="/public/login">
            Public portal →
          </Link>
        </div>
      </div>

      <Card className="md:justify-self-end md:w-[420px]">
        <CardContent className="pt-6">
          <LoginForm variant="GOV" onSuccessRedirectTo="/gov/dashboard" />
        </CardContent>
      </Card>
    </div>
  );
}
