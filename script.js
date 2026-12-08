const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const scoreText = document.getElementById("score");
const livesText = document.getElementById("lives");

const player = {
  x: 160,
  y: 445,
  width: 80,
  height: 25,
  speed: 6
};

let objects = [];
let score = 0;
let lives = 3;
let running = false;
let animationId = null;
let spawnTimer = 0;
let frame = 0;
let keys = {};
let touchDirection = 0;

function resetGame() {
  if (animationId !== null) {
    cancelAnimationFrame(animationId);
  }

  player.x = 160;
  objects = [];
  score = 0;
  lives = 3;
  spawnTimer = 0;
  frame = 0;
  running = true;

  scoreText.textContent = score;
  livesText.textContent = lives;

  animationId = requestAnimationFrame(gameLoop);
}

function drawPlayer() {
  // Keranjang
  ctx.fillStyle = "#f59e0b";
  ctx.beginPath();
  ctx.moveTo(player.x, player.y);
  ctx.lineTo(player.x + player.width, player.y);
  ctx.lineTo(player.x + player.width - 10, player.y + player.height);
  ctx.lineTo(player.x + 10, player.y + player.height);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = "#fde68a";
  ctx.lineWidth = 3;
  ctx.stroke();
}

function createObject() {
  const colors = ["#f87171", "#4ade80", "#facc15", "#c084fc"];

  objects.push({
    x: Math.random() * (canvas.width - 30),
    y: -30,
    size: 24,
    speed: 2 + Math.random() * 2 + score * 0.025,
    color: colors[Math.floor(Math.random() * colors.length)]
  });
}

function drawObject(obj) {
  ctx.fillStyle = obj.color;
  ctx.beginPath();
  ctx.arc(
    obj.x + obj.size / 2,
    obj.y + obj.size / 2,
    obj.size / 2,
    0,
    Math.PI * 2
  );
  ctx.fill();

  ctx.fillStyle = "white";
  ctx.font = "15px Arial";
  ctx.textAlign = "center";
  ctx.fillText("★", obj.x + obj.size / 2, obj.y + 17);
}

function updatePlayer() {
  if (keys["ArrowLeft"] || keys["a"] || touchDirection === -1) {
    player.x -= player.speed;
  }

  if (keys["ArrowRight"] || keys["d"] || touchDirection === 1) {
    player.x += player.speed;
  }

  player.x = Math.max(
    0,
    Math.min(canvas.width - player.width, player.x)
  );
}

function updateObjects() {
  spawnTimer++;

  const spawnRate = Math.max(18, 45 - Math.floor(score / 3));

  if (spawnTimer >= spawnRate) {
    createObject();
    spawnTimer = 0;
  }

  for (let i = objects.length - 1; i >= 0; i--) {
    const obj = objects[i];
    obj.y += obj.speed;

    const caught =
      obj.y + obj.size >= player.y &&
      obj.y <= player.y + player.height &&
      obj.x + obj.size >= player.x &&
      obj.x <= player.x + player.width;

    if (caught) {
      score++;
      scoreText.textContent = score;
      objects.splice(i, 1);
    } else if (obj.y > canvas.height) {
      lives--;
      livesText.textContent = lives;
      objects.splice(i, 1);

      if (lives <= 0) {
        endGame();
        return;
      }
    }
  }
}

function drawBackground() {
  ctx.fillStyle = "rgba(255,255,255,0.08)";

  for (let i = 0; i < 20; i++) {
    const x = (i * 73) % canvas.width;
    const y = (i * 97 + frame * 0.5) % canvas.height;

    ctx.beginPath();
    ctx.arc(x, y, 2, 0, Math.PI * 2);
    ctx.fill();
  }
}

function gameLoop() {
  if (!running) return;

  frame++;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  drawBackground();
  updatePlayer();
  updateObjects();

  if (!running) return;

  objects.forEach(drawObject);
  drawPlayer();

  animationId = requestAnimationFrame(gameLoop);
}

function endGame() {
  running = false;

  ctx.fillStyle = "rgba(0, 0, 0, 0.75)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.textAlign = "center";
  ctx.fillStyle = "#facc15";
  ctx.font = "bold 32px Arial";
  ctx.fillText("GAME OVER!", canvas.width / 2, 220);

  ctx.fillStyle = "white";
  ctx.font = "22px Arial";
  ctx.fillText(
    "Skor: " + score,
    canvas.width / 2,
    265
  );

  ctx.font = "16px Arial";
  ctx.fillText(
    "Tekan Ulangi untuk bermain lagi",
    canvas.width / 2,
    305
  );
}

document.getElementById("start").addEventListener("click", () => {
  if (!running) resetGame();
});

document.getElementById("restart").addEventListener("click", resetGame);

document.addEventListener("keydown", (e) => {
  if (["ArrowLeft", "ArrowRight", " "].includes(e.key)) {
    e.preventDefault();
  }

  keys[e.key] = true;
});

document.addEventListener("keyup", (e) => {
  keys[e.key] = false;
});

function bindDirection(id, direction) {
  const button = document.getElementById(id);

  button.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    touchDirection = direction;
  });

  button.addEventListener("pointerup", () => {
    if (touchDirection === direction) touchDirection = 0;
  });

  button.addEventListener("pointerleave", () => {
    if (touchDirection === direction) touchDirection = 0;
  });

  button.addEventListener("pointercancel", () => {
    touchDirection = 0;
  });
}

bindDirection("left", -1);
bindDirection("right", 1);

// Tampilan awal
ctx.fillStyle = "#38bdf8";
ctx.textAlign = "center";
ctx.font = "bold 25px Arial";
ctx.fillText("Siap Menangkap Benda?", 200, 220);

ctx.fillStyle = "white";
ctx.font = "16px Arial";
ctx.fillText("Tekan Mulai Game!", 200, 260);
