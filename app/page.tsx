"use client";

import { nanoid } from "nanoid";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { AppSpinner } from "@/components/app-spinner";
import { InlineSpinner } from "@/components/inline-spinner";
import { useAuthSession } from "@/hooks/use-auth-session";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { btnGhost, btnPrimary, btnSubtle, input, label } from "@/lib/ui";

function newRoomId() {
  try {
    return nanoid(10);
  } catch {
    if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
      return crypto.randomUUID().replace(/-/g, "").slice(0, 10);
    }
    return Math.random().toString(36).slice(2, 12);
  }
}

export default function Home() {
  const router = useRouter();
  const { session, loading } = useAuthSession();
  const [joinCode, setJoinCode] = useState("");
  const [creating, setCreating] = useState(false);
  const [joining, setJoining] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const navBusy = creating || joining;

  useEffect(() => {
    if (!loading && !session) {
      router.replace(`/auth/login?next=${encodeURIComponent("/")}`);
    }
  }, [loading, session, router]);

  const signOut = useCallback(() => {
    setSigningOut(true);
    void getSupabaseBrowserClient().auth.signOut().finally(() => {
      setSigningOut(false);
    });
  }, []);

  function createRoom() {
    if (navBusy) return;
    setCreating(true);
    router.push(`/game/${newRoomId()}`);
  }

  function joinRoom(e: FormEvent) {
    e.preventDefault();
    const code = joinCode.trim();
    if (!code || navBusy) return;
    setJoining(true);
    router.push(`/game/${code}`);
  }

  if (loading || !session) {
    return <AppSpinner className="min-h-svh" />;
  }

  return (
    <div className="relative mx-auto min-h-svh max-w-[28rem] px-6 py-16 md:flex md:min-h-svh md:flex-col md:justify-center md:py-24">
      <header className="absolute right-6 top-6 md:right-8 md:top-8">
        <button
          type="button"
          onClick={signOut}
          disabled={signingOut}
          className={`${btnSubtle} inline-flex items-center gap-2 disabled:opacity-50`}
        >
          {signingOut ? <InlineSpinner size="sm" /> : null}
          Cerrar sesión
        </button>
      </header>
      <div>
        <h1 className="text-[2rem] font-semibold leading-[1.1] tracking-tight text-[var(--ink)] md:text-[2.25rem]">
          Bingo
        </h1>
        <p className="mt-3 max-w-[20rem] text-[0.9375rem] leading-relaxed text-[var(--ink-soft)]">
          Nueva sala o código para unirse.
        </p>
        <div className="mt-12 space-y-4">
          <button
            type="button"
            onClick={createRoom}
            disabled={navBusy}
            className={btnPrimary}
            aria-busy={creating}
          >
            {creating ? <InlineSpinner light /> : null}
            {creating ? "Abriendo…" : "Crear partida"}
          </button>
          <div className="relative py-2">
            <div className="absolute inset-0 flex items-center" aria-hidden>
              <span className="w-full border-t border-[var(--line)]" />
            </div>
            <div className="relative flex justify-center">
              <span className="bg-[var(--surface-0)] px-3 text-[0.6875rem] font-medium uppercase tracking-[0.14em] text-[var(--ink-soft)]">
                o
              </span>
            </div>
          </div>
          <form onSubmit={joinRoom} className="space-y-4">
            <div className="space-y-2">
              <label className={label} htmlFor="join-code">
                Código
              </label>
              <input
                id="join-code"
                className={`${input} font-mono text-[0.875rem] tracking-wide`}
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value)}
                autoComplete="off"
                spellCheck={false}
                placeholder=""
                disabled={navBusy}
              />
            </div>
            <button
              type="submit"
              disabled={navBusy}
              className={btnGhost}
              aria-busy={joining}
            >
              {joining ? <InlineSpinner /> : null}
              {joining ? "Entrando…" : "Unirse"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
