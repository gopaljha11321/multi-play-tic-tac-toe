import { useState, useCallback } from "react";
import { Socket, Match } from "@heroiclabs/nakama-js";
import { matchService } from "../../data/services";

export interface UseMatchReturn {
  match: Match | null;
  error: string;
  isLoading: boolean;
  createMatch: () => Promise<void>;
  findMatch: () => Promise<void>;
  joinMatch: (matchId: string) => Promise<void>;
  leaveMatch: () => Promise<void>;
  sendMove: (position: number) => Promise<void>;
  resetGame: () => Promise<void>;
  clearError: () => void;
  setMatch: (match: Match | null) => void;
}

export const useMatch = (socket: Socket | null): UseMatchReturn => {
  const [match, setMatch] = useState<Match | null>(null);
  const [error, setError] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const createMatch = useCallback(async () => {
    if (!socket) {
      setError("Not connected to server");
      return;
    }

    try {
      setIsLoading(true);
      setError("");
      
      const matchId = await matchService.createMatch(socket);
      console.log("Match created via RPC:", matchId);

      const newMatch = await matchService.joinMatch(socket, matchId);
      setMatch(newMatch);
      console.log("Joined match:", newMatch.match_id);
    } catch (err) {
      console.error("Create match error:", err);
      setError("Failed to create match");
    } finally {
      setIsLoading(false);
    }
  }, [socket]);

  const findMatch = useCallback(async () => {
    if (!socket) {
      setError("Not connected to server");
      return;
    }

    try {
      setIsLoading(true);
      setError("");
      
      const availableMatch = await matchService.findAvailableMatch(socket);

      if (availableMatch) {
        console.log("Joining existing match:", availableMatch.matchId);
        const joinedMatch = await matchService.joinMatch(socket, availableMatch.matchId);
        setMatch(joinedMatch);
        console.log("Successfully joined match:", joinedMatch.match_id);
      } else {
        setError("No available matches found. Create a new match!");
        setTimeout(() => setError(""), 3000);
      }
    } catch (err) {
      console.error("Find match error:", err);
      setError("Failed to find match. Try creating one instead!");
      setTimeout(() => setError(""), 3000);
    } finally {
      setIsLoading(false);
    }
  }, [socket]);

  const joinMatch = useCallback(
    async (matchId: string) => {
      if (!socket) return;

      try {
        setIsLoading(true);
        const joinedMatch = await matchService.joinMatch(socket, matchId);
        setMatch(joinedMatch);
      } catch (err) {
        console.error("Join match error:", err);
        setError("Failed to join match");
      } finally {
        setIsLoading(false);
      }
    },
    [socket]
  );

  const leaveMatch = useCallback(async () => {
    if (!socket || !match) return;

    try {
      await matchService.leaveMatch(socket, match.match_id);
      setMatch(null);
    } catch (err) {
      console.error("Leave match error:", err);
      setError("Failed to leave match");
    }
  }, [socket, match]);

  const sendMove = useCallback(
    async (position: number) => {
      if (!socket || !match) return;

      try {
        await matchService.sendMove(socket, match.match_id, position);
      } catch (err) {
        console.error("Move error:", err);
        setError("Failed to send move");
      }
    },
    [socket, match]
  );

  const resetGame = useCallback(async () => {
    if (!socket || !match) return;

    try {
      await matchService.resetGame(socket, match.match_id);
    } catch (err) {
      console.error("Reset error:", err);
      setError("Failed to reset game");
    }
  }, [socket, match]);

  const clearError = useCallback(() => {
    setError("");
  }, []);

  return {
    match,
    error,
    isLoading,
    createMatch,
    findMatch,
    joinMatch,
    leaveMatch,
    sendMove,
    resetGame,
    clearError,
    setMatch,
  };
};




