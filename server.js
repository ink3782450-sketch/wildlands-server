
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: "*" }
});

app.get("/", (req, res) => {
  res.send("WILDLANDS SERVER ONLINE");
});

const worlds = {
  normal: { players: {} },
  infinite: { players: {} }
};

io.on("connection", (socket) => {
  let currentWorld = null;

  socket.on("joinWorld", (mode) => {
    if (!worlds[mode]) return;

    if (currentWorld) {
      socket.leave(currentWorld);
      delete worlds[currentWorld].players[socket.id];
    }

    currentWorld = mode;
    socket.join(mode);

    worlds[mode].players[socket.id] = {
      id: socket.id
    };

    socket.emit("worldState", worlds[mode]);
    socket.to(mode).emit("playerJoined", {
      id: socket.id
    });
  });

  socket.on("gameData", (data) => {
    if (!currentWorld || !data || typeof data !== "object") return;
    socket.to(currentWorld).emit("gameData", {
      id: socket.id,
      data
    });
  });

  socket.on("disconnect", () => {
    if (!currentWorld) return;

    delete worlds[currentWorld].players[socket.id];

    socket.to(currentWorld).emit("playerLeft", {
      id: socket.id
    });
  });
});

const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {
  console.log("WILDLANDS server started on port " + PORT);
});