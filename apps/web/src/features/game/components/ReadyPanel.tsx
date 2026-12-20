import type { HudSnapshot } from "../../../networking/connectionTypes";

type Props = {
  snapshot: HudSnapshot;
  localPlayerId: string;
  onReady: (ready: boolean) => void;
};

export function ReadyPanel({ snapshot, localPlayerId, onReady }: Props) {
  const local = snapshot.players.find((player) => player.id === localPlayerId);
  return (
    <div className="ready-panel">
      <h2>Lobby</h2>
      <p>Share room code <strong>{snapshot.roomCode}</strong></p>
      <ul>
        {snapshot.players.map((player) => (
          <li key={player.id}>
            {player.name} {player.ready ? "ready" : "waiting"}
          </li>
        ))}
      </ul>
      <button className="primary" onClick={() => onReady(!local?.ready)}>
        {local?.ready ? "Unready" : "Ready"}
      </button>
    </div>
  );
}
