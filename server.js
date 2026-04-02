const path = require("path");
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const {
  REGIONS,
  filterPoolByRegion,
  generateBoard,
  generateRoomCode,
  randomItem,
} = require("./gameLogic");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const PORT = process.env.PORT || 3000;
const rooms = new Map();

app.use(express.static(path.join(__dirname, "public")));

function getPublicRoomState(room) {
  const players = Object.values(room.players).map((p) => ({
    id: p.id,
    name: p.name,
    score: p.score,
    skipsLeft: p.skipsLeft,
    board: p.board,
  }));
  return {
    code: room.code,
    targetScore: room.targetScore,
    region: room.region,
    status: room.status,
    winner: room.winner,
    pendingClaims: room.pendingClaims,
    players,
  };
}

function emitRoomState(roomCode) {
  const room = rooms.get(roomCode);
  if (!room) return;
  io.to(roomCode).emit("room-state", getPublicRoomState(room));
}

function setupPlayerBoard(room, playerId) {
  const pool = filterPoolByRegion(room.region);
  room.players[playerId].board = generateBoard(pool, 16);
}

function resetGame(room) {
  room.status = "playing";
  room.winner = null;
  room.pendingClaims = [];
  Object.values(room.players).forEach((player) => {
    player.score = 0;
    player.skipsLeft = 3;
    setupPlayerBoard(room, player.id);
  });
}

io.on("connection", (socket) => {
  socket.on("create-room", ({ name, targetScore, region }) => {
    let code = generateRoomCode();
    while (rooms.has(code)) code = generateRoomCode();

    const room = {
      code,
      hostId: socket.id,
      targetScore: Number(targetScore) || 10,
      region: REGIONS[region] ? region : "all",
      status: "lobby",
      winner: null,
      pendingClaims: [],
      players: {},
    };

    room.players[socket.id] = {
      id: socket.id,
      name: name || "Player",
      score: 0,
      skipsLeft: 3,
      board: [],
    };

    rooms.set(code, room);
    socket.join(code);
    socket.emit("joined", { roomCode: code, playerId: socket.id, host: true });
    emitRoomState(code);
  });

  socket.on("join-room", ({ code, name }) => {
    const room = rooms.get(String(code || "").toUpperCase());
    if (!room) {
      socket.emit("error-msg", "Room code not found.");
      return;
    }

    room.players[socket.id] = {
      id: socket.id,
      name: name || "Player",
      score: 0,
      skipsLeft: 3,
      board: room.status === "playing" ? generateBoard(filterPoolByRegion(room.region), 16) : [],
    };

    socket.join(room.code);
    socket.emit("joined", { roomCode: room.code, playerId: socket.id, host: false });
    emitRoomState(room.code);
  });

  socket.on("start-game", ({ code }) => {
    const room = rooms.get(code);
    if (!room || room.hostId !== socket.id) return;
    resetGame(room);
    emitRoomState(code);
  });

  socket.on("claim-item", ({ code, tileIndex }) => {
    const room = rooms.get(code);
    if (!room || room.status !== "playing") return;
    const player = room.players[socket.id];
    if (!player || tileIndex < 0 || tileIndex >= 16) return;

    const item = player.board[tileIndex];
    if (!item) return;

    const existing = room.pendingClaims.find((c) => c.playerId === socket.id && c.tileIndex === tileIndex);
    if (existing) return;

    room.pendingClaims.push({
      id: `${Date.now()}-${Math.random()}`,
      playerId: socket.id,
      tileIndex,
      item,
      claimedBy: player.name,
    });
    emitRoomState(code);
  });

  socket.on("confirm-claim", ({ code, claimId }) => {
    const room = rooms.get(code);
    if (!room || room.status !== "playing") return;

    const claim = room.pendingClaims.find((c) => c.id === claimId);
    if (!claim || claim.playerId === socket.id) return;

    const claimant = room.players[claim.playerId];
    if (!claimant) return;

    claimant.score += 1;
    const pool = filterPoolByRegion(room.region);
    claimant.board[claim.tileIndex] = randomItem(pool);

    room.pendingClaims = room.pendingClaims.filter((c) => c.id !== claimId);

    if (claimant.score >= room.targetScore) {
      room.status = "finished";
      room.winner = claimant.name;
      room.pendingClaims = [];
    }

    emitRoomState(code);
  });

  socket.on("skip-item", ({ code, tileIndex }) => {
    const room = rooms.get(code);
    if (!room || room.status !== "playing") return;

    const player = room.players[socket.id];
    if (!player || player.skipsLeft <= 0 || tileIndex < 0 || tileIndex >= 16) return;

    player.skipsLeft -= 1;
    const pool = filterPoolByRegion(room.region);
    player.board[tileIndex] = randomItem(pool);

    room.pendingClaims = room.pendingClaims.filter((c) => !(c.playerId === socket.id && c.tileIndex === tileIndex));

    emitRoomState(code);
  });

  socket.on("new-game", ({ code }) => {
    const room = rooms.get(code);
    if (!room || room.hostId !== socket.id) return;
    resetGame(room);
    emitRoomState(code);
  });

  socket.on("disconnect", () => {
    for (const [code, room] of rooms.entries()) {
      if (!room.players[socket.id]) continue;

      delete room.players[socket.id];
      room.pendingClaims = room.pendingClaims.filter((claim) => claim.playerId !== socket.id);

      if (Object.keys(room.players).length === 0) {
        rooms.delete(code);
      } else {
        if (room.hostId === socket.id) {
          room.hostId = Object.keys(room.players)[0];
        }
        emitRoomState(code);
      }
      break;
    }
  });
});

server.listen(PORT, () => {
  console.log(`Road Trip game running on http://localhost:${PORT}`);
});
