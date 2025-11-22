import "./PlayerCard.css";

interface PlayerCardProps {
  mark: string | null;
  label: string;
  isActive: boolean;
}

export const PlayerCard = ({ mark, label, isActive }: PlayerCardProps) => {
  return (
    <div className={`player-card ${isActive ? "active" : ""}`}>
      <div className="mark">{mark || "?"}</div>
      <div>{label}</div>
    </div>
  );
};




