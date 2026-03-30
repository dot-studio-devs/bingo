"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { InlineSpinner } from "@/components/inline-spinner";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { safeAuthRedirect } from "@/lib/auth-path";
import { btnPrimary, input, label } from "@/lib/ui";

type Props = { nextPath?: string | null };

export function AuthLoginForm({ nextPath }: Props) {
  const router = useRouter();
  const safeNext = safeAuthRedirect(nextPath ?? null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    const { error: signErr } = await getSupabaseBrowserClient().auth.signInWithPassword(
      { email: email.trim(), password },
    );
    setBusy(false);
    if (signErr) {
      setError(signErr.message);
      return;
    }
    router.replace(safeNext);
    router.refresh();
  }

  return (
    <form className="mt-10 space-y-5" onSubmit={onSubmit}>
      <div className="space-y-2">
        <label className={label} htmlFor="email">
          Email
        </label>
        <input
          id="email"
          type="email"
          autoComplete="email"
          className={input}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          disabled={busy}
        />
      </div>
      <div className="space-y-2">
        <label className={label} htmlFor="password">
          Contraseña
        </label>
        <input
          id="password"
          type="password"
          autoComplete="current-password"
          className={input}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          disabled={busy}
        />
      </div>
      {error ? (
        <p className="rounded-xl border border-[var(--danger)]/25 bg-[var(--danger)]/8 px-4 py-3 text-[0.875rem] text-[var(--danger)]">
          {error}
        </p>
      ) : null}
      <button type="submit" className={btnPrimary} disabled={busy} aria-busy={busy}>
        {busy ? <InlineSpinner light /> : null}
        {busy ? "Entrando…" : "Entrar"}
      </button>
      <p className="pt-2 text-center text-[0.875rem] text-[var(--ink-soft)]">
        <Link href="/auth/register" className="font-medium text-[var(--ink)] underline-offset-4 hover:underline">
          Crear cuenta
        </Link>
      </p>
    </form>
  );
}
