import { GameState } from "../../../domain/entities";
import "./GameStatus.css";

interface GameStatusProps {
  gameState: GameState;
  isMyTurn: boolean;
  myUserId: string | null;
}

export const GameStatus = ({ gameState, isMyTurn, myUserId }: GameStatusProps) => {
  const getStatusConfig = () => {
    if (gameState.gameOver) {
      if (gameState.winner === myUserId) {
        return { message: "🎉 You Won!", className: "winner" };
      } else if (gameState.winner) {
        return { message: "😔 You Lost", className: "loser" };
      } else {
        return { message: "🤝 It's a Draw!", className: "draw" };
      }
    }

    if (isMyTurn) {
      return { message: "🎯 Your Turn", className: "your-turn" };
    } else {
      return { message: "⏳ Opponent's Turn", className: "opponent-turn" };
    }
  };

  const config = getStatusConfig();

  return <div className={`game-status ${config.className}`}>{config.message}</div>;
};




