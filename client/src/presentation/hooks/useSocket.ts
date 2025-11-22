import { useState, useEffect, useCallback } from "react";
import { Session, Socket } from "@heroiclabs/nakama-js";
import { nakamaService } from "../../data/services";
import { ConnectionState } from "../../domain/enums";

export interface UseSocketReturn {
  socket: Socket | null;
  isConnected: boolean;
  disconnect: () => void;
}

export const useSocket = (
  session: Session | null,
  connectionState: ConnectionState,
  onDisconnect?: () => void
): UseSocketReturn => {
  const [socket, setSocket] = useState<Socket | null>(null);

  useEffect(() => {
    if (!session || connectionState !== ConnectionState.CONNECTED) {
      return;
    }

    const connectSocket = async () => {
      try {
        const newSocket = nakamaService.createSocket();
        
        newSocket.ondisconnect = () => {
          console.log("Socket disconnected");
          setSocket(null);
          onDisconnect?.();
        };

        await nakamaService.connectSocket(newSocket, session);
        setSocket(newSocket);
        console.log("Connected to Nakama!");
      } catch (error) {
        console.error("Socket connection error:", error);
      }
    };

    connectSocket();

    return () => {
      if (socket) {
        socket.disconnect(true);
      }
    };
  }, [session, connectionState]);

  const disconnect = useCallback(() => {
    if (socket) {
      socket.disconnect(true);
      setSocket(null);
    }
  }, [socket]);

  return {
    socket,
    isConnected: !!socket,
    disconnect,
  };
};




