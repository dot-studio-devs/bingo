import {
  BINGO_SIZE,
  MAX_PLAYERS,
  type BingoGameRow,
  type BingoPlayerRow,
  type GamePhase,
  type GameSnapshot,
  type PlayerPublic,
  type RpsChoice,
} from "./types";

function parseRpsPicks(raw: unknown): Partial<Record<string, RpsChoice>> {
  if (!raw || typeof raw !== "object") return {};
  const out: Partial<Record<string, RpsChoice>> = {};
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    const c = typeof v === "string" ? v.toLowerCase() : "";
    if (c === "rock" || c === "paper" || c === "scissors") {
      out[k] = c;
    }
  }
  return out;
}

function derivePhase(
  game: BingoGameRow,
  rows: BingoPlayerRow[]
): GamePhase {
  const rpsN = game.rps_contestant_ids?.length ?? 0;
  if (game.finish_reason === "manual" && rpsN > 1) {
    return "tiebreak";
  }
  if (game.finish_reason) {
    return "finished";
  }
  const early = Boolean(game.early_lobby);
  if (rows.length < MAX_PLAYERS && !early) {
    return "joining";
  }
  if (!rows.every((r) => r.has_submitted)) {
    return "setup";
  }
  return "playing";
}

function parseItems(raw: unknown): string[] {
  if (!Array.isArray(raw) || raw.length !== BINGO_SIZE) {
    return Array.from({ length: BINGO_SIZE }, () => "");
  }
  return raw.map((x) => (typeof x === "string" ? x : String(x)));
}

function parseCompleted(raw: unknown): boolean[] {
  if (!Array.isArray(raw) || raw.length !== BINGO_SIZE) {
    return Array.from({ length: BINGO_SIZE }, () => false);
  }
  return raw.map((x) => Boolean(x));
}

function toPlayerPublic(row: BingoPlayerRow): PlayerPublic {
  return {
    id: row.id,
    name: row.display_name,
    items: parseItems(row.items),
    completed: parseCompleted(row.completed),
    hasSubmitted: row.has_submitted,
  };
}

export function mapRowsToSnapshot(
  game: BingoGameRow,
  rows: BingoPlayerRow[]
): GameSnapshot {
  const slots: (PlayerPublic | null)[] = Array.from(
    { length: MAX_PLAYERS },
    () => null
  );
  const sorted = [...rows].sort((a, b) => a.slot - b.slot);
  for (const row of sorted) {
    if (row.slot >= 0 && row.slot < MAX_PLAYERS) {
      slots[row.slot] = toPlayerPublic(row);
    }
  }
  const phase = derivePhase(game, sorted);
  const winnerIds = (game.winner_player_ids ?? []).map(String);
  const rpsContestantIds = (game.rps_contestant_ids ?? []).map(String);
  const rpsPicks = parseRpsPicks(game.rps_picks);
  return {
    phase,
    players: slots,
    winnerIds,
    finishReason: game.finish_reason,
    hostUserId: game.host_user_id ?? null,
    earlyLobby: Boolean(game.early_lobby),
    rpsContestantIds,
    rpsPicks,
  };
}
