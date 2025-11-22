import { useState, useEffect } from "react";
import { Client, Session, Socket } from "@heroiclabs/nakama-js";
import { v4 as uuidv4 } from "uuid";
import { ConnectionState } from "../types/game.types";

export const useAuth = (client: Client | null) => {
  const [session, setSession] = useState<Session | null>(null);
  const [socket, setSocket] = useState<Socket | null>(null);
  const [connectionState, setConnectionState] = useState<ConnectionState>(
    ConnectionState.DISCONNECTED
  );
  const [username, setUsername] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const connectSocketWithSession = async (sessionToConnect: Session) => {
    if (!client) {
      throw new Error("Client not initialized");
    }

    const newSocket = client.createSocket(false, false);
    await newSocket.connect(sessionToConnect, true);

    setSocket(newSocket);
    setSession(sessionToConnect);
    setConnectionState(ConnectionState.CONNECTED);

    if (sessionToConnect.username) {
      setUsername(sessionToConnect.username);
    }

    console.log("Connected to Nakama!");
  };

  const restoreSession = async () => {
    if (!client) return;

    try {
      const storedSessionData = localStorage.getItem("sessionData");

      if (storedSessionData) {
        const sessionData = JSON.parse(storedSessionData);

        const restoredSession = Session.restore(
          sessionData.token,
          sessionData.refresh_token
        );

        const currentTime = Date.now();
        const sessionExpiry = (restoredSession.expires_at || 0) * 1000;

        if (currentTime < sessionExpiry) {
          await connectSocketWithSession(restoredSession);
        } else {
          console.log("Session expired, please log in again");
          localStorage.removeItem("sessionData");
        }
      }
    } catch (error) {
      console.error("Failed to restore session:", error);
      localStorage.removeItem("sessionData");
    }
  };

  const login = async () => {
    if (!client || !username.trim()) {
      setErrorMessage("Please enter a username");
      return;
    }

    try {
      setConnectionState(ConnectionState.CONNECTING);
      setErrorMessage("");

      const deviceId = uuidv4();
      const newSession = await client
        .authenticateDevice(deviceId, true, username)
        .catch((error) => {
          console.error("Login error:", error);
          return client.authenticateDevice(username);
        });

      const sessionData = {
        token: newSession.token,
        refresh_token: newSession.refresh_token,
      };
      localStorage.setItem("sessionData", JSON.stringify(sessionData));

      await connectSocketWithSession(newSession);
    } catch (error) {
      console.error("Login error:", error);
      setErrorMessage(
        "Failed to connect to server. Make sure Nakama is running."
      );
      setConnectionState(ConnectionState.DISCONNECTED);
    }
  };

  const logout = () => {
    if (socket) {
      socket.disconnect(true);
    }

    localStorage.removeItem("sessionData");

    setSession(null);
    setSocket(null);
    setUsername("");
    setConnectionState(ConnectionState.DISCONNECTED);
  };

  useEffect(() => {
    if (client) {
      restoreSession();
    }
  }, [client]);

  return {
    session,
    socket,
    connectionState,
    username,
    setUsername,
    errorMessage,
    setErrorMessage,
    login,
    logout,
  };
};
