const canvas = document.querySelector("#board");
const context = canvas.getContext("2d");
const overlay = document.querySelector("#overlay");
const overlayTitle = document.querySelector("#overlay-title");
const overlayDescription = document.querySelector("#overlay-description");
const startButton = document.querySelector("#start-button");
const pauseButton = document.querySelector("#pause-button");
const scoreElement = document.querySelector("#score");
const bestElement = document.querySelector("#best");
const statusElement = document.querySelector("#game-status");
const size = 16;
const cellSize = canvas.width / size;
let game = SnakeGame.createGame(size);
let playing = false;
let paused = false;
let lastFrame = 0;
let elapsed = 0;
let animationFrame = 0;
let best = 0;

try {
  const saved = Number(localStorage.getItem("little-harvest-best"));
  if (Number.isSafeInteger(saved) && saved > 0) best = saved;
} catch (error) {
  console.warn("Best score could not be read:", error);
}
bestElement.textContent = best;

function draw() {
  context.fillStyle = "#b6c798";
  context.fillRect(0, 0, canvas.width, canvas.height);
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      if ((x + y) % 2 === 0) {
        context.fillStyle = "#becfa1";
        context.fillRect(x * cellSize, y * cellSize, cellSize, cellSize);
      }
    }
  }
  if (game.state.food) {
    const x = game.state.food.x * cellSize + cellSize / 2;
    const y = game.state.food.y * cellSize + cellSize / 2;
    context.fillStyle = "#984e39";
    context.fillRect(x - 9, y - 6, 18, 18);
    context.fillRect(x - 5, y - 9, 10, 23);
    context.fillStyle = "#344d34";
    context.fillRect(x, y - 14, 4, 6);
    context.fillRect(x + 4, y - 14, 6, 4);
  }
  game.state.snake.forEach((segment, index) => {
    context.fillStyle = index === 0 ? "#263e2b" : "#55704b";
    context.fillRect(segment.x * cellSize + 3, segment.y * cellSize + 3, cellSize - 6, cellSize - 6);
  });
}

function saveBest() {
  if (game.state.score <= best) return;
  best = game.state.score;
  bestElement.textContent = best;
  try {
    localStorage.setItem("little-harvest-best", String(best));
  } catch (error) {
    console.warn("Best score could not be saved:", error);
  }
}

function finish() {
  playing = false;
  pauseButton.disabled = true;
  const won = game.state.status === "won";
  overlayTitle.textContent = won ? "YOU WIN!" : "GAME OVER";
  overlayDescription.textContent = `You collected ${game.state.score} ${game.state.score === 1 ? "apple" : "apples"}.`;
  startButton.firstChild.textContent = "PLAY AGAIN ";
  overlay.hidden = false;
  statusElement.textContent = `${won ? "You won!" : "Game over."} ${overlayDescription.textContent}`;
  startButton.focus();
}

function tick(timestamp) {
  if (!playing || paused) return;
  if (lastFrame) elapsed += timestamp - lastFrame;
  lastFrame = timestamp;
  const interval = Math.max(85, 180 - game.state.score * 3);
  if (elapsed >= interval) {
    elapsed = 0;
    const previousScore = game.state.score;
    game.step();
    scoreElement.textContent = game.state.score;
    if (game.state.score !== previousScore) {
      statusElement.textContent = `${game.state.score} ${game.state.score === 1 ? "apple" : "apples"} collected.`;
      saveBest();
    }
    draw();
    if (game.state.status !== "playing") {
      finish();
      return;
    }
  }
  animationFrame = requestAnimationFrame(tick);
}

function start() {
  cancelAnimationFrame(animationFrame);
  game = SnakeGame.createGame(size);
  playing = true;
  paused = false;
  elapsed = 0;
  lastFrame = 0;
  scoreElement.textContent = "0";
  overlay.hidden = true;
  pauseButton.disabled = false;
  pauseButton.innerHTML = 'Pause <span aria-hidden="true">Ⅱ</span>';
  statusElement.textContent = "Game started. Collect the apples.";
  draw();
  pauseButton.focus();
  animationFrame = requestAnimationFrame(tick);
}

function togglePause() {
  if (!playing) return;
  paused = !paused;
  pauseButton.innerHTML = paused ? 'Resume <span aria-hidden="true">▶</span>' : 'Pause <span aria-hidden="true">Ⅱ</span>';
  statusElement.textContent = paused ? "Game paused." : "Game resumed.";
  if (paused) {
    cancelAnimationFrame(animationFrame);
  } else {
    lastFrame = 0;
    animationFrame = requestAnimationFrame(tick);
  }
}

const keyDirections = {
  ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right",
  w: "up", s: "down", a: "left", d: "right"
};
document.addEventListener("keydown", (event) => {
  if (!playing || event.altKey || event.ctrlKey || event.metaKey) return;
  const direction = keyDirections[event.key] || keyDirections[event.key.toLowerCase()];
  if (direction) {
    event.preventDefault();
    if (!paused) game.turn(direction);
  } else if (event.code === "Space" && event.target === document.body) {
    event.preventDefault();
    togglePause();
  }
});
document.querySelectorAll("[data-direction]").forEach((button) => {
  button.addEventListener("click", () => {
    if (playing && !paused) game.turn(button.dataset.direction);
  });
});
startButton.addEventListener("click", start);
pauseButton.addEventListener("click", togglePause);
document.querySelector("#year").textContent = new Date().getFullYear();
draw();
