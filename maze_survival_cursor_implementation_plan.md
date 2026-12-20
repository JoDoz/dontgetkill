# Maze Survival --- Cursor Implementation Plan

## 1. Project goal

Build the first visual implementation of the mobile-first multiplayer
maze game using the supplied reference screenshot as the art-direction
target.

The game is a portrait-oriented browser experience. Up to four players
enter from the four corners of a maze, navigate in real time, attack
opponents, and try to be the last survivor. The maze periodically
changes: selected walls warn players, move, and can eliminate a player
caught in their closing path.

**Important implementation order:** establish the playable game systems
first, then replace placeholder visuals with 3D assets. Do not make the
visual layer the source of truth for gameplay.

## 2. Product and gameplay requirements

### MVP match

-   Maximum players: 4.
-   One shared maze per match.
-   Four distinct corner spawn locations.
-   Players move simultaneously.
-   Players can attack and eliminate opponents.
-   Walls periodically change position or close passages.
-   Walls warn before moving.
-   A player caught in a wall's swept collision area is eliminated.
-   The last living player wins.
-   Support match start, active play, elimination, game over, and
    rematch.

### Mobile-first requirements

-   Portrait layout, designed around a 9:16 viewport.
-   Touch joystick for movement.
-   Large, thumb-accessible action buttons.
-   Camera follows the local player while keeping nearby maze corridors
    visible.
-   Responsive layout for different phone sizes and browser safe areas.
-   Must work in mobile Safari and Chrome.
-   Avoid requiring keyboard or mouse input.

## 3. Recommended technology

Use the existing project stack if one already exists. Do not replace
working infrastructure without a clear reason.

  -----------------------------------------------------------------------
  Layer                   Recommended technology  Responsibility
  ----------------------- ----------------------- -----------------------
  Frontend                React + TypeScript +    Mobile interface and
                          Vite                    client

  3D rendering            Three.js + React Three  Maze, characters,
                          Fiber                   camera, effects

  3D helpers              @react-three/drei       GLB loading, camera and
                                                  scene helpers

  Multiplayer             Colyseus over WebSocket Rooms and real-time
                                                  state synchronization

  Server                  Node.js + TypeScript    Authoritative game
                                                  simulation

  Client state            Zustand or existing     UI-only state and
                          state solution          presentation

  Asset format            GLB/glTF                Downloaded 3D models
                                                  and animations

  Optional physics        @react-three/rapier     Only if a later 3D
                                                  feature needs it
  -----------------------------------------------------------------------

For the first playable version, a 2D Canvas renderer is acceptable if
the 3D scene is not ready. Keep game rules independent of rendering so
the renderer can be upgraded without rewriting gameplay.

## 4. Architecture

Use an authoritative server. Clients send input; the server validates
it, advances the simulation, and broadcasts accepted state.

``` text
Mobile browser (React)
  ├── Touch input
  ├── Camera and rendering
  ├── HUD and match UI
  └── Colyseus client
          │ WebSocket
          ▼
Authoritative game server (Node.js)
  ├── Room lifecycle
  ├── Fixed-timestep game loop
  ├── Player movement
  ├── Collision detection
  ├── Combat and health
  ├── Maze state and wall mutation
  ├── Elimination and win condition
  └── State synchronization
```

The client must never be trusted to declare that a player hit another
player, died, or won. The server calculates and validates those
outcomes.

### Server simulation

-   Start with a target simulation rate of 30 ticks per second.
-   Use a fixed-timestep accumulator rather than assuming `setInterval`
    fires exactly on time.
-   Start with state snapshots around 15--20 times per second.
-   The browser may render at 60 FPS and interpolate between server
    snapshots.
-   Add client-side prediction for the local player's movement only
    after basic synchronization works.
-   Clamp and validate all client inputs.

## 5. Maze data model

Start with a grid-based maze. Use continuous world coordinates for
player positions so movement feels smooth, while the grid defines the
navigable corridors.

Represent each wall as a shared edge entity. Do not store neighboring
copies of the same wall independently, because that can create
inconsistent states.

Suggested types:

``` ts
type Cell = {
  x: number;
  y: number;
};

type WallEdge = {
  id: string;
  cellA: Cell;
  cellB: Cell;
  state: "OPEN" | "CLOSED" | "WARNING" | "MOVING";
  movable: boolean;
};

type Maze = {
  width: number;
  height: number;
  walls: WallEdge[];
  revision: number;
};
```

Requirements: - Every wall has a stable ID. - The server owns the maze
layout. - The client renders the server's maze state. - Neighboring
cells must agree about whether their shared edge is open or closed. -
Maze generation must guarantee valid spawn cells and initially reachable
corridors. - Keep maze generation deterministic for a match by storing
or broadcasting the generated layout/seed.

## 6. Player data model and movement

Suggested player type:

``` ts
type Player = {
  id: string;
  x: number;
  y: number;
  velocityX: number;
  velocityY: number;
  direction: number;
  health: number;
  alive: boolean;
  lastInputSequence: number;
};
```

Movement requirements: 1. Client reads joystick input. 2. Client sends
normalized directional input and a sequence number. 3. Server validates
the input and calculates movement using server delta time. 4. Server
checks the player's collision circle against maze walls and map
boundaries. 5. Server accepts the resulting position. 6. Server
broadcasts the state. 7. Client interpolates remote players for smooth
rendering.

Do not allow the client to send an arbitrary position as authoritative
state.

Start with simple circle-versus-wall collision. Use a small player
collision radius and test collisions against the wall segment or wall
collider. Prevent movement through closed walls and outside the maze.

## 7. Moving-wall mechanic

This is the game's signature mechanic. Implement it as a server-owned
state machine.

Suggested lifecycle:

``` text
OPEN
  ↓
WARNING
  ↓
MOVING / CLOSING
  ↓
CLOSED
  ↓
STABLE
```

Suggested initial timing (tune through playtesting): - Warning: 3
seconds. - Closing animation: 1 second. - Stable state: until a later
maze mutation.

Suggested type:

``` ts
type MovingWall = {
  id: string;
  from: { x: number; y: number };
  to: { x: number; y: number };
  state: "OPEN" | "WARNING" | "CLOSING" | "CLOSED";
  transitionStartTime: number;
  durationMs: number;
};
```

### Wall collision and crushing

-   Calculate the wall's position throughout its movement.
-   Check player collision against the wall's swept volume, not only its
    start and end positions.
-   If a living player's collision circle intersects the swept volume
    during closing, eliminate that player on the server.
-   Broadcast the elimination event and updated wall state.
-   Ensure clients animate the same transition using server timestamps
    or synchronized transition timing.

### Fairness and safety rules

-   Never move a wall into a spawn point during initial spawn
    protection.
-   Do not close all possible routes without an explicit endgame rule.
-   Give a clear visual warning before a wall moves.
-   Avoid generating impossible maze states.
-   Ensure at least one valid route exists for surviving players where
    the game rules require it.
-   Define what happens if a wall would crush multiple players in the
    same tick.
-   Define how the final-player scenario behaves when a wall is moving.

For the first prototype, use a small set of predefined wall mutations
rather than fully random wall movement. Validate each proposed mutation
before applying it.

## 8. Combat and elimination

Keep the first combat system simple: - One primary attack. - Defined
attack range or projectile travel. - Attack cooldown. - Server-side hit
validation. - Health and damage values. - Elimination when health
reaches zero. - Optional invulnerability window after spawning, if
needed.

The client sends an attack intent, not a claim that it hit a target. The
server checks range, line of sight if applicable, cooldown, and target
state.

Suggested message flow:

``` text
Client -> Server: ATTACK_INPUT
Server: validate cooldown and attack
Server: calculate hit / damage
Server -> Clients: PLAYER_DAMAGED or PLAYER_ELIMINATED
```

Do not implement several weapons until one complete attack loop works
reliably.

## 9. Multiplayer room and message protocol

Use one room per match, with a maximum of four players.

Suggested client-to-server messages: - `JOIN_ROOM` - `PLAYER_INPUT` -
`ATTACK_INPUT` - `READY` - `LEAVE_ROOM`

Suggested server-to-client events: - `ROOM_STATE` - `MATCH_COUNTDOWN` -
`MATCH_STARTED` - `PLAYER_STATE` - `WALL_WARNING` - `WALL_UPDATED` -
`PLAYER_DAMAGED` - `PLAYER_ELIMINATED` - `MATCH_OVER`

Prefer Colyseus state synchronization for frequently changing shared
state and explicit events for one-off events. Avoid sending a large
full-maze payload every frame. Send compact state changes or snapshots
as appropriate.

Handle: - Player disconnect. - Reconnection during a match. - Room
full. - Match already started. - Duplicate or stale input sequence
numbers. - Host/client refresh. - Server restart (a match may end; do
not pretend in-memory matches persist).

Keep active match state in memory initially. Add a database later for
accounts, stats, unlocks, and match history; it is not required for the
first playable prototype.

## 10. Rendering and visual direction

Use the supplied screenshot as the visual target:

-   Portrait 9:16 composition.
-   Top-down, slightly angled 3D camera.
-   Midnight blue background.
-   Rounded purple maze walls.
-   Small, cute, readable characters.
-   Purple trees, rocks, bushes, and decorative props near the edges and
    in selected pockets.
-   Glowing cyan portals.
-   Soft moonlight, subtle fog, and restrained shadows.

### Build the maze walls procedurally

Do not use downloaded maze wall models as the source of gameplay
geometry. Generate wall meshes from the server's grid/wall data.

Use rounded/beveled box geometry and reusable materials. Each wall mesh
must map to a stable wall ID so it can animate when its state changes.

### Player models

-   Load GLB/glTF characters.
-   Support player-specific colors or material variants.
-   Support idle and walking animations.
-   Interpolate positions from server snapshots.
-   Keep gameplay collision independent of the visual model.

### Environment assets

Use external assets for decorative elements, not for core collision
geometry.

Potential sources: - Kenney: https://kenney.nl/assets - Quaternius:
https://quaternius.com/ - Poly Pizza: https://poly.pizza/ - Sketchfab:
https://sketchfab.com/ - Mixamo: https://www.mixamo.com/

Check each asset's license before using it, especially for commercial
distribution. Download selected assets into the project; do not rely on
third-party asset URLs at runtime.

### Portals and visual effects

Create portal rings from Three.js geometry and use emissive materials or
a custom shader for cyan glow. Add simple particle or shader effects
only after the core scene runs smoothly on mobile.

### Camera

-   Portrait-aware perspective or orthographic camera.
-   Follow the local player.
-   Keep nearby corridors and threats visible.
-   Avoid excessive camera rotation or motion.
-   Test on actual phone-sized viewports.
-   Account for browser safe areas and UI overlays.

## 11. Maintainable project structure and module boundaries

**This is a mandatory architectural requirement, not an optional suggestion.** Organize code into focused subfolders by responsibility and feature. Do not put the whole game in one large component or one large `game.ts` file.

Adapt the exact paths to the existing repository, but preserve the separation between client, server, shared contracts, and assets. If the repository is already a monorepo, follow its conventions rather than creating a second competing structure.

```text
maze-survival/
├── apps/
│   ├── web/                         # Mobile browser client
│   │   ├── public/
│   │   │   └── assets/
│   │   │       ├── characters/
│   │   │       ├── environment/
│   │   │       ├── effects/
│   │   │       └── textures/
│   │   └── src/
│   │       ├── app/                 # App entry, routing, providers
│   │       ├── features/
│   │       │   ├── lobby/
│   │       │   │   ├── components/
│   │       │   │   ├── hooks/
│   │       │   │   └── index.ts
│   │       │   ├── game/
│   │       │   │   ├── components/  # Game screen and HUD
│   │       │   │   ├── hooks/
│   │       │   │   ├── state/       # Client presentation state only
│   │       │   │   └── index.ts
│   │       │   └── results/
│   │       │       ├── components/
│   │       │       └── index.ts
│   │       ├── game-renderer/
│   │       │   ├── scene/
│   │       │   │   ├── MazeScene.tsx
│   │       │   │   ├── MazeWalls.tsx
│   │       │   │   ├── Environment.tsx
│   │       │   │   └── Lighting.tsx
│   │       │   ├── players/
│   │       │   │   ├── PlayerModel.tsx
│   │       │   │   └── PlayerAnimations.ts
│   │       │   ├── camera/
│   │       │   │   └── GameCamera.tsx
│   │       │   ├── effects/
│   │       │   │   └── Portal.tsx
│   │       │   └── assets/
│   │       │       └── assetManifest.ts
│   │       ├── input/
│   │       │   ├── MobileJoystick.tsx
│   │       │   ├── ActionButtons.tsx
│   │       │   └── InputController.ts
│   │       ├── networking/
│   │       │   ├── GameConnection.ts
│   │       │   ├── StateInterpolator.ts
│   │       │   └── connectionTypes.ts
│   │       ├── ui/
│   │       │   ├── components/
│   │       │   └── styles/
│   │       └── utils/
│   │
│   └── server/                      # Authoritative multiplayer server
│       └── src/
│           ├── app/                 # Server bootstrap and configuration
│           ├── rooms/
│           │   ├── GameRoom.ts
│           │   └── RoomLifecycle.ts
│           ├── game/
│           │   ├── loop/
│           │   │   └── GameLoop.ts
│           │   ├── players/
│           │   │   ├── PlayerManager.ts
│           │   │   └── PlayerMovement.ts
│           │   ├── maze/
│           │   │   ├── MazeGenerator.ts
│           │   │   ├── MazeState.ts
│           │   │   ├── MazeMutation.ts
│           │   │   └── MazeValidation.ts
│           │   ├── collision/
│           │   │   ├── CollisionSystem.ts
│           │   │   └── SweptWallCollision.ts
│           │   ├── combat/
│           │   │   └── CombatSystem.ts
│           │   ├── match/
│           │   │   ├── MatchLifecycle.ts
│           │   │   └── WinCondition.ts
│           │   └── state/
│           │       └── GameState.ts
│           ├── networking/
│           │   ├── MessageHandler.ts
│           │   └── Validation.ts
│           ├── config/
│           └── utils/
│
├── packages/
│   └── shared/                      # Types and contracts used by both apps
│       └── src/
│           ├── types/
│           │   ├── player.ts
│           │   ├── maze.ts
│           │   └── match.ts
│           ├── protocol/
│           │   ├── clientMessages.ts
│           │   ├── serverMessages.ts
│           │   └── schemas.ts
│           ├── constants/
│           └── index.ts
│
├── docs/                            # Architecture decisions and game rules
│   ├── architecture.md
│   ├── game-rules.md
│   └── networking-protocol.md
├── package.json
└── README.md
```

### Folder and module rules

1. **One responsibility per module.** Movement, collision, combat, maze mutation, networking, rendering, and UI must remain separate modules.
2. **Keep server game rules independent of rendering.** Server code must not import React, Three.js, DOM APIs, or client components.
3. **Keep shared contracts framework-neutral.** The shared package may contain TypeScript types, constants, and message schemas, but must not depend on React, Three.js, or server-only packages.
4. **Keep UI separate from the renderer.** HUD, lobby, buttons, and menus belong in feature/UI folders. 3D scene components belong in `game-renderer`.
5. **Keep input separate from game rules.** The joystick produces input intent; it must not directly modify authoritative player position.
6. **Use feature folders for user-facing flows.** Lobby, active game, and results should not be mixed into one oversized screen component.
7. **Avoid circular dependencies.** Lower-level game modules must not import room orchestration or UI modules. Room orchestration can call game systems.
8. **Expose intentional public APIs.** Use `index.ts` barrel files selectively at feature/package boundaries; do not create barrels for every folder if they obscure dependencies.
9. **Keep files focused.** If a file starts handling multiple unrelated responsibilities or becomes difficult to navigate, split it into smaller modules. Do not split code into tiny files without a meaningful boundary.
10. **Centralize configuration.** Keep tick rates, movement speed, attack cooldowns, wall timings, and map dimensions in typed configuration/constants rather than scattering magic numbers.
11. **Validate network input at the boundary.** Parse and validate messages in the networking layer before calling game systems.
12. **Document non-obvious decisions.** Add short comments for tricky collision, wall-transition, synchronization, and timing logic; avoid comments that merely repeat the code.

### Dependency direction

Use this general dependency direction:

```text
web UI / input / renderer  ──> shared contracts
server rooms / networking  ──> server game systems ──> shared contracts
```

The server must never depend on the web client. The shared package must never depend on either application.

### Naming conventions
- React components: PascalCase, e.g. `MazeScene.tsx`.
- Hooks: `use` prefix, e.g. `useGameConnection.ts`.
- Non-React modules: descriptive PascalCase or camelCase consistently with the existing project.
- Types: descriptive names, e.g. `MovingWall`, `PlayerInput`.
- Tests: colocate as `*.test.ts` or use the repository's existing test convention.
- Avoid vague names such as `helpers.ts`, `misc.ts`, or `common.ts` when a more specific name is possible.

### Testing structure
Keep tests close to the module they cover or in a clearly named `__tests__` folder:
- `maze/MazeMutation.test.ts`
- `collision/SweptWallCollision.test.ts`
- `players/PlayerMovement.test.ts`
- `combat/CombatSystem.test.ts`
- `rooms/GameRoom.test.ts`

Test deterministic game rules independently of React and the 3D renderer.

## 12. Development milestones

### Phase 0 --- Repository inspection

-   Inspect the existing repository, scripts, dependencies, and current
    application.
-   Identify existing game logic and networking before changing
    anything.
-   Preserve working code and established conventions.
-   Report the current architecture and propose the smallest
    implementation path.

### Phase 1 --- Single-player maze foundation

-   Generate a grid maze.
-   Define four corner spawn positions.
-   Render a simple 2D or 3D placeholder maze.
-   Implement touch joystick.
-   Implement smooth movement and wall collision.

Acceptance criteria: one player can navigate the maze on a mobile
browser without crossing closed walls.

### Phase 2 --- Four-player real-time room

-   Add the server room and WebSocket connection.
-   Allow up to four clients to join.
-   Assign each player a distinct spawn.
-   Synchronize positions and player presence.
-   Handle disconnect and room-full cases.

Acceptance criteria: four separate phones can join the same room and see
one another move in real time.

### Phase 3 --- Combat

-   Implement one attack.
-   Add cooldown and server-side validation.
-   Add health and elimination.
-   Declare the last surviving player the winner.

Acceptance criteria: four players can play a complete elimination match.

### Phase 4 --- Dynamic maze

-   Add wall warning state.
-   Animate wall movement.
-   Add swept collision and crushing.
-   Add deterministic wall mutation patterns.
-   Validate connectivity and fairness.

Acceptance criteria: all clients see the same wall transitions and the
server consistently eliminates players caught by closing walls.

### Phase 5 --- Match experience

-   Lobby and ready-up.
-   Countdown.
-   Match timer.
-   Elimination UI and spectator state.
-   Game-over screen and rematch.
-   Reconnection behavior.

Acceptance criteria: players can start, finish, and restart a match
without manual server intervention.

### Phase 6 --- 3D visual polish

-   Replace placeholders with the final 3D maze scene.
-   Add character models and animations.
-   Add decorative environment assets.
-   Add portals, lighting, shadows, and effects.
-   Optimize mobile rendering and asset loading.

Acceptance criteria: the game retains responsive controls and stable
performance on representative mobile devices.

## 13. Testing requirements

Test on at least: - iPhone Safari. - Android Chrome. - Desktop browser
for development and debugging.

Functional tests: - Four players join and receive unique spawn points. -
Movement cannot pass through closed walls. - Two clients see consistent
player positions. - Attacks are validated by the server. - A player
cannot attack after elimination. - Wall warnings arrive before
movement. - Swept collision catches a player crossing a moving wall. -
Wall mutation cannot create invalid wall state. - Winner is declared
once, even if multiple events occur in the same tick. - Disconnects do
not leave a permanently active player. - A rematch resets player and
maze state correctly.

Performance checks: - Measure client frame rate on real phones. -
Measure server tick duration and event-loop delay. - Limit snapshot
frequency and payload size. - Reuse geometries and materials. - Use
instancing for repeated decorative props. - Compress GLB assets and
textures. - Avoid expensive real-time shadows on every object.

## 14. Cursor execution instructions

Before coding: 1. Inspect the repository and summarize its existing
structure. 2. Identify existing frontend, backend, networking, and
game-state code. 3. Confirm whether React, TypeScript, Vite, and a
server already exist. 4. Reuse existing infrastructure where possible.
5. List any assumptions or blockers.

Then implement incrementally, in this order: 1. Maze data model and
renderer. 2. Single-player mobile movement. 3. Server room and
four-player synchronization. 4. Combat and elimination. 5. Moving-wall
state machine and crushing collision. 6. Match lifecycle. 7. 3D asset
integration and visual polish.

After each milestone: - Run type checking. - Run available tests. - Run
the app and verify the feature. - Fix regressions before proceeding. -
Summarize changed files and how to test the milestone.

Do not implement all phases in one giant change. Keep commits or changes
small and reviewable.

## 15. Definition of a successful base case

The base case is complete when four people using separate mobile
browsers can:

1.  Open the game and join the same room.
2.  Spawn at the four maze corners.
3.  Move smoothly using touch controls.
4.  See the other players move in real time.
5.  Navigate a shared maze with correct collision.
6.  Attack and eliminate other players.
7.  See the same walls warn and move.
8.  Be eliminated if caught in a closing wall.
9.  Finish with one winner.
10. Start another match.

The visual design can initially use simple colored shapes. The core
requirement is that the game is genuinely playable and synchronized
before final 3D art is introduced.
