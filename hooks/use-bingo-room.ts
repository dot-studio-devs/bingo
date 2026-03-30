"use client";

import type { SupabaseClient } from "@supabase/supabase-js";
import { useCallback, useEffect, useState } from "react";
import * as actions from "@/lib/bingo/actions";
import { mapRowsToSnapshot } from "@/lib/bingo/map-rows-to-snapshot";
import type {
  BingoGameRow,
  BingoPlayerRow,
  GameSnapshot,
} from "@/lib/bingo/types";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

export function useBingoRoom(roomId: string) {
  const [supabase, setSupabase] = useState<SupabaseClient | null>(null);
  const [snapshot, setSnapshot] = useState<GameSnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [myPlayerId, setMyPlayerId] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!supabase) return;
    const { data: game, error: gErr } = await supabase
      .from("bingo_games")
      .select("*")
      .eq("id", roomId)
      .maybeSingle();
    if (gErr) {
      throw new Error(gErr.message);
    }
    const { data: rows, error: pErr } = await supabase
      .from("bingo_players")
      .select("*")
      .eq("game_id", roomId)
      .order("slot", { ascending: true });
    if (pErr) {
      throw new Error(pErr.message);
    }
    const {
      data: { user },
    } = await supabase.auth.getUser();
    const list = (rows ?? []) as BingoPlayerRow[];
    const mine = list.find((p) => p.user_id === user?.id);
    setMyPlayerId(mine?.id ?? null);
    if (!game) {
      setSnapshot(null);
      return;
    }
    setSnapshot(mapRowsToSnapshot(game as BingoGameRow, list));
  }, [roomId, supabase]);

  useEffect(() => {
    setSupabase(getSupabaseBrowserClient());
  }, []);

  useEffect(() => {
    if (!supabase) return;
    const client = supabase;
    let cancelled = false;
    let channel: ReturnType<typeof client.channel> | null = null;

    async function boot() {
      setLoading(true);
      setError(null);
      try {
        const {
          data: { session },
        } = await client.auth.getSession();
        if (!session) {
          setError("Sin sesión.");
          return;
        }
        await actions.rpcCreateGame(client, roomId);
        await refresh();
        if (cancelled) {
          return;
        }
        channel = client
          .channel(`bingo:${roomId}`)
          .on(
            "postgres_changes",
            {
              event: "*",
              schema: "public",
              table: "bingo_games",
              filter: `id=eq.${roomId}`,
            },
            () => {
              void refresh();
            }
          )
          .on(
            "postgres_changes",
            {
              event: "*",
              schema: "public",
              table: "bingo_players",
              filter: `game_id=eq.${roomId}`,
            },
            () => {
              void refresh();
            }
          )
          .subscribe();
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : "Error");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void boot();

    return () => {
      cancelled = true;
      if (channel) {
        void client.removeChannel(channel);
      }
    };
  }, [roomId, refresh, supabase]);

  const join = useCallback(
    async (name: string) => {
      if (!supabase) return;
      setError(null);
      try {
        await actions.rpcJoinGame(supabase, roomId, name);
        await refresh();
      } catch (e) {
        setError(e instanceof Error ? e.message : "Error");
      }
    },
    [roomId, supabase, refresh]
  );

  const submitList = useCallback(
    async (items: string[]) => {
      if (!supabase) return;
      setError(null);
      try {
        await actions.rpcSubmitList(supabase, roomId, items);
        await refresh();
      } catch (e) {
        setError(e instanceof Error ? e.message : "Error");
      }
    },
    [roomId, supabase, refresh]
  );

  const toggle = useCallback(
    async (index: number) => {
      if (!supabase) return;
      setError(null);
      try {
        await actions.rpcToggleCell(supabase, roomId, index);
        await refresh();
      } catch (e) {
        setError(e instanceof Error ? e.message : "Error");
      }
    },
    [roomId, supabase, refresh]
  );

  const endGame = useCallback(async () => {
    if (!supabase) return;
    setError(null);
    try {
      await actions.rpcEndGameManual(supabase, roomId);
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error");
    }
  }, [roomId, supabase, refresh]);

  const startEarly = useCallback(async () => {
    if (!supabase) return;
    setError(null);
    try {
      await actions.rpcStartEarly(supabase, roomId);
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error");
    }
  }, [roomId, supabase, refresh]);

  const rpsPick = useCallback(
    async (choice: "rock" | "paper" | "scissors") => {
      if (!supabase) return;
      setError(null);
      try {
        await actions.rpcRpsPick(supabase, roomId, choice);
        await refresh();
      } catch (e) {
        setError(e instanceof Error ? e.message : "Error");
      }
    },
    [roomId, supabase, refresh],
  );

  return {
    snapshot,
    loading,
    error,
    myPlayerId,
    join,
    submitList,
    toggle,
    endGame,
    startEarly,
    rpsPick,
  };
}
