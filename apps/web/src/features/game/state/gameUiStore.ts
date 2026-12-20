import { create } from "zustand";
import type { ConnectionStatus, HudSnapshot } from "../../../networking/connectionTypes";

type GameUiState = {
  name: string;
  status: ConnectionStatus;
  error: string;
  snapshot: HudSnapshot | null;
  warningWallIds: string[];
  localPlayerId: string;
  setName: (name: string) => void;
  setStatus: (status: ConnectionStatus) => void;
  setError: (error: string) => void;
  setSnapshot: (snapshot: HudSnapshot | null) => void;
  setWarningWallIds: (ids: string[]) => void;
  setLocalPlayerId: (id: string) => void;
};

export const useGameUiStore = create<GameUiState>((set) => ({
  name: "Player",
  status: "idle",
  error: "",
  snapshot: null,
  warningWallIds: [],
  localPlayerId: "",
  setName: (name) => set({ name }),
  setStatus: (status) => set({ status }),
  setError: (error) => set({ error }),
  setSnapshot: (snapshot) => set({ snapshot }),
  setWarningWallIds: (warningWallIds) => set({ warningWallIds }),
  setLocalPlayerId: (localPlayerId) => set({ localPlayerId }),
}));
