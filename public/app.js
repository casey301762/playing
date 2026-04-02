const socket = io();

let playerId = null;
let roomCode = null;
let amHost = false;
let roomState = null;

const el = {
  setup: document.getElementById("setup"),
  game: document.getElementById("game"),
  name: document.getElementById("name"),
  target: document.getElementById("target"),
  region: document.getElementById("region"),
  roomCode: document.getElementById("roomCode"),
  create: document.getElementById("create"),
  join: document.getElementById("join"),
  error: document.getElementById("error"),
  roomTitle: document.getElementById("roomTitle"),
  panel: document.getElementById("panel"),
  board: document.getElementById("board"),
  claims: document.getElementById("claims"),
  startBtn: document.getElementById("startBtn"),
  newGameBtn: document.getElementById("newGameBtn"),
};

function me() {
  return roomState?.players?.find((p) => p.id === playerId);
}

function renderPanel() {
  if (!roomState) return;
  const scoreboard = roomState.players
    .map((p) => `${p.name}: ${p.score} pts (${p.skipsLeft} skips)`)
    .join(" • ");

  el.panel.innerHTML = `
    <div class="stat"><strong>Room Code:</strong> ${roomState.code}</div>
    <div class="stat"><strong>Target:</strong> ${roomState.targetScore}</div>
    <div class="stat"><strong>Region:</strong> ${roomState.region}</div>
    <div class="stat"><strong>Scores:</strong> ${scoreboard}</div>
  `;
}

function renderBoard() {
  const player = me();
  el.board.innerHTML = "";

  if (!player || !player.board?.length) {
    el.board.innerHTML = "<p>Waiting for game to start...</p>";
    return;
  }

  player.board.forEach((item, i) => {
    const tile = document.createElement("article");
    tile.className = "tile";
    tile.innerHTML = `
      <div class="tile-title">${item.icon} ${item.label}</div>
      <div class="tile-actions">
        <button data-action="claim" data-index="${i}">Found</button>
        <button data-action="skip" data-index="${i}">Skip</button>
      </div>
    `;
    el.board.appendChild(tile);
  });

  const skipButtons = el.board.querySelectorAll('button[data-action="skip"]');
  const disableSkips = player.skipsLeft <= 0 || roomState.status !== "playing";
  skipButtons.forEach((btn) => {
    btn.disabled = disableSkips;
  });

  const claimButtons = el.board.querySelectorAll('button[data-action="claim"]');
  claimButtons.forEach((btn) => {
    btn.disabled = roomState.status !== "playing";
  });
}

function renderClaims() {
  if (!roomState) return;
  const canConfirm = (claim) => claim.playerId !== playerId;

  if (!roomState.pendingClaims.length) {
    el.claims.innerHTML = "<p>No claims waiting for confirmation.</p>";
    return;
  }

  el.claims.innerHTML = roomState.pendingClaims
    .map((claim) => `
      <div class="claim">
        <div><strong>${claim.claimedBy}</strong> found <strong>${claim.item.icon} ${claim.item.label}</strong></div>
        ${canConfirm(claim) ? `<button data-claim-id="${claim.id}">Confirm</button>` : `<small>Waiting for another player to confirm...</small>`}
      </div>
    `)
    .join("");
}

function renderWinState() {
  if (!roomState) return;
  if (roomState.status === "finished" && roomState.winner) {
    alert(`🏆 ${roomState.winner} wins!`);
    el.newGameBtn.classList.remove("hidden");
  }
}

function render() {
  renderPanel();
  renderBoard();
  renderClaims();

  el.startBtn.style.display = amHost && roomState?.status === "lobby" ? "inline-block" : "none";
  el.newGameBtn.style.display = amHost && roomState?.status === "finished" ? "inline-block" : "none";

  renderWinState();
}

el.create.addEventListener("click", () => {
  socket.emit("create-room", {
    name: el.name.value.trim() || "Guest",
    targetScore: Number(el.target.value || 10),
    region: el.region.value,
  });
});

el.join.addEventListener("click", () => {
  socket.emit("join-room", {
    code: el.roomCode.value.trim().toUpperCase(),
    name: el.name.value.trim() || "Guest",
  });
});

el.startBtn.addEventListener("click", () => {
  socket.emit("start-game", { code: roomCode });
});

el.newGameBtn.addEventListener("click", () => {
  socket.emit("new-game", { code: roomCode });
});

el.board.addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;
  const tileIndex = Number(btn.dataset.index);
  if (btn.dataset.action === "claim") {
    socket.emit("claim-item", { code: roomCode, tileIndex });
  } else if (btn.dataset.action === "skip") {
    socket.emit("skip-item", { code: roomCode, tileIndex });
  }
});

el.claims.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-claim-id]");
  if (!btn) return;
  socket.emit("confirm-claim", { code: roomCode, claimId: btn.dataset.claimId });
});

socket.on("joined", ({ roomCode: code, playerId: pid, host }) => {
  roomCode = code;
  playerId = pid;
  amHost = host;
  el.setup.classList.add("hidden");
  el.game.classList.remove("hidden");
  el.roomTitle.textContent = `Room ${roomCode}`;
  el.error.textContent = "";
});

socket.on("room-state", (state) => {
  const wasFinished = roomState?.status === "finished";
  roomState = state;
  render();
  if (roomState.status === "finished" && !wasFinished) {
    renderWinState();
  }
});

socket.on("error-msg", (msg) => {
  el.error.textContent = msg;
});
