import { ConnectionState } from "../../../domain/enums";
import "./ConnectionStatus.css";

interface ConnectionStatusProps {
  state: ConnectionState;
}

export const ConnectionStatus = ({ state }: ConnectionStatusProps) => {
  const getStatusConfig = () => {
    switch (state) {
      case ConnectionState.CONNECTED:
        return { icon: "🟢", text: "Connected" };
      case ConnectionState.CONNECTING:
        return { icon: "🟡", text: "Connecting..." };
      case ConnectionState.DISCONNECTED:
        return { icon: "🔴", text: "Disconnected" };
      default:
        return { icon: "⚪", text: "Unknown" };
    }
  };

  const config = getStatusConfig();

  return (
    <div className={`connection-status ${state}`}>
      {config.icon} {config.text}
    </div>
  );
};




