import { Session, Socket, Match } from "@heroiclabs/nakama-js";

export interface GameState {
  board: (string | null)[];
  marks: { [userId: string]: string };
  playerOrder: string[];
  currentPlayerIndex: number;
  winner: string | null;
  winningLine: number[] | null;
  gameOver: boolean;
}

export enum ConnectionState {
  DISCONNECTED = "disconnected",
  CONNECTING = "connecting",
  CONNECTED = "connected",
}

export interface GameContextType {
  client: any;
  session: Session | null;
  socket: Socket | null;
  match: Match | null;
  connectionState: ConnectionState;
  username: string;
  gameState: GameState | null;
  errorMessage: string;
  isMyTurn: boolean;
  myMark: string | null;
  opponentMark: string | null;
  myUserId: string | null;
}




