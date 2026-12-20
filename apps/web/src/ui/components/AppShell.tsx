import { LobbyScreen } from "../../features/lobby";
import { GameScreen } from "../../features/game";
import { ResultsScreen } from "../../features/results";
import { useGameConnection } from "../../features/game/hooks/useGameConnection";
import { useGameUiStore } from "../../features/game/state/gameUiStore";

export function AppShell() {
  const name = useGameUiStore((s) => s.name);
  const snapshot = useGameUiStore((s) => s.snapshot);
  const localPlayerId = useGameUiStore((s) => s.localPlayerId);
  const { connectionRef, createRoom, joinRoom } = useGameConnection();

  return (
    <div className="app-root">
      <div className="phone-frame">
        {!snapshot ? (
          <LobbyScreen onCreate={() => void createRoom(name)} onJoin={(code) => void joinRoom(name, code)} />
        ) : (
          <>
            <GameScreen snapshot={snapshot} localPlayerId={localPlayerId} connection={connectionRef.current} />
            {snapshot.phase === "GAME_OVER" ? (
              <ResultsScreen
                snapshot={snapshot}
                localPlayerId={localPlayerId}
                onRematch={() => connectionRef.current?.sendRematch()}
              />
            ) : null}
          </>
        )}
      </div>
    </div>
  );
}
