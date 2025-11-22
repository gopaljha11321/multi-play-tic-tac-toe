import { useState, useEffect } from "react";
import { Socket, Session, Match } from "@heroiclabs/nakama-js";
import { GameState, ConnectionState } from "../types/game.types";

export const useGameSync = (
  socket: Socket | null,
  session: Session | null,
  match: Match | null,
  setMatch: (match: Match | null) => void,
  setErrorMessage: (msg: string) => void,
  setConnectionState: (state: ConnectionState) => void
) => {
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [isMyTurn, setIsMyTurn] = useState(false);
  const [myMark, setMyMark] = useState<string | null>(null);
  const [opponentMark, setOpponentMark] = useState<string | null>(null);
  const [myUserId, setMyUserId] = useState<string | null>(null);

  useEffect(() => {
    if (!socket) return;

    socket.onmatchdata = (matchData) => {
      try {
        const data = JSON.parse(new TextDecoder().decode(matchData.data));

        if (data.type === "update") {
          const newState: GameState = data.state;
          setGameState(newState);

          if (session && newState.playerOrder.length > 0) {
            const currentPlayerId =
              newState.playerOrder[newState.currentPlayerIndex];
            setIsMyTurn(
              currentPlayerId === session.user_id && !newState.gameOver
            );
          }
        } else if (data.type === "error") {
          setErrorMessage(data.message);
          setTimeout(() => setErrorMessage(""), 3000);
        }
      } catch (error) {
        console.error("Error parsing match data:", error);
      }
    };

    socket.onmatchpresence = (matchPresence) => {
      console.log("Match presence update:", matchPresence);
    };

    socket.onmatchmakermatched = async (matched) => {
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

        console.log("Joined match:", matchResult?.match_id);
        setMatch(matchResult || null);
      } catch (err) {
        console.error("Join match failed:", err);
        setErrorMessage("Failed to join matched game");
      }
    };

    socket.ondisconnect = () => {
      console.log("Socket disconnected");
      setConnectionState(ConnectionState.DISCONNECTED);
    };
  }, [socket, session, setMatch, setErrorMessage, setConnectionState]);

  useEffect(() => {
    if (gameState && session) {
      const mark = gameState.marks[session.user_id || ""];
      setMyMark(mark || null);
      setMyUserId(session.user_id || "");

      const opponentId = gameState.playerOrder.find(
        (id) => id !== session.user_id
      );
      if (opponentId) {
        setOpponentMark(gameState.marks[opponentId] || null);
      }
    }
  }, [gameState, session]);

  useEffect(() => {
    if (!match) {
      setGameState(null);
      setIsMyTurn(false);
      setMyMark(null);
      setOpponentMark(null);
    }
  }, [match]);

  return {
    gameState,
    isMyTurn,
    myMark,
    opponentMark,
    myUserId,
  };
};
