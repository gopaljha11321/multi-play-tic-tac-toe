import { GameState } from "../types/game.types";

interface GameBoardProps {
  gameState: GameState;
  isMyTurn: boolean;
  makeMove: (position: number) => void;
}

export const GameBoard = ({
  gameState,
  isMyTurn,
  makeMove,
}: GameBoardProps) => {
  return (
    <div className="board">
      {gameState.board.map((cell, index) => {
        const isWinning = gameState.winningLine?.includes(index);
        const cellClass = `cell ${cell || ""} ${isWinning ? "winning" : ""}`;

        return (
          <button
            key={index}
            className={cellClass}
            onClick={() => makeMove(index)}
            disabled={!isMyTurn || cell !== null || gameState.gameOver}
          >
            {cell}
          </button>
        );
      })}
    </div>
  );
};



