# Networking protocol

Room name: `maze_survival`

## Client to server

- `PLAYER_INPUT` `{ seq, dx, dy }`
- `ATTACK_INPUT` `{ seq }`
- `READY` `{ ready }`
- `REMATCH` `{}`

## Server to client

Frequent state is synchronized through Colyseus schema: players, walls, phase, timers, and maze revision.

One-off events:

- `MATCH_COUNTDOWN`
- `MATCH_STARTED`
- `WALL_WARNING`
- `WALL_UPDATED`
- `PLAYER_DAMAGED`
- `PLAYER_ELIMINATED`
- `MATCH_OVER`

Stale or duplicate sequence numbers are ignored. Disconnects keep a seat for 20 seconds, then eliminate the player if a match is active.
