import type { SupabaseClient } from "@supabase/supabase-js";

function errMessage(e: unknown): string {
  if (e && typeof e === "object" && "message" in e && typeof (e as { message: string }).message === "string") {
    return (e as { message: string }).message;
  }
  return "Error desconocido";
}

export async function rpcCreateGame(
  supabase: SupabaseClient,
  gameId: string
): Promise<void> {
  const { error } = await supabase.rpc("bingo_create_game", {
    p_game_id: gameId,
  });
  if (error) throw new Error(errMessage(error));
}

export async function rpcJoinGame(
  supabase: SupabaseClient,
  gameId: string,
  displayName: string
): Promise<void> {
  const { error } = await supabase.rpc("bingo_join_game", {
    p_game_id: gameId,
    p_display_name: displayName,
  });
  if (error) throw new Error(errMessage(error));
}

export async function rpcSubmitList(
  supabase: SupabaseClient,
  gameId: string,
  items: string[]
): Promise<void> {
  const { error } = await supabase.rpc("bingo_submit_list", {
    p_game_id: gameId,
    p_items: items,
  });
  if (error) throw new Error(errMessage(error));
}

export async function rpcToggleCell(
  supabase: SupabaseClient,
  gameId: string,
  index: number
): Promise<void> {
  const { error } = await supabase.rpc("bingo_toggle_cell", {
    p_game_id: gameId,
    p_index: index,
  });
  if (error) throw new Error(errMessage(error));
}

export async function rpcEndGameManual(
  supabase: SupabaseClient,
  gameId: string
): Promise<void> {
  const { error } = await supabase.rpc("bingo_end_game_manual", {
    p_game_id: gameId,
  });
  if (error) throw new Error(errMessage(error));
}

export async function rpcStartEarly(
  supabase: SupabaseClient,
  gameId: string
): Promise<void> {
  const { error } = await supabase.rpc("bingo_start_early", {
    p_game_id: gameId,
  });
  if (error) throw new Error(errMessage(error));
}

export async function rpcRpsPick(
  supabase: SupabaseClient,
  gameId: string,
  choice: "rock" | "paper" | "scissors"
): Promise<void> {
  const { error } = await supabase.rpc("bingo_rps_pick", {
    p_game_id: gameId,
    p_choice: choice,
  });
  if (error) throw new Error(errMessage(error));
}
