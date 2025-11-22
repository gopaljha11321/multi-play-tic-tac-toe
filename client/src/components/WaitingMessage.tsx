interface WaitingMessageProps {
  matchId: string;
}

export const WaitingMessage = ({ matchId }: WaitingMessageProps) => {
  return (
    <div className="waiting-message">
      ⏳ Waiting for opponent to join...
      <div className="match-info">Match ID: {matchId}</div>
    </div>
  );
};
