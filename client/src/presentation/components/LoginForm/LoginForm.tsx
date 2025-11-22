import { useState, FormEvent } from "react";
import { ConnectionState } from "../../../domain/enums";
import "./LoginForm.css";

interface LoginFormProps {
  connectionState: ConnectionState;
  onLogin: (username: string) => void;
}

export const LoginForm = ({ connectionState, onLogin }: LoginFormProps) => {
  const [username, setUsername] = useState("");

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (username.trim()) {
      onLogin(username);
    }
  };

  const isConnecting = connectionState === ConnectionState.CONNECTING;

  return (
    <div className="login-section">
      <h2>Enter Your Name</h2>
      <form onSubmit={handleSubmit} className="login-form">
        <div className="input-group">
          <input
            type="text"
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            disabled={isConnecting}
            autoFocus
          />
        </div>
        <button
          type="submit"
          className="btn btn-primary"
          disabled={isConnecting || !username.trim()}
        >
          {isConnecting ? "Connecting..." : "Connect"}
        </button>
      </form>
    </div>
  );
};




