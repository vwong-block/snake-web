const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const scoreEl = document.getElementById("score");

const tile = 20;
const tiles = canvas.width / tile;

let snake, dir, nextDir, food, score, gameOver, speed, lastTime, acc;

function reset() {
  snake = [{ x: 10, y: 10 }];
  dir = { x: 1, y: 0 };
  nextDir = { x: 1, y: 0 };
  food = spawnFood();
  score = 0;
  gameOver = false;
  speed = 8; // moves per second
  lastTime = 0;
  acc = 0;
  scoreEl.textContent = score;
}

function spawnFood() {
  while (true) {
    const f = {
      x: Math.floor(Math.random() * tiles),
      y: Math.floor(Math.random() * tiles),
    };
    if (!snake || !snake.some(s => s.x === f.x && s.y === f.y)) return f;
  }
}

function step() {
  if (gameOver) return;

  // Apply queued direction only at step boundaries.
  dir = nextDir;

  const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };

  // Wall collision
  if (head.x < 0 || head.x >= tiles || head.y < 0 || head.y >= tiles) {
    gameOver = true;
    return;
  }

  // Self collision
  if (snake.some(s => s.x === head.x && s.y === head.y)) {
    gameOver = true;
    return;
  }

  snake.unshift(head);

  if (head.x === food.x && head.y === food.y) {
    score += 10;
    scoreEl.textContent = score;
    food = spawnFood();
    speed = Math.min(14, speed + 0.2);
  } else {
    snake.pop();
  }
}

function drawGrid() {
  ctx.strokeStyle = "#2a2a2a";
  ctx.lineWidth = 1;
  for (let i = 0; i <= tiles; i++) {
    const p = i * tile;
    ctx.beginPath();
    ctx.moveTo(p, 0); ctx.lineTo(p, canvas.height); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, p); ctx.lineTo(canvas.width, p); ctx.stroke();
  }
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  drawGrid();

  // Food
  ctx.fillStyle = "#ff5a5f";
  ctx.fillRect(food.x * tile, food.y * tile, tile, tile);

  // Snake
  ctx.fillStyle = "#44d17a";
  for (const s of snake) {
    ctx.fillRect(s.x * tile, s.y * tile, tile, tile);
  }

  if (gameOver) {
    ctx.fillStyle = "rgba(0,0,0,0.55)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#fff";
    ctx.textAlign = "center";
    ctx.font = "bold 28px monospace";
    ctx.fillText("Game Over", canvas.width / 2, canvas.height / 2 - 10);
    ctx.font = "16px monospace";
    ctx.fillText("Press Space to restart", canvas.width / 2, canvas.height / 2 + 22);
  }
}

function loop(ts) {
  if (!lastTime) lastTime = ts;
  const dt = (ts - lastTime) / 1000;
  lastTime = ts;
  acc += dt;

  const stepTime = 1 / speed;
  while (acc >= stepTime) {
    step();
    acc -= stepTime;
  }

  draw();
  requestAnimationFrame(loop);
}

window.addEventListener("keydown", (e) => {
  const k = e.key;
  if (k === "ArrowUp" && dir.y !== 1) nextDir = { x: 0, y: -1 };
  else if (k === "ArrowDown" && dir.y !== -1) nextDir = { x: 0, y: 1 };
  else if (k === "ArrowLeft" && dir.x !== 1) nextDir = { x: -1, y: 0 };
  else if (k === "ArrowRight" && dir.x !== -1) nextDir = { x: 1, y: 0 };
  else if (k === " " && gameOver) reset();
});

reset();
requestAnimationFrame(loop);
