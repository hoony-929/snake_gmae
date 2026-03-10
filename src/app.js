(function () {
  const SnakeLogic = window.SnakeLogic;
  const GRID_SIZE = SnakeLogic.GRID_SIZE;
  const createInitialState = SnakeLogic.createInitialState;
  const queueDirection = SnakeLogic.queueDirection;
  const tick = SnakeLogic.tick;
  const TICK_MS = 140;

  const board = document.querySelector("#board");
  const scoreElement = document.querySelector("#score");
  const statusElement = document.querySelector("#status");
  const startButton = document.querySelector("#start-button");
  const pauseButton = document.querySelector("#pause-button");
  const restartButton = document.querySelector("#restart-button");
  const controlButtons = document.querySelectorAll("[data-direction]");

  let state = createInitialState();
  let timerId = null;
  let isRunning = false;
  let hasStarted = false;

  buildBoard();
  render();

  startButton.addEventListener("click", startGame);
  pauseButton.addEventListener("click", togglePause);
  restartButton.addEventListener("click", restartGame);

  controlButtons.forEach((button) => {
    button.addEventListener("click", () => updateDirection(button.dataset.direction));
  });

  window.addEventListener("keydown", (event) => {
    const nextDirection = mapKeyToDirection(event.key);

    if (event.key === " " || event.code === "Space") {
      event.preventDefault();
      if (!hasStarted) {
        startGame();
      } else {
        togglePause();
      }
      return;
    }

    if (!nextDirection) {
      return;
    }

    event.preventDefault();

    if (!hasStarted) {
      startGame();
    }

    updateDirection(nextDirection);
  });

  function buildBoard() {
    const cells = [];
    for (let index = 0; index < GRID_SIZE * GRID_SIZE; index += 1) {
      const cell = document.createElement("div");
      cell.className = "cell";
      cells.push(cell);
    }
    board.replaceChildren.apply(board, cells);
  }

  function render() {
    const cells = board.children;

    for (let index = 0; index < cells.length; index += 1) {
      cells[index].className = "cell";
    }

    state.snake.forEach((segment, index) => {
      const cell = getCell(segment.x, segment.y);
      if (!cell) {
        return;
      }
      cell.classList.add("snake");
      if (index === 0) {
        cell.classList.add("head");
      }
    });

    if (state.food) {
      const foodCell = getCell(state.food.x, state.food.y);
      if (foodCell) {
        foodCell.classList.add("food");
      }
    }

    scoreElement.textContent = String(state.score);
    pauseButton.textContent = isRunning ? "Pause" : "Resume";

    if (state.isGameOver) {
      statusElement.textContent = "Game over. Press Restart to try again.";
    } else if (!hasStarted) {
      statusElement.textContent = "Press Start or Space to play";
    } else if (!isRunning) {
      statusElement.textContent = "Paused";
    } else {
      statusElement.textContent = "Running";
    }
  }

  function getCell(x, y) {
    return board.children[y * GRID_SIZE + x];
  }

  function gameLoop() {
    state = tick(state);
    render();

    if (state.isGameOver) {
      stopTimer();
      isRunning = false;
      render();
    }
  }

  function startGame() {
    if (state.isGameOver) {
      restartGame();
      return;
    }

    if (isRunning) {
      return;
    }

    hasStarted = true;
    isRunning = true;
    timerId = window.setInterval(gameLoop, TICK_MS);
    render();
  }

  function stopTimer() {
    if (timerId !== null) {
      window.clearInterval(timerId);
      timerId = null;
    }
  }

  function togglePause() {
    if (!hasStarted || state.isGameOver) {
      render();
      return;
    }

    if (isRunning) {
      stopTimer();
      isRunning = false;
    } else {
      isRunning = true;
      timerId = window.setInterval(gameLoop, TICK_MS);
    }

    render();
  }

  function restartGame() {
    stopTimer();
    state = createInitialState();
    isRunning = false;
    hasStarted = false;
    render();
  }

  function updateDirection(direction) {
    state.pendingDirection = queueDirection(state, direction);
    render();
  }

  function mapKeyToDirection(key) {
    switch (key.toLowerCase()) {
      case "arrowup":
      case "w":
        return "up";
      case "arrowdown":
      case "s":
        return "down";
      case "arrowleft":
      case "a":
        return "left";
      case "arrowright":
      case "d":
        return "right";
      default:
        return null;
    }
  }
})();
