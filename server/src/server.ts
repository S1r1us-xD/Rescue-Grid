import http from "http";
import { Server } from "socket.io";
import { createApp } from "./app";
import { config } from "./config";
import { setIO } from "./sockets/io";
import { findManyRequests } from "./db/repositories";
import "./db"; // ensures schema is initialized before the server accepts connections

const app = createApp();
const httpServer = http.createServer(app);

const io = new Server(httpServer, {
  cors: {
    origin: config.frontendUrl,
    credentials: true,
  },
});
setIO(io);

io.on("connection", (socket) => {
  // Section 20: on reconnect, the client should request a fresh snapshot
  // rather than trusting local state may have missed events while
  // disconnected.
  socket.on("request:snapshot", async () => {
    try {
      const rows = findManyRequests({ statusNot: "duplicate" }, { limit: 200 });
      socket.emit("request:snapshot", rows);
    } catch (err) {
      console.error("snapshot error", err);
    }
  });
});

httpServer.listen(config.port, () => {
  // eslint-disable-next-line no-console
  console.log(`RescueGrid API + realtime layer listening on port ${config.port}`);
});
