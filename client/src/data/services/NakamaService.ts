import { Client, Session, Socket } from "@heroiclabs/nakama-js";
import { v4 as uuidv4 } from "uuid";
import { NAKAMA_CONFIG } from "../../core/config";

export class NakamaService {
  private static instance: NakamaService;
  private client: Client;
  private readonly STORAGE_KEY = "nakama_session";

  private constructor() {
    this.client = new Client(
      NAKAMA_CONFIG.serverKey,
      NAKAMA_CONFIG.host,
      NAKAMA_CONFIG.port,
      NAKAMA_CONFIG.useSSL
    );
  }

  public static getInstance(): NakamaService {
    if (!NakamaService.instance) {
      NakamaService.instance = new NakamaService();
    }
    return NakamaService.instance;
  }

  public getClient(): Client {
    return this.client;
  }

  public async authenticate(username: string): Promise<Session> {
    const storedSession = this.getStoredSession();

    if (storedSession) {
      return storedSession;
    }

    const deviceId = uuidv4();
    const session = await this.client.authenticateDevice(
      deviceId,
      false,
      username
    );

    if (NAKAMA_CONFIG.persistSession) {
      this.storeSession(session);
    }

    return session;
  }

  public createSocket(verbose: boolean = false): Socket {
    return this.client.createSocket(false, verbose);
  }

  public async connectSocket(socket: Socket, session: Session): Promise<void> {
    await socket.connect(session, true);
  }

  public clearStoredSession(): void {
    localStorage.removeItem(this.STORAGE_KEY);
  }

  private getStoredSession(): Session | null {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      return stored ? JSON.parse(stored) : null;
    } catch (error) {
      console.error("Failed to parse stored session:", error);
      return null;
    }
  }

  private storeSession(session: Session): void {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(session));
    } catch (error) {
      console.error("Failed to store session:", error);
    }
  }
}

export const nakamaService = NakamaService.getInstance();
