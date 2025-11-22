interface PlayerInfoProps {
  myMark: string | null;
  opponentMark: string | null;
  isMyTurn: boolean;
  gameOver: boolean;
}

export const PlayerInfo = ({
  myMark,
  opponentMark,
  isMyTurn,
  gameOver,
}: PlayerInfoProps) => {
  return (
    <div className="player-info">
      <div className={`player-card ${isMyTurn ? "active" : ""}`}>
        <div className="mark">{myMark}</div>
        <div>You</div>
      </div>
      <div className={`player-card ${!isMyTurn && !gameOver ? "active" : ""}`}>
        <div className="mark">{opponentMark}</div>
        <div>Opponent</div>
      </div>
    </div>
  );
};
