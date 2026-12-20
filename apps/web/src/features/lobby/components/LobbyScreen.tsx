import { useState } from "react";
import { useGameUiStore } from "../../game/state/gameUiStore";

type Props = {
  onCreate: () => void;
  onJoin: (code: string) => void;
};

export function LobbyScreen({ onCreate, onJoin }: Props) {
  const name = useGameUiStore((s) => s.name);
  const setName = useGameUiStore((s) => s.setName);
  const status = useGameUiStore((s) => s.status);
  const error = useGameUiStore((s) => s.error);
  const [code, setCode] = useState("");

  return (
    <div className="panel-screen safe-pad">
      <p className="eyebrow">4-player maze survival</p>
      <h1>Don't Get Killed</h1>
      <p className="lede">Join a room, spawn in a corner, and be the last one standing when the walls start moving.</p>
      <label>
        Name
        <input value={name} maxLength={16} onChange={(event) => setName(event.target.value)} />
      </label>
      <button className="primary" disabled={status === "connecting"} onClick={onCreate}>
        Create room
      </button>
      <div className="join-row">
        <input
          placeholder="Room code"
          value={code}
          onChange={(event) => setCode(event.target.value)}
        />
        <button disabled={status === "connecting" || code.trim().length === 0} onClick={() => onJoin(code)}>
          Join
        </button>
      </div>
      {error ? <p className="error">{error}</p> : null}
    </div>
  );
}
