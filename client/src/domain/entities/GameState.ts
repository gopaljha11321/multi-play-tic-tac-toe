export interface GameState {
  board: (string | null)[];
  marks: { [userId: string]: string };
  playerOrder: string[];
  currentPlayerIndex: number;
  winner: string | null;
  winningLine: number[] | null;
  gameOver: boolean;
}



