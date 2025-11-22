interface MatchLobbyProps {
  username: string;
  createMatch: () => void;
  findMatch: () => void;
  logout: () => void;
  errorMessage: string;
}

export const MatchLobby = ({
  username,
  createMatch,
  findMatch,
  logout,
  errorMessage,
}: MatchLobbyProps) => {
  return (
    <div className="login-section">
      <h2>Welcome, {username}!</h2>
      <div className="game-controls">
        <button className="btn btn-primary" onClick={createMatch}>
          Create Match
        </button>
        <button className="btn btn-primary" onClick={findMatch}>
          Find Match
        </button>
        <button className="btn btn-secondary" onClick={logout}>
          Logout
        </button>
      </div>
      {errorMessage && <div className="error-message">{errorMessage}</div>}
    </div>
  );
};



