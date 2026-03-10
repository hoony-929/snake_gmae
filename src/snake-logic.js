(function () {
  const GRID_SIZE = 16;
  const INITIAL_DIRECTION = "right";
  const INITIAL_SNAKE = [
    { x: 2, y: 8 },
    { x: 1, y: 8 },
    { x: 0, y: 8 },
  ];

  const DIRECTION_VECTORS = {
    up: { x: 0, y: -1 },
    down: { x: 0, y: 1 },
    left: { x: -1, y: 0 },
    right: { x: 1, y: 0 },
  };

  const OPPOSITES = {
    up: "down",
    down: "up",
    left: "right",
    right: "left",
  };

  function createInitialState(random) {
    const randomFn = random || Math.random;
    const snake = INITIAL_SNAKE.map((segment) => ({ x: segment.x, y: segment.y }));

    return {
      gridSize: GRID_SIZE,
      snake,
      direction: INITIAL_DIRECTION,
      pendingDirection: INITIAL_DIRECTION,
      food: placeFood(snake, GRID_SIZE, randomFn),
      score: 0,
      isGameOver: false,
    };
  }

  function queueDirection(state, nextDirection) {
    if (!DIRECTION_VECTORS[nextDirection]) {
      return state.direction;
    }

    const current = state.pendingDirection || state.direction;
    return OPPOSITES[current] === nextDirection ? current : nextDirection;
  }

  function tick(state, random) {
    const randomFn = random || Math.random;

    if (state.isGameOver) {
      return state;
    }

    const direction = state.pendingDirection || state.direction;
    const movement = DIRECTION_VECTORS[direction];
    const nextHead = {
      x: state.snake[0].x + movement.x,
      y: state.snake[0].y + movement.y,
    };

    if (isWallCollision(nextHead, state.gridSize)) {
      return extendState(state, {
        direction,
        pendingDirection: direction,
        isGameOver: true,
      });
    }

    const willGrow = positionsEqual(nextHead, state.food);
    const nextSnake = [nextHead].concat(state.snake);

    if (!willGrow) {
      nextSnake.pop();
    }

    if (isSelfCollision(nextHead, nextSnake.slice(1))) {
      return extendState(state, {
        direction,
        pendingDirection: direction,
        snake: nextSnake,
        isGameOver: true,
      });
    }

    return extendState(state, {
      direction,
      pendingDirection: direction,
      snake: nextSnake,
      food: willGrow ? placeFood(nextSnake, state.gridSize, randomFn) : state.food,
      score: willGrow ? state.score + 1 : state.score,
      isGameOver: false,
    });
  }

  function placeFood(snake, gridSize, random) {
    const randomFn = random || Math.random;
    const openCells = [];

    for (let y = 0; y < gridSize; y += 1) {
      for (let x = 0; x < gridSize; x += 1) {
        if (!snake.some((segment) => segment.x === x && segment.y === y)) {
          openCells.push({ x: x, y: y });
        }
      }
    }

    if (openCells.length === 0) {
      return null;
    }

    const index = Math.floor(randomFn() * openCells.length);
    return openCells[index];
  }

  function positionsEqual(a, b) {
    return Boolean(a && b) && a.x === b.x && a.y === b.y;
  }

  function isWallCollision(position, gridSize) {
    return (
      position.x < 0 ||
      position.y < 0 ||
      position.x >= gridSize ||
      position.y >= gridSize
    );
  }

  function isSelfCollision(head, body) {
    return body.some((segment) => positionsEqual(segment, head));
  }

  function extendState(state, patch) {
    const nextState = {};
    const keys = Object.keys(state);

    keys.forEach((key) => {
      nextState[key] = state[key];
    });

    Object.keys(patch).forEach((key) => {
      nextState[key] = patch[key];
    });

    return nextState;
  }

  window.SnakeLogic = {
    GRID_SIZE,
    createInitialState,
    queueDirection,
    tick,
  };
})();
