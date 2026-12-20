# Architecture

Maze Survival is a mobile-first multiplayer game with an authoritative Node.js server and a React client.

- `apps/web` renders the maze, collects touch input, and interpolates snapshots.
- `apps/server` owns movement, collision, combat, wall mutation, and win conditions.
- `packages/shared` holds framework-neutral types, constants, and collision math.

Clients send input intent. The server validates sequence numbers, simulates at 30 ticks per second, and synchronizes compact Colyseus state at 20 patches per second.

Gameplay geometry comes from the shared grid/wall model. Three.js meshes are generated from that state and are never the source of truth.
