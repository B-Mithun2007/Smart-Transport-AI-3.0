"use client";

import { useState } from "react";

type Props = {
  variant: "PUBLIC" | "GOV";
  onSuccessRedirectTo: string;
};

export function LoginForm({ variant, onSuccessRedirectTo }: Props) {
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState<"login" | "otp">("login");
  const [error, setError] = useState<string | null>(null);

  const title = variant === "PUBLIC" ? "Public Login" : "Government Login";

  function requestOtp() {
    setError(null);

    if (phone.trim().length < 10) {
      setError("Enter a valid phone number.");
      return;
    }
    if (password.trim().length < 4) {
      setError("Password must be at least 4 characters.");
      return;
    }

    // mock: OTP sent
    setStep("otp");
  }

  function verifyOtp() {
    setError(null);
    if (otp.trim() !== "123456") {
      setError("Invalid OTP. Use 123456 for demo.");
      return;
    }
    window.location.href = onSuccessRedirectTo;
  }

  return (
    <div className="space-y-5">
      <div>
        <div className="text-2xl font-semibold tracking-tight">{title}</div>
        <div className="mt-1 text-sm text-zinc-400">
          Demo OTP is <span className="text-white font-semibold">123456</span>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-200">
          {error}
        </div>
      )}

      {step === "login" ? (
        <div className="space-y-3">
          <div className="space-y-1">
            <label className="text-xs text-zinc-400">Phone</label>
            <input
              className="w-full rounded-xl border border-white/10 bg-zinc-950/40 px-3 py-2 text-sm text-white outline-none focus:ring-2 focus:ring-cyan-400/20"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="9876543210"
              inputMode="tel"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs text-zinc-400">Password</label>
            <input
              className="w-full rounded-xl border border-white/10 bg-zinc-950/40 px-3 py-2 text-sm text-white outline-none focus:ring-2 focus:ring-cyan-400/20"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••"
              type="password"
            />
          </div>

          <button
            onClick={requestOtp}
            className="w-full rounded-xl bg-cyan-500/90 px-4 py-2 text-sm font-medium text-zinc-950 hover:bg-cyan-500"
          >
            Request OTP
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="space-y-1">
            <label className="text-xs text-zinc-400">Enter OTP</label>
            <input
              className="w-full rounded-xl border border-white/10 bg-zinc-950/40 px-3 py-2 text-sm text-white outline-none focus:ring-2 focus:ring-cyan-400/20"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              placeholder="123456"
              inputMode="numeric"
              maxLength={6}
            />
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => {
                setOtp("");
                setStep("login");
                setError(null);
              }}
              className="w-1/2 rounded-xl bg-white/10 px-4 py-2 text-sm text-white hover:bg-white/15"
            >
              Back
            </button>

            <button
              onClick={verifyOtp}
              className="w-1/2 rounded-xl bg-emerald-500/20 px-4 py-2 text-sm font-medium text-emerald-200 hover:bg-emerald-500/25"
            >
              Verify
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
