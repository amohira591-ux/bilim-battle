import { GameRoom } from '@/components/game/GameRoom';

export const metadata = { title: "O'yin", robots: { index: false } };

export default async function GamePage({ params }) {
  const { roomId } = await params;
  return <GameRoom key={roomId} roomId={roomId} />;
}
