import { GameState } from "../types/game.types";

interface GameStatusProps {
  gameState: GameState;
  isMyTurn: boolean;
  myUserId: string | null;
}

export const GameStatus = ({
  gameState,
  isMyTurn,
  myUserId,
}: GameStatusProps) => {
  const getGameStatus = () => {
    if (gameState.gameOver) {
      if (gameState.winner === myUserId) {
        return { message: "🎉 You Won!", className: "winner" };
      } else if (gameState.winner) {
        return { message: "😔 You Lost", className: "winner" };
      } else {
        return { message: "🤝 It's a Draw!", className: "draw" };
      }
    }

    if (isMyTurn) {
      return { message: "🎯 Your Turn", className: "" };
    } else {
      return { message: "⏳ Opponent's Turn", className: "" };
    }
  };

  const status = getGameStatus();

  return (
    <div className={`game-status ${status.className}`}>
      {status?.message || ""}
    </div>
  );
};



