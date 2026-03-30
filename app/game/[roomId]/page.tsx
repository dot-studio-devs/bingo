import { GameClient } from "./game-client";

type PageProps = { params: Promise<{ roomId: string }> };

export default async function GamePage({ params }: PageProps) {
  const { roomId } = await params;
  return <GameClient roomId={roomId} />;
}
