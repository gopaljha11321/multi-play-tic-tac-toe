import { GameState } from "../../../domain/entities";
import "./GameBoard.css";

interface GameBoardProps {
  gameState: GameState;
  isMyTurn: boolean;
  onMove: (position: number) => void;
}

export const GameBoard = ({ gameState, isMyTurn, onMove }: GameBoardProps) => {
  return (
    <div className="board">
      {gameState.board.map((cell, index) => {
        const isWinning = gameState.winningLine?.includes(index);
        const cellClass = `cell ${cell || ""} ${isWinning ? "winning" : ""}`;

        return (
          <button
            key={index}
            className={cellClass}
            onClick={() => onMove(index)}
            disabled={!isMyTurn || cell !== null || gameState.gameOver}
          >
            {cell}
          </button>
        );
      })}
    </div>
  );
};




