import { useState, useCallback } from "react";
import { Socket, Match } from "@heroiclabs/nakama-js";

export const useMatchOperations = (socket: Socket | null) => {
  const [match, setMatch] = useState<Match | null>(null);
  const [errorMessage, setErrorMessage] = useState("");

  const findMatch = async () => {
    if (!socket) return;

    try {
      setErrorMessage("");
      console.log("Finding available matches...");

      const matches = await socket.rpc("list_matches", JSON.stringify({}));
      console.log(matches, "matches");

      if (!matches.payload) {
        setErrorMessage("No available matches found. Create a new match!");
        setTimeout(() => setErrorMessage(""), 3000);
        return;
      }

      const matchList = JSON.parse(matches.payload);
      console.log("Available matches:", matchList);

      const availableMatch = matchList.matches?.find((m: any) => m.size < 2);

      if (availableMatch) {
        console.log("Joining existing match:", availableMatch.matchId);
        const joinedMatch = await socket.joinMatch(availableMatch.matchId);
        setMatch(joinedMatch);
        console.log("Successfully joined match:", joinedMatch.match_id);
      } else {
        setErrorMessage("No available matches found. Create a new match!");
        setTimeout(() => setErrorMessage(""), 3000);
      }
    } catch (error) {
      console.error("Find match error:", error);
      setErrorMessage("Failed to find match. Try creating one instead!");
      setTimeout(() => setErrorMessage(""), 3000);
    }
  };

  const createMatch = async () => {
    if (!socket) return;

    try {
      setErrorMessage("");

      const response = await socket.rpc("create_match", JSON.stringify({}));

      if (!response.payload) {
        setErrorMessage("Failed to create match");
        return;
      }

      const result = JSON.parse(response.payload);
      console.log("Match created via RPC:", result.matchId);

      const newMatch = await socket.joinMatch(result.matchId);
      setMatch(newMatch);
      console.log("Joined match:", newMatch.match_id);
    } catch (error) {
      console.error("Create match error:", error);
      setErrorMessage("Failed to create match");
    }
  };

  const leaveMatch = async () => {
    if (!socket || !match) return;

    try {
      await socket.leaveMatch(match.match_id);
      setMatch(null);
    } catch (error) {
      console.error("Leave match error:", error);
    }
  };

  const makeMove = useCallback(
    async (position: number, isMyTurn: boolean) => {
      if (!socket || !match || !isMyTurn) return;

      try {
        const message = JSON.stringify({ position });
        await socket.sendMatchState(match.match_id, 1, message);
      } catch (error) {
        console.error("Move error:", error);
        setErrorMessage("Failed to send move");
      }
    },
    [socket, match]
  );

  const resetGame = useCallback(async () => {
    if (!socket || !match) return;

    try {
      const message = JSON.stringify({ reset: true });
      await socket.sendMatchState(match.match_id, 1, message);
    } catch (error) {
      console.error("Reset error:", error);
      setErrorMessage("Failed to reset game");
    }
  }, [socket, match]);

  return {
    match,
    errorMessage,
    setErrorMessage,
    findMatch,
    createMatch,
    leaveMatch,
    makeMove,
    resetGame,
    setMatch,
  };
};




