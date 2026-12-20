import { useEffect, useMemo, useRef, useState } from "react";
import { MazeScene } from "../../../game-renderer/scene/MazeScene";
import { ActionButtons } from "../../../input/ActionButtons";
import { InputController } from "../../../input/InputController";
import { MobileJoystick } from "../../../input/MobileJoystick";
import type { GameConnection } from "../../../networking/GameConnection";
import { StateInterpolator } from "../../../networking/StateInterpolator";
import type { HudPlayer, HudSnapshot } from "../../../networking/connectionTypes";
import { MatchHud } from "./MatchHud";
import { ReadyPanel } from "./ReadyPanel";

type Props = {
  snapshot: HudSnapshot;
  localPlayerId: string;
  connection: GameConnection | null;
};

export function GameScreen({ snapshot, localPlayerId, connection }: Props) {
  const input = useMemo(() => new InputController(), []);
  const interpolator = useMemo(() => new StateInterpolator(), []);
  const [renderPlayers, setRenderPlayers] = useState<HudPlayer[]>(snapshot.players);
  const keys = useRef({ up: false, down: false, left: false, right: false });

  useEffect(() => {
    interpolator.push(snapshot.players, performance.now());
  }, [interpolator, snapshot]);

  useEffect(() => {
    let frame = 0;
    const tick = () => {
      const now = performance.now();
      const sampled = snapshot.players.map((player) => interpolator.sample(player.id, now) ?? player);
      setRenderPlayers(sampled);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [interpolator, snapshot.players]);

  useEffect(() => {
    const send = () => {
      const move = input.consumeMove();
      connection?.sendInput(move.seq, move.dx, move.dy);
      const attack = input.consumeAttack();
      if (attack) connection?.sendAttack(attack);
    };
    const id = window.setInterval(send, 50);
    return () => window.clearInterval(id);
  }, [connection, input]);

  useEffect(() => {
    const applyKeys = () => {
      const dx = (keys.current.right ? 1 : 0) - (keys.current.left ? 1 : 0);
      const dy = (keys.current.down ? 1 : 0) - (keys.current.up ? 1 : 0);
      if (dx !== 0 || dy !== 0) input.setMove(dx, dy);
    };
    const down = (event: KeyboardEvent) => {
      if (event.key === "w" || event.key === "ArrowUp") keys.current.up = true;
      if (event.key === "s" || event.key === "ArrowDown") keys.current.down = true;
      if (event.key === "a" || event.key === "ArrowLeft") keys.current.left = true;
      if (event.key === "d" || event.key === "ArrowRight") keys.current.right = true;
      if (event.key === " ") input.queueAttack();
      applyKeys();
    };
    const up = (event: KeyboardEvent) => {
      if (event.key === "w" || event.key === "ArrowUp") keys.current.up = false;
      if (event.key === "s" || event.key === "ArrowDown") keys.current.down = false;
      if (event.key === "a" || event.key === "ArrowLeft") keys.current.left = false;
      if (event.key === "d" || event.key === "ArrowRight") keys.current.right = false;
      if (!keys.current.up && !keys.current.down && !keys.current.left && !keys.current.right) {
        input.setMove(0, 0);
      } else {
        applyKeys();
      }
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, [input]);

  const local = renderPlayers.find((player) => player.id === localPlayerId) ?? snapshot.players[0];
  const cameraTarget = local ? { x: local.x, y: local.y } : { x: 4, y: 4 };
  const playing = snapshot.phase === "PLAYING";

  return (
    <div className="game-screen">
      <MazeScene
        walls={snapshot.walls}
        players={renderPlayers}
        serverTime={snapshot.serverTime}
        cameraTarget={cameraTarget}
      />
      <MatchHud snapshot={snapshot} localPlayerId={localPlayerId} />
      {snapshot.phase === "LOBBY" ? (
        <ReadyPanel
          snapshot={snapshot}
          localPlayerId={localPlayerId}
          onReady={(ready) => connection?.sendReady(ready)}
        />
      ) : null}
      {playing ? (
        <div className="controls">
          <MobileJoystick onChange={(dx, dy) => input.setMove(dx, dy)} />
          <ActionButtons onAttack={() => input.queueAttack()} disabled={!local?.alive} />
        </div>
      ) : null}
    </div>
  );
}
