import { Match } from "@heroiclabs/nakama-js";
import { GameState } from "../types/game.types";
import { PlayerInfo } from "./PlayerInfo";
import { GameStatus } from "./GameStatus";
import { GameBoard } from "./GameBoard";
import { GameControls } from "./GameControls";
import { WaitingMessage } from "./WaitingMessage";

interface GameViewProps {
  match: Match;
  gameState: GameState | null;
  isMyTurn: boolean;
  myMark: string | null;
  opponentMark: string | null;
  myUserId: string | null;
  makeMove: (position: number) => void;
  resetGame: () => void;
  leaveMatch: () => void;
  errorMessage: string;
}

export const GameView = ({
  match,
  gameState,
  isMyTurn,
  myMark,
  opponentMark,
  myUserId,
  makeMove,
  resetGame,
  leaveMatch,
  errorMessage,
}: GameViewProps) => {
  return (
    <div className="game-section">
      <div className="game-info">
        {gameState && gameState.playerOrder.length === 2 ? (
          <>
            <PlayerInfo
              myMark={myMark}
              opponentMark={opponentMark}
              isMyTurn={isMyTurn}
              gameOver={gameState.gameOver}
            />
            <GameStatus
              gameState={gameState}
              isMyTurn={isMyTurn}
              myUserId={myUserId}
            />
            <GameBoard
              gameState={gameState}
              isMyTurn={isMyTurn}
              makeMove={makeMove}
            />
            <GameControls
              gameOver={gameState.gameOver}
              resetGame={resetGame}
              leaveMatch={leaveMatch}
            />
          </>
        ) : (
          <WaitingMessage matchId={match.match_id} />
        )}
      </div>
      {errorMessage && <div className="error-message">{errorMessage}</div>}
    </div>
  );
};



