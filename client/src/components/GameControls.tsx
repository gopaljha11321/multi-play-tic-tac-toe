interface GameControlsProps {
  gameOver: boolean;
  resetGame: () => void;
  leaveMatch: () => void;
}

export const GameControls = ({
  gameOver,
  resetGame,
  leaveMatch,
}: GameControlsProps) => {
  return (
    <div className="game-controls">
      {gameOver && (
        <button className="btn btn-primary" onClick={resetGame}>
          Play Again
        </button>
      )}
      <button className="btn btn-secondary" onClick={leaveMatch}>
        Leave Match
      </button>
    </div>
  );
};



