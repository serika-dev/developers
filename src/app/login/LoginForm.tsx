"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, KeyRound, Lock, Mail } from "lucide-react";
import { useAuth } from "@/components/Auth";
import { API_BASE, ApiError, SITE, request } from "@/lib/api";

const PROVIDERS = [["discord", "Discord"], ["github", "GitHub"], ["anilist", "AniList"], ["myanimelist", "MyAnimeList"]] as const;
const HANDOFF: Record<string, string> = {
  handoff_expired: "That sign-in link expired or was already used. Please try again.",
  handoff_cancelled: "Sign-in was cancelled.",
  handoff_unavailable: "Serika Accounts is unavailable right now. Please try again in a moment.",
  handoff_age: "This account is suspended until the age requirement is met.",
  handoff_banned: "This account has been banned.",
  handoff_invite_only: "Access is currently invite-only.",
};

/** Only paths on this site: "//evil.example" and full addresses are ignored. */
const safePath = (value: string | null) => (value && /^\/(?![/\\])/.test(value) && !value.startsWith("/login") ? value : "/dashboard");

const FIELD = "h-12 w-full rounded-lg border border-white/[0.08] bg-[#111114] pl-11 pr-4 text-base text-sd-fg placeholder:text-sd-dim transition-colors focus-visible:border-sd-violet focus-visible:outline-none md:text-[15px]";

export function LoginForm() {
  const params = useSearchParams();
  const router = useRouter();
  const { signIn, user, ready } = useAuth();
  const next = safePath(params.get("redirect"));
  const handoff = params.get("handoff");
  const failed = params.get("error");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [code, setCode] = useState("");
  const [needsCode, setNeedsCode] = useState(false);
  const [busy, setBusy] = useState(!!handoff);
  const [error, setError] = useState<string | null>(failed ? HANDOFF[failed] || (failed.startsWith("handoff") ? "Sign-in failed. Please try again." : null) : null);

  // Back from Discord, GitHub, …: swap the one-time code for a session, once.
  const redeemed = useRef(false);
  useEffect(() => {
    if (!handoff || redeemed.current) return;
    redeemed.current = true;
    request<{ token: string }>("POST", "/auth/accounts/redeem", { code: handoff })
      .then(({ token }) => signIn(token))
      .then(() => router.replace(next))
      .catch((err: Error) => { setError(err.message); setBusy(false); });
  }, [handoff, next, router, signIn]);

  useEffect(() => { if (ready && user && !handoff) router.replace(next); }, [ready, user, handoff, next, router]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const { token } = await request<{ token: string }>("POST", "/auth/login", { email: email.trim(), password, rememberMe: remember, ...(needsCode ? { twoFactorCode: code.trim() } : {}) });
      await signIn(token, remember);
      router.replace(next);
    } catch (err) {
      const problem = err as ApiError;
      setBusy(false);
      if (problem.code === "TWO_FACTOR_REQUIRED") {
        setNeedsCode(true);
      } else {
        if (problem.code === "TWO_FACTOR_INVALID") setCode("");
        setError(problem.code === "TWO_FACTOR_INVALID" ? "That code isn't right. Try the newest one." : problem.message);
      }
    }
  };

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-[#050506] px-6 py-10">
      <div className="w-full max-w-[380px]">
        <Link href="/" className="mb-9 block rounded-sd text-center">
          <span className="block font-display text-[42px] font-bold leading-none tracking-[-0.03em]">serika<span className="text-sd-violet">.dev</span></span>
          <span className="mt-2 block text-sm text-sd-muted">For developers</span>
        </Link>

        <h1 className="text-center text-[28px] font-bold">{needsCode ? "Two-step verification" : "Welcome back"}</h1>
        <p className="mb-6 mt-1.5 text-center text-[15px] text-sd-muted">{needsCode ? "Enter the code from your authenticator app, or a backup code." : "Sign in with your Serika account"}</p>

        {error && <p role="alert" className="mb-4 rounded-lg border border-sd-danger/40 bg-sd-danger/10 px-4 py-3 text-sm">{error}</p>}

        <form onSubmit={submit} className="flex flex-col gap-4">
          {needsCode ? (
            <label className="relative block">
              <span className="sr-only">Verification code</span>
              <KeyRound className="pointer-events-none absolute left-4 top-[15px] h-[18px] w-[18px] text-sd-dim" aria-hidden />
              <input autoFocus required inputMode="text" autoComplete="one-time-code" placeholder="Verification code" value={code} onChange={(e) => setCode(e.target.value)} className={FIELD} />
            </label>
          ) : (
            <>
              <label className="relative block">
                <span className="sr-only">Email address</span>
                <Mail className="pointer-events-none absolute left-4 top-[15px] h-[18px] w-[18px] text-sd-dim" aria-hidden />
                <input required type="email" autoComplete="email" placeholder="Email address" value={email} onChange={(e) => setEmail(e.target.value)} className={FIELD} />
              </label>
              <label className="relative block">
                <span className="sr-only">Password</span>
                <Lock className="pointer-events-none absolute left-4 top-[15px] h-[18px] w-[18px] text-sd-dim" aria-hidden />
                <input required type="password" autoComplete="current-password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} className={FIELD} />
              </label>
              <label className="flex cursor-pointer items-center gap-2.5 text-sm text-sd-fg-2"><input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />Stay signed in for a week</label>
            </>
          )}
          <button type="submit" disabled={busy} className="h-12 rounded-lg bg-sd-violet-strong text-[15px] font-semibold transition-colors hover:bg-[#6D28D9] disabled:opacity-60">{busy ? "Signing in…" : needsCode ? "Verify" : "Sign in"}</button>
        </form>

        {needsCode ? (
          <button type="button" onClick={() => { setNeedsCode(false); setCode(""); setError(null); }} className="mx-auto mt-5 flex items-center gap-1.5 rounded-sd text-sm text-sd-violet-soft hover:text-[#C4B5FD]"><ArrowLeft className="h-4 w-4" aria-hidden />Back</button>
        ) : (
          <>
            <div className="my-6 flex items-center gap-3 text-sm text-sd-dim"><span className="h-px flex-1 bg-white/10" />or<span className="h-px flex-1 bg-white/10" /></div>
            <div className="grid grid-cols-2 gap-3">
              {PROVIDERS.map(([id, label]) => (
                <a key={id} href={`${API_BASE}/api/auth/accounts/start?via=${id}&app=developers&next=${encodeURIComponent(next)}`} className="grid h-11 place-items-center rounded-lg border border-white/[0.08] bg-[#111114] text-sm font-semibold transition-colors hover:bg-sd-surface-2">{label}</a>
              ))}
            </div>
            <p className="mt-6 flex flex-col items-center gap-3 text-sm">
              <a href={`${SITE}/account`} className="rounded-sd text-sd-violet-soft hover:text-[#C4B5FD]">Forgot password?</a>
              <span className="text-sd-muted">New to Serika? <a href={`${SITE}/account`} className="rounded-sd text-sd-violet-soft hover:text-[#C4B5FD]">Create an account</a></span>
            </p>
          </>
        )}
      </div>
    </main>
  );
}
