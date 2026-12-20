import { defineRoom, defineServer } from "colyseus";
import { ROOM_NAME } from "@maze/shared";
import { SERVER_CONFIG } from "../config";
import { GameRoom } from "../rooms/GameRoom";

const server = defineServer({
  rooms: {
    [ROOM_NAME]: defineRoom(GameRoom),
  },
  express: (app) => {
    app.get("/health", (_req: unknown, res: { json: (body: unknown) => void }) => {
      res.json({ ok: true });
    });
  },
});

server.listen(SERVER_CONFIG.port).then(() => {
  console.log(`Maze Survival server listening on ${SERVER_CONFIG.host}:${SERVER_CONFIG.port}`);
});
