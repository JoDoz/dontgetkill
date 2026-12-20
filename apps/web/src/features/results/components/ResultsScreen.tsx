import type { HudSnapshot } from "../../../networking/connectionTypes";

type Props = {
  snapshot: HudSnapshot;
  localPlayerId: string;
  onRematch: () => void;
};

export function ResultsScreen({ snapshot, localPlayerId, onRematch }: Props) {
  const winner = snapshot.players.find((player) => player.id === snapshot.winnerId);
  const title = snapshot.draw ? "Draw" : winner?.id === localPlayerId ? "You survived" : `${winner?.name ?? "Someone"} wins`;

  return (
    <div className="results-overlay">
      <div className="ready-panel">
        <h2>{title}</h2>
        <p>{snapshot.resultReason || "Match over"}</p>
        <button className="primary" onClick={onRematch}>
          Rematch
        </button>
      </div>
    </div>
  );
}
