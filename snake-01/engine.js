(function (root) {
  const directions = {
    up: { x: 0, y: -1 },
    down: { x: 0, y: 1 },
    left: { x: -1, y: 0 },
    right: { x: 1, y: 0 }
  };

  function chooseFood(snake, size, random) {
    const empty = [];
    for (let y = 0; y < size; y += 1) {
      for (let x = 0; x < size; x += 1) {
        if (!snake.some((segment) => segment.x === x && segment.y === y)) {
          empty.push({ x, y });
        }
      }
    }
    return empty.length ? empty[Math.floor(random() * empty.length)] : null;
  }

  function createGame(size = 16, random = Math.random) {
    const center = Math.floor(size / 2);
    const state = {
      size,
      snake: [{ x: center, y: center }, { x: center - 1, y: center }, { x: center - 2, y: center }],
      direction: "right",
      nextDirection: "right",
      turnQueued: false,
      score: 0,
      food: null,
      status: "playing"
    };
    state.food = chooseFood(state.snake, size, random);

    function turn(direction) {
      const next = directions[direction];
      const current = directions[state.direction];
      if (!next || state.turnQueued || state.status !== "playing") return false;
      if (next.x === -current.x && next.y === -current.y) return false;
      if (direction === state.direction) return false;
      state.nextDirection = direction;
      state.turnQueued = true;
      return true;
    }

    function step() {
      if (state.status !== "playing") return state.status;
      state.direction = state.nextDirection;
      state.turnQueued = false;
      const vector = directions[state.direction];
      const head = { x: state.snake[0].x + vector.x, y: state.snake[0].y + vector.y };
      const eating = state.food && head.x === state.food.x && head.y === state.food.y;
      const body = eating ? state.snake : state.snake.slice(0, -1);
      if (
        head.x < 0 || head.y < 0 || head.x >= size || head.y >= size ||
        body.some((segment) => segment.x === head.x && segment.y === head.y)
      ) {
        state.status = "lost";
        return state.status;
      }
      state.snake.unshift(head);
      if (eating) {
        state.score += 1;
        state.food = chooseFood(state.snake, size, random);
        if (!state.food) state.status = "won";
      } else {
        state.snake.pop();
      }
      return state.status;
    }

    return { state, turn, step };
  }

  const api = { createGame };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.SnakeGame = api;
})(globalThis);
