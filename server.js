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
  normal: { players: {}, buildings: [] },
  infinite: { players: {}, buildings: [] }
};

io.on("connection", (socket) => {
  let currentWorld = null;

  socket.on("joinWorld", (mode) => {
    if (!worlds[mode]) return;

    currentWorld = mode;
    socket.join(mode);

    socket.emit("worldState", worlds[mode]);

    socket.to(mode).emit("playerJoined", {
      id: socket.id
    });
  });

  socket.on("playerMove", (data) => {
    if (!currentWorld) return;

    socket.to(currentWorld).emit("playerMoved", {
      id: socket.id,
      position: data
    });
  });

  socket.on("disconnect", () => {
    if (currentWorld) {
      socket.to(currentWorld).emit("playerLeft", {
        id: socket.id
      });
    }
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log("WILDLANDS server started on port " + PORT);
});