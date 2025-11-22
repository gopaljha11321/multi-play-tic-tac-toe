import { Socket, Match } from "@heroiclabs/nakama-js";

export interface MatchInfo {
  matchId: string;
  size: number;
}

export class MatchService {
  public async createMatch(socket: Socket): Promise<string> {
    const response = await socket.rpc("create_match", JSON.stringify({}));
    
    if (!response.payload) {
      throw new Error("Failed to create match");
    }

    const result = JSON.parse(response.payload);
    return result.matchId;
  }

  public async listMatches(socket: Socket): Promise<MatchInfo[]> {
    const response = await socket.rpc("list_matches", JSON.stringify({}));
    
    if (!response.payload) {
      return [];
    }

    const matchList = JSON.parse(response.payload);
    return matchList.matches || [];
  }

  public async findAvailableMatch(socket: Socket): Promise<MatchInfo | null> {
    const matches = await this.listMatches(socket);
    return matches.find((m) => m.size < 2) || null;
  }

  public async joinMatch(socket: Socket, matchId: string): Promise<Match> {
    return await socket.joinMatch(matchId);
  }

  public async leaveMatch(socket: Socket, matchId: string): Promise<void> {
    await socket.leaveMatch(matchId);
  }

  public async sendMove(socket: Socket, matchId: string, position: number): Promise<void> {
    const message = JSON.stringify({ position });
    await socket.sendMatchState(matchId, 1, message);
  }

  public async resetGame(socket: Socket, matchId: string): Promise<void> {
    const message = JSON.stringify({ reset: true });
    await socket.sendMatchState(matchId, 1, message);
  }
}

export const matchService = new MatchService();




