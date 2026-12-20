import { PLAYER_COLORS } from "@maze/shared";
import type { HudSnapshot } from "../../../networking/connectionTypes";

type Props = {
  snapshot: HudSnapshot;
  localPlayerId: string;
};

export function MatchHud({ snapshot, localPlayerId }: Props) {
  const local = snapshot.players.find((player) => player.id === localPlayerId);
  const remaining = Math.max(0, Math.ceil((snapshot.matchEndsAt - snapshot.serverTime) / 1000));
  const countdown = Math.max(0, Math.ceil((snapshot.countdownEndsAt - snapshot.serverTime) / 1000));
  const warning = snapshot.walls.some((wall) => wall.state === "WARNING");

  return (
    <div className="hud safe-pad">
      <div className="hud-top">
        <div>
          <strong>Room {snapshot.roomCode}</strong>
          <div className="muted">{snapshot.phase}</div>
        </div>
        <div className="timer">{snapshot.phase === "COUNTDOWN" ? countdown : remaining}s</div>
      </div>
      {warning ? <div className="warning-banner">Walls are about to move</div> : null}
      {snapshot.phase === "COUNTDOWN" ? <div className="countdown">{countdown}</div> : null}
      <div className="player-pips">
        {snapshot.players.map((player) => (
          <div key={player.id} className={`pip ${player.alive ? "" : "dead"}`}>
            <span style={{ background: PLAYER_COLORS[player.colorIndex] }} />
            {player.name}
            {player.id === localPlayerId ? " (you)" : ""}
            <em>{Math.round(player.health)}</em>
          </div>
        ))}
      </div>
      {local && !local.alive ? <div className="spectator">Eliminated — spectating</div> : null}
    </div>
  );
}
