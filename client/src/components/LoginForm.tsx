import { ConnectionState } from "../types/game.types";

interface LoginFormProps {
  username: string;
  setUsername: (username: string) => void;
  login: () => void;
  connectionState: ConnectionState;
}

export const LoginForm = ({
  username,
  setUsername,
  login,
  connectionState,
}: LoginFormProps) => {
  return (
    <div className="login-section">
      <h2>Enter Your Name</h2>
      <div className="input-group">
        <input
          type="text"
          placeholder="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          onKeyPress={(e) => e.key === "Enter" && login()}
          disabled={connectionState === ConnectionState.CONNECTING}
        />
      </div>
      <button
        className="btn btn-primary"
        onClick={login}
        disabled={connectionState === ConnectionState.CONNECTING}
      >
        {connectionState === ConnectionState.CONNECTING
          ? "Connecting..."
          : "Connect"}
      </button>
    </div>
  );
};
