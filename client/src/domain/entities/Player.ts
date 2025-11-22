export interface Player {
  userId: string;
  mark: string;
  isCurrentPlayer: boolean;
}

export interface PlayerInfo {
  myMark: string | null;
  opponentMark: string | null;
  myUserId: string | null;
  isMyTurn: boolean;
}




