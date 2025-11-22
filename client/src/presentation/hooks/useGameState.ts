import { useState, useEffect, useCallback } from "react";
import { Socket, Session, Match } from "@heroiclabs/nakama-js";
import { GameState } from "../../domain/entities";

export interface UseGameStateReturn {
  gameState: GameState | null;
  isMyTurn: boolean;
  error: string;
  clearError: () => void;
}

export const useGameState = (
  socket: Socket | null,
  session: Session | null,
  match: Match | null,
  onMatchJoin?: (match: Match) => void
): UseGameStateReturn => {
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [isMyTurn, setIsMyTurn] = useState<boolean>(false);
  const [error, setError] = useState<string>("");

  useEffect(() => {
    if (!socket) return;

    const handleMatchData = (matchData: any) => {
      try {
        const data = JSON.parse(new TextDecoder().decode(matchData.data));

        if (data.type === "update") {
          const newState: GameState = data.state;
          setGameState(newState);

          if (session && newState.playerOrder.length > 0) {
            const currentPlayerId = newState.playerOrder[newState.currentPlayerIndex];
            setIsMyTurn(currentPlayerId === session.user_id && !newState.gameOver);
          }
        } else if (data.type === "error") {
          setError(data.message);
          setTimeout(() => setError(""), 3000);
        }
      } catch (err) {
        console.error("Error parsing match data:", err);
      }
    };

    const handleMatchPresence = (matchPresence: any) => {
      console.log("Match presence update:", matchPresence);
    };

    const handleMatchmakerMatched = async (matched: any) => {
      console.log("Matched result:", matched);

      try {
        let matchResult;

        if (matched.match_id) {
          console.log("Joining match:", matched.match_id);
          matchResult = await socket.joinMatch(matched.match_id);
        } else if (matched.token) {
          console.log("Joining match with token:", matched.token);
          matchResult = await socket.joinMatch(matched.token);
        }

        if (matchResult) {
          console.log("Joined match:", matchResult.match_id);
          onMatchJoin?.(matchResult);
        }
      } catch (err) {
        console.error("Join match failed:", err);
        setError("Failed to join matched game");
      }
    };

    socket.onmatchdata = handleMatchData;
    socket.onmatchpresence = handleMatchPresence;
    socket.onmatchmakermatched = handleMatchmakerMatched;

    return () => {
      socket.onmatchdata = () => {};
      socket.onmatchpresence = () => {};
      socket.onmatchmakermatched = () => {};
    };
  }, [socket, session, onMatchJoin]);

  // Reset game state when leaving match
  useEffect(() => {
    if (!match) {
      setGameState(null);
      setIsMyTurn(false);
    }
  }, [match]);

  const clearError = useCallback(() => {
    setError("");
  }, []);

  return {
    gameState,
    isMyTurn,
    error,
    clearError,
  };
};




