import { useEffect, useRef } from "react";
import { ServerMessage } from "@maze/shared";
import { GameConnection } from "../../../networking/GameConnection";
import { useGameUiStore } from "../state/gameUiStore";

export function useGameConnection() {
  const connectionRef = useRef<GameConnection | null>(null);
  const setSnapshot = useGameUiStore((s) => s.setSnapshot);
  const setStatus = useGameUiStore((s) => s.setStatus);
  const setError = useGameUiStore((s) => s.setError);
  const setLocalPlayerId = useGameUiStore((s) => s.setLocalPlayerId);
  const setWarningWallIds = useGameUiStore((s) => s.setWarningWallIds);

  useEffect(() => {
    connectionRef.current = new GameConnection();
    return () => {
      void connectionRef.current?.leave();
    };
  }, []);

  const attach = (connection: GameConnection) => {
    const room = connection.room;
    if (!room) return;
    setLocalPlayerId(room.sessionId);
    const refresh = () => setSnapshot(connection.snapshot());
    room.onStateChange(refresh);
    refresh();
    room.onMessage(ServerMessage.WALL_WARNING, (event: { wallId: string }) => {
      const current = useGameUiStore.getState().warningWallIds;
      setWarningWallIds([...current, event.wallId]);
    });
    room.onMessage(ServerMessage.MATCH_COUNTDOWN, () => undefined);
    room.onMessage(ServerMessage.MATCH_STARTED, () => undefined);
    room.onMessage(ServerMessage.MATCH_OVER, () => undefined);
    room.onMessage(ServerMessage.PLAYER_DAMAGED, () => undefined);
    room.onMessage(ServerMessage.PLAYER_ELIMINATED, () => undefined);
    room.onMessage(ServerMessage.WALL_UPDATED, () => undefined);
    room.onLeave(() => {
      setStatus("idle");
      setSnapshot(null);
    });
  };

  const createRoom = async (name: string) => {
    const connection = connectionRef.current ?? new GameConnection();
    connectionRef.current = connection;
    setStatus("connecting");
    setError("");
    try {
      await connection.create(name);
      attach(connection);
      setStatus("connected");
    } catch (error) {
      setStatus("error");
      setError(error instanceof Error ? error.message : "Could not create room");
    }
  };

  const joinRoom = async (name: string, code: string) => {
    const connection = connectionRef.current ?? new GameConnection();
    connectionRef.current = connection;
    setStatus("connecting");
    setError("");
    try {
      await connection.join(name, code);
      attach(connection);
      setStatus("connected");
    } catch (error) {
      setStatus("error");
      setError(error instanceof Error ? error.message : "Could not join room");
    }
  };

  return { connectionRef, createRoom, joinRoom };
}
