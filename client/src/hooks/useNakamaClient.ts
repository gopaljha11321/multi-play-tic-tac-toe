import { useState, useEffect } from "react";
import { Client } from "@heroiclabs/nakama-js";

export const useNakamaClient = () => {
  const [client, setClient] = useState<Client | null>(null);

  useEffect(() => {
    const nakamaClient = new Client("defaultkey", "localhost", "7350", false);
    setClient(nakamaClient);
  }, []);

  return client;
};




