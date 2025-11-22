import "./MatchLobby.css";

interface MatchLobbyProps {
  username: string;
  isLoading: boolean;
  onCreateMatch: () => void;
  onFindMatch: () => void;
  onLogout: () => void;
}

export const MatchLobby = ({
  username,
  isLoading,
  onCreateMatch,
  onFindMatch,
  onLogout,
}: MatchLobbyProps) => {
  return (
    <div className="login-section">
      <h2>Welcome, {username}!</h2>
      <div className="game-controls">
        <button
          className="btn btn-primary"
          onClick={onCreateMatch}
          disabled={isLoading}
        >
          {isLoading ? "Creating..." : "Create Match"}
        </button>
        <button
          className="btn btn-primary"
          onClick={onFindMatch}
          disabled={isLoading}
        >
          {isLoading ? "Finding..." : "Find Match"}
        </button>
        <button className="btn btn-secondary" onClick={onLogout}>
          Logout
        </button>
      </div>
    </div>
  );
};




