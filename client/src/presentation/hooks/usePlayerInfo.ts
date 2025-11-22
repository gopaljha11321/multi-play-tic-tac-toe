import { useMemo } from "react";
import { Session } from "@heroiclabs/nakama-js";
import { GameState, PlayerInfo } from "../../domain/entities";

export const usePlayerInfo = (
  gameState: GameState | null,
  session: Session | null
): PlayerInfo => {
  return useMemo(() => {
    if (!gameState || !session) {
      return {
        myMark: null,
        opponentMark: null,
        myUserId: null,
        isMyTurn: false,
      };
    }

    const myUserId = session.user_id || null;
    const myMark = myUserId ? gameState.marks[myUserId] || null : null;

    const opponentId = gameState.playerOrder.find((id) => id !== myUserId);
    const opponentMark = opponentId ? gameState.marks[opponentId] || null : null;

    const currentPlayerId = gameState.playerOrder[gameState.currentPlayerIndex];
    const isMyTurn = currentPlayerId === myUserId && !gameState.gameOver;

    return {
      myMark,
      opponentMark,
      myUserId,
      isMyTurn,
    };
  }, [gameState, session]);
};




