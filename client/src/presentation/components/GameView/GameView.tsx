import { GameState } from "../../../domain/entities";
import { PlayerInfo } from "../../../domain/entities";
import { Match } from "@heroiclabs/nakama-js";
import { GameBoard } from "../GameBoard/GameBoard";
import { GameStatus } from "../GameStatus/GameStatus";
import { PlayerCard } from "../PlayerCard/PlayerCard";
import "./GameView.css";

interface GameViewProps {
  match: Match;
  gameState: GameState | null;
  playerInfo: PlayerInfo;
  onMove: (position: number) => void;
  onReset: () => void;
  onLeave: () => void;
}

export const GameView = ({
  match,
  gameState,
  playerInfo,
  onMove,
  onReset,
  onLeave,
}: GameViewProps) => {
  const { myMark, opponentMark, myUserId, isMyTurn } = playerInfo;

  if (!gameState || gameState.playerOrder.length < 2) {
    return (
      <div className="game-section">
        <div className="waiting-message">
          ⏳ Waiting for opponent to join...
          <div className="match-info">Match ID: {match.match_id}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="game-section">
      <div className="game-info">
        <div className="player-info">
          <PlayerCard mark={myMark} label="You" isActive={isMyTurn} />
          <PlayerCard
            mark={opponentMark}
            label="Opponent"
            isActive={!isMyTurn && !gameState.gameOver}
          />
        </div>

        <GameStatus
          gameState={gameState}
          isMyTurn={isMyTurn}
          myUserId={myUserId}
        />

        <GameBoard gameState={gameState} isMyTurn={isMyTurn} onMove={onMove} />

        <div className="game-controls">
          {gameState.gameOver && (
            <button className="btn btn-primary" onClick={onReset}>
              Play Again
            </button>
          )}
          <button className="btn btn-secondary" onClick={onLeave}>
            Leave Match
          </button>
        </div>
      </div>
    </div>
  );
};




