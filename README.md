# Maze Survival

Portrait-oriented multiplayer maze game. Up to four players spawn in the corners, fight, and survive moving walls.

## Requirements

- Node.js 20+
- npm

## Setup

```bash
nvm use
npm install
npm run dev
```

- Client: http://localhost:5173
- Server: http://localhost:2567

Open the client, create a room, then join from another browser or phone on the same network with the room code.

## Scripts

- `npm run dev` — start server and client
- `npm test` — run shared and server tests
- `npm run typecheck` — TypeScript checks

## Project layout

- `apps/web` — React + Three.js client
- `apps/server` — authoritative Colyseus server
- `packages/shared` — types, constants, maze math
- `docs` — architecture, rules, protocol

On phones, use the on-screen joystick and Attack button. Desktop can also use WASD and Space.
