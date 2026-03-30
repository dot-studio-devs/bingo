"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AppSpinner } from "@/components/app-spinner";
import { InlineSpinner } from "@/components/inline-spinner";
import { useAuthSession } from "@/hooks/use-auth-session";
import { useBingoRoom } from "@/hooks/use-bingo-room";
import {
  BINGO_SIZE,
  type GameSnapshot,
  type PlayerPublic,
  type RpsChoice,
  validateItems,
} from "@/lib/bingo/types";
import { btnPrimary, card, input, label, monoMuted } from "@/lib/ui";
import { hasSupabaseEnv } from "@/lib/supabase/env";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

function namesForIds(s: GameSnapshot, ids: string[]): string[] {
  return ids
    .map((id) => s.players.find((p) => p?.id === id)?.name)
    .filter((n): n is string => Boolean(n));
}

const RPS_LABEL: Record<RpsChoice, string> = {
  rock: "Piedra",
  paper: "Papel",
  scissors: "Tijera",
};

const errBox =
  "rounded-xl border border-[var(--danger)]/25 bg-[var(--danger)]/8 px-4 py-3 text-[0.875rem] text-[var(--danger)]";

const sessionBarBtn =
  "rounded-full border border-[var(--line)] bg-[var(--surface-1)] px-4 py-2 text-[0.8125rem] font-medium text-[var(--ink-soft)] transition hover:border-[var(--line-strong)] hover:text-[var(--ink)]";

const sessionBarLink =
  `${sessionBarBtn} inline-flex items-center justify-center no-underline`;

const panelBase =
  "rounded-2xl border bg-[var(--surface-1)] p-5 shadow-[var(--shadow-card)]";

function splitPlayersByMe(
  players: GameSnapshot["players"],
  myId: string | null,
): { mine: PlayerPublic | undefined; others: PlayerPublic[] } {
  let mine: PlayerPublic | undefined;
  const others: PlayerPublic[] = [];
  for (const slot of players) {
    if (!slot) continue;
    if (myId !== null && slot.id === myId) mine = slot;
    else others.push(slot);
  }
  return { mine, others };
}

function BingoPanel({
  p,
  isMine,
  compact,
  toggleBusy,
  onToggleCell,
}: {
  p: PlayerPublic;
  isMine: boolean;
  compact: boolean;
  toggleBusy: number | null;
  onToggleCell: (index: number) => void;
}) {
  const done = p.completed.filter(Boolean).length;
  const panelClass = isMine
    ? `${panelBase} border-[var(--accent)]/45 bg-[var(--accent-soft)] ${compact ? "p-3 md:p-4" : "p-6 md:p-8"}`
    : `${panelBase} border-[var(--line)] p-3 md:p-4`;

  const headMb = compact ? "mb-2" : "mb-5 md:mb-6";
  const titleCls = compact
    ? "text-[0.8125rem] font-semibold text-[var(--ink)]"
    : "text-[1.2rem] font-semibold text-[var(--ink)] md:text-[1.4rem]";
  const tuCls = compact ? "ml-1.5 text-[0.65rem]" : "ml-2 text-[0.8rem]";
  const countCls = compact
    ? "text-[0.65rem] font-semibold tabular-nums text-[var(--ink-soft)]"
    : "text-[0.9rem] font-semibold tabular-nums text-[var(--ink-soft)] md:text-[1rem]";

  const gridGap = compact ? "gap-1.5 sm:gap-2" : "gap-2.5 md:gap-3.5";
  const cellMin = compact
    ? "min-h-[2.6rem] sm:min-h-11 px-1.5 py-1 sm:px-2"
    : "min-h-[4.85rem] sm:min-h-24 px-2.5 py-2.5 md:min-h-[6rem] md:px-3.5 md:py-3.5";
  const textSize = compact
    ? "text-[0.6rem] sm:text-[0.65rem] leading-[1.2]"
    : "text-[0.78rem] leading-snug sm:text-[0.85rem] md:text-[0.95rem]";

  const mineMarked = `flex ${cellMin} items-start justify-start rounded-lg md:rounded-xl bg-[var(--accent)] text-left font-medium text-white shadow-sm transition hover:opacity-95 disabled:pointer-events-none disabled:opacity-55 ${textSize}`;
  const minePlain = `flex ${cellMin} items-start justify-start rounded-lg md:rounded-xl border border-[var(--line-strong)]/60 bg-[var(--surface-2)] text-left text-[var(--ink)] transition hover:border-[var(--accent)]/35 disabled:pointer-events-none disabled:opacity-55 ${textSize}`;
  const otherMarked = `${cellMin} flex items-start rounded-lg border border-transparent bg-[var(--surface-0)] font-medium leading-snug text-[var(--ink-soft)] line-through decoration-[var(--ink-soft)]/50 ${textSize}`;
  const otherPlain = `${cellMin} flex items-start rounded-lg border border-[var(--line)] bg-[var(--surface-2)] leading-snug text-[var(--ink-soft)] ${textSize}`;

  return (
    <section className={panelClass}>
      <div className={`flex items-baseline justify-between gap-2 ${headMb}`}>
        <h3 className={titleCls}>
          {p.name}
          {isMine ? (
            <span className={`font-medium text-[var(--accent)] ${tuCls}`}>tú</span>
          ) : null}
        </h3>
        <span className={countCls}>
          {done}/{BINGO_SIZE}
        </span>
      </div>
      <div className={`grid grid-cols-2 sm:grid-cols-5 ${gridGap}`}>
        {p.items.map((text, i) => {
          const marked = p.completed[i];
          if (isMine) {
            const busyCell = toggleBusy === i;
            return (
              <button
                key={i}
                type="button"
                onClick={() => void onToggleCell(i)}
                disabled={toggleBusy !== null}
                aria-pressed={marked}
                aria-busy={busyCell}
                className={marked ? mineMarked : minePlain}
              >
                {busyCell ? (
                  <span className="flex min-h-[1.25rem] w-full items-center justify-center self-center">
                    <InlineSpinner size={compact ? "sm" : "md"} light={marked} />
                  </span>
                ) : (
                  <span className="w-full">{text}</span>
                )}
              </button>
            );
          }
          return (
            <div
              key={i}
              className={marked ? otherMarked : otherPlain}
            >
              <span className={compact ? "line-clamp-3 w-full" : "w-full"}>{text}</span>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export function GameClient({ roomId }: { roomId: string }) {
  if (!hasSupabaseEnv()) {
    return (
      <div className="mx-auto max-w-md px-5 py-20 text-center">
        <p className="text-[0.9375rem] text-[var(--ink-soft)]">Config incompleta.</p>
        <Link
          href="/"
          className="mt-8 inline-flex items-center justify-center rounded-xl bg-[var(--btn)] px-6 py-3 text-[0.875rem] font-medium text-[var(--btn-fg)]"
        >
          Inicio
        </Link>
      </div>
    );
  }
  return <GameSessionGate roomId={roomId} />;
}

function GameSessionGate({ roomId }: { roomId: string }) {
  const router = useRouter();
  const { session, loading } = useAuthSession();

  useEffect(() => {
    if (!loading && !session) {
      router.replace(
        `/auth/login?next=${encodeURIComponent(`/game/${roomId}`)}`,
      );
    }
  }, [loading, session, router, roomId]);

  if (loading || !session) {
    return <AppSpinner className="min-h-[45vh]" />;
  }

  return <GameRoomContent roomId={roomId} />;
}

function GameRoomContent({ roomId }: { roomId: string }) {
  const [signingOut, setSigningOut] = useState(false);
  const signOut = useCallback(() => {
    setSigningOut(true);
    void getSupabaseBrowserClient().auth.signOut().finally(() => {
      setSigningOut(false);
    });
  }, []);
  const {
    snapshot,
    loading,
    error: rpcError,
    myPlayerId,
    join,
    submitList,
    toggle,
    endGame,
    startEarly,
    rpsPick,
  } = useBingoRoom(roomId);
  const { session } = useAuthSession();
  const [nameDraft, setNameDraft] = useState("");
  const [itemsDraft, setItemsDraft] = useState<string[]>(() =>
    Array.from({ length: BINGO_SIZE }, () => ""),
  );
  const [localError, setLocalError] = useState<string | null>(null);
  const [joinBusy, setJoinBusy] = useState(false);
  const [submitBusy, setSubmitBusy] = useState(false);
  const [startEarlyBusy, setStartEarlyBusy] = useState(false);
  const [endBusy, setEndBusy] = useState(false);
  const [toggleBusy, setToggleBusy] = useState<number | null>(null);
  const [rpsSending, setRpsSending] = useState<RpsChoice | null>(null);
  const toggleFlightRef = useRef(false);

  const error = localError ?? rpcError;

  const me = useMemo(
    () => snapshot?.players.find((p) => p?.id === myPlayerId) ?? null,
    [snapshot, myPlayerId],
  );

  const joinedCount = snapshot?.players.filter(Boolean).length ?? 0;

  const sendJoin = useCallback(async () => {
    const n = nameDraft.trim();
    if (!n) {
      setLocalError("Nombre.");
      return;
    }
    setLocalError(null);
    setJoinBusy(true);
    try {
      await join(n);
    } finally {
      setJoinBusy(false);
    }
  }, [nameDraft, join]);

  const updateItem = useCallback((i: number, v: string) => {
    setItemsDraft((prev) => {
      const next = [...prev];
      next[i] = v;
      return next;
    });
  }, []);

  const sendList = useCallback(async () => {
    if (!validateItems(itemsDraft)) {
      setLocalError("10 textos obligatorios.");
      return;
    }
    setLocalError(null);
    setSubmitBusy(true);
    try {
      await submitList(itemsDraft);
    } finally {
      setSubmitBusy(false);
    }
  }, [itemsDraft, submitList]);

  const onToggleCell = useCallback(
    async (index: number) => {
      if (toggleFlightRef.current) return;
      toggleFlightRef.current = true;
      setToggleBusy(index);
      try {
        await toggle(index);
      } finally {
        toggleFlightRef.current = false;
        setToggleBusy(null);
      }
    },
    [toggle],
  );

  const sessionBar = (
    <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 pt-5 md:px-8">
      <Link href="/" className={sessionBarLink}>
        ← Inicio
      </Link>
      <button
        type="button"
        onClick={signOut}
        disabled={signingOut}
        className={`${sessionBarBtn} inline-flex items-center gap-2 disabled:opacity-50`}
      >
        {signingOut ? <InlineSpinner size="sm" /> : null}
        Cerrar sesión
      </button>
    </div>
  );

  if (loading && !snapshot) {
    return (
      <>
        {sessionBar}
        <div className="flex min-h-[45vh] flex-col items-center justify-center gap-4 px-5">
          <div
            className="h-9 w-9 animate-spin rounded-full border-2 border-[var(--line)] border-t-[var(--ink)]"
            aria-hidden
          />
          <p className={monoMuted}>{roomId}</p>
        </div>
      </>
    );
  }

  if (!snapshot && !loading) {
    return (
      <>
        {sessionBar}
        <div className="mx-auto max-w-md px-5 py-20 text-center">
          <p className="text-[var(--ink-soft)]">Error.</p>
          {rpcError ? <p className={`mt-3 ${errBox}`}>{rpcError}</p> : null}
          <Link
            href="/"
            className="mt-10 inline-flex rounded-xl bg-[var(--btn)] px-8 py-3 text-[0.875rem] font-medium text-[var(--btn-fg)]"
          >
            Inicio
          </Link>
        </div>
      </>
    );
  }

  if (!snapshot) {
    return null;
  }

  if (snapshot.phase === "tiebreak") {
    const contestantNames = namesForIds(snapshot, snapshot.rpsContestantIds);
    const amContestant = Boolean(
      myPlayerId && snapshot.rpsContestantIds.includes(myPlayerId),
    );
    const myRps = myPlayerId ? snapshot.rpsPicks[myPlayerId] : undefined;
    const pendingIds = snapshot.rpsContestantIds.filter(
      (id) => !snapshot.rpsPicks[id],
    );
    const pendingNames = namesForIds(snapshot, pendingIds);
    const allPicked =
      snapshot.rpsContestantIds.length > 0 &&
      snapshot.rpsContestantIds.every((id) =>
        Boolean(snapshot.rpsPicks[id]),
      );
    const rpsStatusLabel = (cid: string) => {
      const picked = snapshot.rpsPicks[cid];
      const isMe = myPlayerId !== null && cid === myPlayerId;
      if (!picked) return "…";
      if (isMe) return RPS_LABEL[picked];
      if (!allPicked) return "Listo";
      return RPS_LABEL[picked];
    };
    const submitRps = async (c: RpsChoice) => {
      setRpsSending(c);
      try {
        await rpsPick(c);
      } finally {
        setRpsSending(null);
      }
    };
    const rpsBtn =
      "flex items-center justify-center rounded-xl border border-[var(--line)] bg-[var(--surface-2)] px-4 py-4 text-[0.9375rem] font-semibold text-[var(--ink)] transition hover:border-[var(--line-strong)] disabled:pointer-events-none disabled:opacity-45";
    return (
      <>
        {sessionBar}
        <div className="mx-auto w-full max-w-lg px-5 py-12 md:py-16">
          <div className={card}>
            <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.16em] text-[var(--ink-soft)]">
              Empate — desempate
            </p>
            <h2 className="mt-3 text-[1.35rem] font-semibold tracking-tight text-[var(--ink)] md:text-[1.5rem]">
              Piedra, papel o tijera
            </h2>
            <p className="mt-2 text-[0.875rem] text-[var(--ink-soft)]">
              Hasta que quede un ganador: {contestantNames.join(" · ")}
            </p>
            <p className="mt-1 text-[0.75rem] text-[var(--ink-soft)]">
              Las jugadas de los demás se muestran cuando todos eligieron en esta
              ronda.
            </p>
            {error ? <p className={`mt-6 ${errBox}`}>{error}</p> : null}
            {amContestant ? (
              myRps ? (
                <p className="mt-6 text-[0.875rem] text-[var(--ink-soft)]">
                  Tu elección:{" "}
                  <span className="font-semibold text-[var(--ink)]">
                    {RPS_LABEL[myRps]}
                  </span>
                  {pendingNames.length > 0 ? (
                    <span className="block pt-2">
                      Falta: {pendingNames.join(", ")}
                    </span>
                  ) : (
                    <span className="block pt-2">Resolviendo…</span>
                  )}
                </p>
              ) : (
                <div className="mt-6 grid grid-cols-3 gap-2 sm:gap-3">
                  {(
                    [
                      ["rock", "Piedra"],
                      ["paper", "Papel"],
                      ["scissors", "Tijera"],
                    ] as const
                  ).map(([val, label]) => (
                    <button
                      key={val}
                      type="button"
                      disabled={rpsSending !== null}
                      className={rpsBtn}
                      onClick={() => void submitRps(val)}
                    >
                      {rpsSending === val ? (
                        <InlineSpinner size="sm" />
                      ) : (
                        label
                      )}
                    </button>
                  ))}
                </div>
              )
            ) : (
              <p className="mt-6 text-[0.875rem] text-[var(--ink-soft)]">
                {pendingNames.length > 0
                  ? `Esperando a: ${pendingNames.join(", ")}`
                  : "Nueva ronda…"}
              </p>
            )}
            {snapshot.rpsContestantIds.length > 0 ? (
              <ul className="mt-6 space-y-2 border-t border-[var(--line)] pt-6 text-left text-[0.8125rem]">
                {snapshot.rpsContestantIds.map((cid) => {
                  const name = snapshot.players.find((x) => x?.id === cid)?.name;
                  return (
                    <li
                      key={cid}
                      className="flex justify-between gap-2 text-[var(--ink)]"
                    >
                      <span>{name ?? "—"}</span>
                      <span className="text-[var(--ink-soft)]">
                        {rpsStatusLabel(cid)}
                      </span>
                    </li>
                  );
                })}
              </ul>
            ) : null}
          </div>
        </div>
      </>
    );
  }

  if (snapshot.phase === "finished") {
    const winners = namesForIds(snapshot, snapshot.winnerIds);
    const isBingo = snapshot.finishReason === "bingo";
    return (
      <>
        {sessionBar}
        <div className="mx-auto flex max-w-lg flex-col items-stretch gap-8 px-5 py-16 md:py-24">
          <div className={card + " text-center"}>
            <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.16em] text-[var(--ink-soft)]">
              {isBingo ? "Bingo" : "Fin"}
            </p>
            <h2 className="mt-4 text-[1.625rem] font-semibold tracking-tight text-[var(--ink)]">
              {winners.length === 0
                ? "Sin ganador"
                : winners.length === 1
                  ? winners[0]
                  : winners.join(" · ")}
            </h2>
          </div>
          <Link href="/" className={btnPrimary}>
            Inicio
          </Link>
        </div>
      </>
    );
  }

  if (!me) {
    return (
      <>
        {sessionBar}
        <div className="mx-auto w-full max-w-md px-5 py-12 md:py-16">
          <p className={monoMuted}>{roomId}</p>
          <div className="mt-8 space-y-2">
            <label className={label} htmlFor="player-name">
              Nombre
            </label>
            <input
              id="player-name"
              className={input}
              value={nameDraft}
              onChange={(e) => setNameDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  if (!joinBusy) void sendJoin();
                }
              }}
              placeholder=""
              autoComplete="off"
              disabled={joinBusy}
            />
          </div>
          {error ? <p className={`mt-4 ${errBox}`}>{error}</p> : null}
          <button
            type="button"
            onClick={() => void sendJoin()}
            disabled={joinBusy}
            className={`mt-8 ${btnPrimary}`}
            aria-busy={joinBusy}
          >
            {joinBusy ? <InlineSpinner light /> : null}
            {joinBusy ? "Entrando…" : "Entrar"}
          </button>
        </div>
      </>
    );
  }

  if (snapshot.phase === "joining") {
    const uid = session?.user?.id;
    const isHost = Boolean(
      uid && snapshot.hostUserId && snapshot.hostUserId === uid,
    );
    const canStartEarly = isHost && joinedCount >= 2 && joinedCount < 4;
    return (
      <>
        {sessionBar}
        <div className="mx-auto max-w-md px-5 py-20 text-center md:py-28">
          <p className="text-[1.0625rem] font-medium text-[var(--ink)]">
            {joinedCount} / 4
          </p>
          <p className="mt-2 text-[0.875rem] text-[var(--ink-soft)]">
            Jugadores en sala
          </p>
          <p className={`mt-6 ${monoMuted}`}>{roomId}</p>
          {error ? <p className={`mx-auto mt-8 max-w-sm text-left ${errBox}`}>{error}</p> : null}
          {canStartEarly ? (
            <button
              type="button"
              onClick={() => {
                setStartEarlyBusy(true);
                void startEarly().finally(() => setStartEarlyBusy(false));
              }}
              disabled={startEarlyBusy}
              className={`mt-8 ${btnPrimary}`}
              aria-busy={startEarlyBusy}
            >
              {startEarlyBusy ? <InlineSpinner light /> : null}
              {startEarlyBusy ? "Iniciando…" : "Empezar ahora"}
            </button>
          ) : null}
          {isHost && joinedCount < 2 ? (
            <p className="mt-6 text-[0.8125rem] text-[var(--ink-soft)]">
              Hace falta al menos otro jugador para empezar sin esperar a 4.
            </p>
          ) : null}
        </div>
      </>
    );
  }

  if (snapshot.phase === "setup") {
    if (!me.hasSubmitted) {
      return (
        <>
          {sessionBar}
          <div className="mx-auto w-full max-w-2xl px-5 py-10 md:py-14">
            <h2 className="text-[1.125rem] font-semibold text-[var(--ink)]">
              10 textos
            </h2>
            <p className="mt-1 text-[0.875rem] text-[var(--ink-soft)]">
              Una frase por casilla.
            </p>
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {itemsDraft.map((val, i) => (
                <div key={i} className="space-y-2">
                  <label className={label} htmlFor={`item-${i}`}>
                    {i + 1}
                  </label>
                  <input
                    id={`item-${i}`}
                    className={input}
                    value={val}
                    onChange={(e) => updateItem(i, e.target.value)}
                    placeholder=""
                    disabled={submitBusy}
                  />
                </div>
              ))}
            </div>
            {error ? <p className={`mt-6 ${errBox}`}>{error}</p> : null}
            <button
              type="button"
              onClick={() => void sendList()}
              disabled={submitBusy}
              className={`mt-10 sm:inline-flex sm:w-auto ${btnPrimary}`}
              aria-busy={submitBusy}
            >
              {submitBusy ? <InlineSpinner light /> : null}
              {submitBusy ? "Enviando…" : "Enviar lista"}
            </button>
          </div>
        </>
      );
    }
    const submitted = snapshot.players.filter((p) => p?.hasSubmitted).length;
    return (
      <>
        {sessionBar}
        <div className="mx-auto max-w-md px-5 py-20 text-center">
          <p className="text-[1.0625rem] font-medium text-[var(--ink)]">
            {submitted} / 4
          </p>
          <p className="mt-2 text-[0.875rem] text-[var(--ink-soft)]">
            Listas recibidas
          </p>
        </div>
      </>
    );
  }

  const { mine: minePlayer, others: otherPlayers } = splitPlayersByMe(
    snapshot.players,
    myPlayerId,
  );

  return (
    <>
      {sessionBar}
      <div className="mx-auto w-full max-w-6xl px-5 py-8 md:px-8 md:py-12">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className={monoMuted}>{roomId}</p>
          <button
            type="button"
            onClick={() => {
              setEndBusy(true);
              void endGame().finally(() => setEndBusy(false));
            }}
            disabled={endBusy}
            className="inline-flex items-center gap-2 self-start rounded-xl border border-[var(--line)] bg-[var(--surface-1)] px-5 py-2.5 text-[0.8125rem] font-medium text-[var(--ink)] transition hover:border-[var(--line-strong)] disabled:opacity-50 sm:self-auto"
            aria-busy={endBusy}
          >
            {endBusy ? <InlineSpinner size="sm" /> : null}
            {endBusy ? "Terminando…" : "Terminar"}
          </button>
        </div>
        {error ? <p className={`mt-6 ${errBox}`}>{error}</p> : null}
        <div className="mt-10 space-y-8 md:space-y-10">
          {minePlayer ? (
            <div className="mx-auto w-full max-w-5xl">
              <BingoPanel
                p={minePlayer}
                isMine
                compact={false}
                toggleBusy={toggleBusy}
                onToggleCell={onToggleCell}
              />
            </div>
          ) : null}
          {otherPlayers.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-5">
              {otherPlayers.map((op) => (
                <BingoPanel
                  key={op.id}
                  p={op}
                  isMine={false}
                  compact
                  toggleBusy={toggleBusy}
                  onToggleCell={onToggleCell}
                />
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </>
  );
}
