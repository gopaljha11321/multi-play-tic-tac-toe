import { ConnectionState } from "../types/game.types";

interface ConnectionStatusProps {
  state: ConnectionState;
}

export const ConnectionStatus = ({ state }: ConnectionStatusProps) => {
  return (
    <div className={`connection-status ${state}`}>
      {state === ConnectionState.CONNECTED && "🟢 Connected"}
      {state === ConnectionState.CONNECTING && "🟡 Connecting..."}
      {state === ConnectionState.DISCONNECTED && "🔴 Disconnected"}
    </div>
  );
};



