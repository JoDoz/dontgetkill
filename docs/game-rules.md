# Game rules

- Up to four players spawn in the four maze corners.
- Players move with a virtual joystick and attack with one melee strike.
- Attacks are range, facing, cooldown, spawn-protection, and line-of-sight checked on the server.
- A player is eliminated at 0 health or when a closing wall overlaps their collision circle.
- If several players are crushed in the same tick, all of them are eliminated before the winner is evaluated.
- The last living player wins. If every remaining player dies in the same tick, the match is a draw.
- A solo practice match ends when the player dies or the timer expires.
- Walls warn for 3 seconds, then close or open over 1 second.
- Mutations are chosen from a seeded queue and rejected if they would disconnect the maze or living players.
- Spawn-adjacent walls do not mutate during the initial protection window.
