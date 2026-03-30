export const BINGO_SIZE = 10;
export const MAX_PLAYERS = 4;

export type GamePhase =
  | "joining"
  | "setup"
  | "playing"
  | "tiebreak"
  | "finished";

export type RpsChoice = "rock" | "paper" | "scissors";

export type PlayerPublic = {
  id: string;
  name: string;
  items: string[];
  completed: boolean[];
  hasSubmitted: boolean;
};

export type GameSnapshot = {
  phase: GamePhase;
  players: (PlayerPublic | null)[];
  winnerIds: string[];
  finishReason: "bingo" | "manual" | null;
  hostUserId: string | null;
  earlyLobby: boolean;
  rpsContestantIds: string[];
  rpsPicks: Partial<Record<string, RpsChoice>>;
};

export function validateItems(items: unknown): items is string[] {
  if (!Array.isArray(items) || items.length !== BINGO_SIZE) return false;
  return items.every(
    (t) => typeof t === "string" && t.trim().length > 0
  );
}

export type BingoGameRow = {
  id: string;
  winner_player_ids: string[] | null;
  finish_reason: "bingo" | "manual" | null;
  host_user_id: string | null;
  early_lobby: boolean | null;
  rps_contestant_ids: string[] | null;
  rps_picks: unknown;
};

export type BingoPlayerRow = {
  id: string;
  game_id: string;
  user_id: string;
  slot: number;
  display_name: string;
  items: unknown;
  completed: unknown;
  has_submitted: boolean;
};
