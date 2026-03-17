// Canvas ve kontroller
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Kontroller
const sizeSelect = document.getElementById('gridSize');
const brushSizeSelect = document.getElementById('brushSize');
const brushPatternSelect = document.getElementById('brushPattern');
const speedSelect = document.getElementById('speed');
const toggleBtn = document.getElementById('toggleBtn');
const clearBtn = document.getElementById('clearBtn');

// Oyun durumu
let grid = [];
let animationId = null;
let isRunning = false;
let CELL_SIZE = 8;
let GRID_SIZE = parseInt(sizeSelect.value);
let animationInterval = 500;

let brushSize = parseInt(brushSizeSelect.value);
let brushPattern = "none"

let isDrawing = false;
let isCtrlDown = false;

brushSizeSelect.addEventListener('change', () => {
    brushSize = parseInt(brushSizeSelect.value);
    saveSettings();
});

brushPatternSelect.addEventListener('change', () => {
    brushPattern = brushPatternSelect.value;
    brushSizeSelect.disabled = brushPattern == "none" ? false : true
    saveSettings();
});

const posmod = (a, b) => (a % b + b) % b; // positive mod

function applyBrush(x, y, toggle = false) {
    if (brushPattern == 'none') {
        const half = Math.floor(brushSize / 2);

        for (let dy = -half; dy <= half; dy++) {
            for (let dx = -half; dx <= half; dx++) {
                const nx = x + dx;
                const ny = y + dy;

                if (nx >= 0 && nx < GRID_SIZE && ny >= 0 && ny < GRID_SIZE) {
                    grid[ny][nx] = toggle ? (grid[ny][nx] ? 0 : 1) : 1;
                }
            }
        }

        return
    }

    const upPoint = posmod((y - 1), GRID_SIZE)
    const downPoint = posmod((y + 1), GRID_SIZE)
    const rightPoint = posmod((x + 1), GRID_SIZE)
    const leftPoint = posmod((x - 1), GRID_SIZE)

    if (brushPattern == 'glider') {
        grid[upPoint][x] = 1

        grid[y][rightPoint] = 1

        grid[downPoint][leftPoint] = 1
        grid[downPoint][x] = 1
        grid[downPoint][rightPoint] = 1
    }else if(brushPattern == 'blinker'){
        grid[y][leftPoint] = 1
        grid[y][x] = 1
        grid[y][rightPoint] = 1
    }


}

canvas.addEventListener('mousedown', (e) => {
    if (isCtrlDown) {
        isDrawing = true;
        const rect = canvas.getBoundingClientRect();
        const x = Math.floor((e.clientX - rect.left) / CELL_SIZE);
        const y = Math.floor((e.clientY - rect.top) / CELL_SIZE);
        applyBrush(x, y);
        drawGrid();
    } else {
        const rect = canvas.getBoundingClientRect();
        const x = Math.floor((e.clientX - rect.left) / CELL_SIZE);
        const y = Math.floor((e.clientY - rect.top) / CELL_SIZE);

        applyBrush(x, y, true)
        drawGrid();
    }
});

canvas.addEventListener('mousemove', (e) => {
    if (isCtrlDown && isDrawing) {
        const rect = canvas.getBoundingClientRect();
        const x = Math.floor((e.clientX - rect.left) / CELL_SIZE);
        const y = Math.floor((e.clientY - rect.top) / CELL_SIZE);
        applyBrush(x, y);
        drawGrid();
    }
});

canvas.addEventListener('mouseup', () => {
    isDrawing = false;
});

canvas.addEventListener('mouseleave', () => {
    isDrawing = false;
});

window.addEventListener('keydown', (e) => {
    if (e.key === 'Control' || e.key === 'ControlLeft' || e.key === 'ControlRight') {
        isCtrlDown = true;
    }
});

window.addEventListener('keyup', (e) => {
    if (e.key === 'Control' || e.key === 'ControlLeft' || e.key === 'ControlRight') {
        isCtrlDown = false;
    }
});

function toggleGame() {
    if (isRunning) {
        stopGame();
    } else {
        startGame();
    }
}

function startGame() {
    isRunning = true;
    updateToggleBtn();
    animate();
}

function stopGame() {
    isRunning = false;
    updateToggleBtn();
    if (animationId) cancelAnimationFrame(animationId);
}

function clearGrid() {
    grid = Array(GRID_SIZE).fill().map(() => Array(GRID_SIZE).fill(0));
    drawGrid();
}

sizeSelect.addEventListener('change', () => {
    const newSize = parseInt(sizeSelect.value);
    if (newSize === GRID_SIZE) return;

    GRID_SIZE = newSize;
    CELL_SIZE = Math.max(2, Math.floor(600 / GRID_SIZE));

    canvas.width = GRID_SIZE * CELL_SIZE;
    canvas.height = GRID_SIZE * CELL_SIZE;

    grid = Array(GRID_SIZE).fill().map(() => Array(GRID_SIZE).fill(0));
    drawGrid();
    saveSettings();
});

speedSelect.addEventListener('change', () => {
    animationInterval = parseInt(speedSelect.value);
    saveSettings();
});

function drawGrid() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let y = 0; y < GRID_SIZE; y++) {
        for (let x = 0; x < GRID_SIZE; x++) {
            if (grid[y][x]) {
                ctx.fillStyle = '#00ff88';
                ctx.fillRect(x * CELL_SIZE, y * CELL_SIZE, CELL_SIZE, CELL_SIZE);
            }
        }
    }
}

function updateGrid() {
    const newGrid = Array(GRID_SIZE).fill().map(() => Array(GRID_SIZE).fill(0));

    for (let y = 0; y < GRID_SIZE; y++) {
        for (let x = 0; x < GRID_SIZE; x++) {
            let neighbors = 0;

            for (let dy = -1; dy <= 1; dy++) {
                for (let dx = -1; dx <= 1; dx++) {
                    if (dx === 0 && dy === 0) continue;
                    const ny = (y + dy + GRID_SIZE) % GRID_SIZE;
                    const nx = (x + dx + GRID_SIZE) % GRID_SIZE;
                    neighbors += grid[ny][nx];
                }
            }

            if (grid[y][x] === 1) {
                newGrid[y][x] = (neighbors === 2 || neighbors === 3) ? 1 : 0;
            } else {
                newGrid[y][x] = (neighbors === 3) ? 1 : 0;
            }
        }
    }

    grid = newGrid;
}

function animate() {
    if (!isRunning) return;

    setTimeout(() => {
        updateGrid();
        drawGrid();
        if (isRunning) {
            animate();
        }
    }, animationInterval);
}

toggleBtn.addEventListener('click', toggleGame);
clearBtn.addEventListener('click', clearGrid);

function updateToggleBtn() {
    if (isRunning) {
        toggleBtn.textContent = 'Stop';
        toggleBtn.classList.add('stopBtn');
        toggleBtn.classList.remove('startBtn');
    } else {
        toggleBtn.textContent = 'Start';
        toggleBtn.classList.add('startBtn');
        toggleBtn.classList.remove('stopBtn');
    }
}

function saveSettings() {
    localStorage.setItem('brushPattern', brushPattern);
    localStorage.setItem('brushSize', brushSize);
    localStorage.setItem('gridSize', GRID_SIZE);
    localStorage.setItem('speed', animationInterval);
}

function loadSettings() {
    const savedBrushSize = localStorage.getItem('brushSize');
    const savedBrushPattern = localStorage.getItem('brushPattern');
    const savedGrid = localStorage.getItem('gridSize');
    const savedSpeed = localStorage.getItem('speed');

    if (savedBrushSize) {
        brushSize = parseInt(savedBrushSize);
        brushSizeSelect.value = brushSize;
    }

    if (savedBrushPattern) {
        brushPattern = savedBrushPattern
        brushPatternSelect.value = savedBrushPattern;
        brushSizeSelect.disabled = brushPattern == "none" ? false : true
    }

    if (savedGrid) {
        GRID_SIZE = parseInt(savedGrid);
        sizeSelect.value = GRID_SIZE;
    }
    CELL_SIZE = Math.max(2, Math.floor(600 / GRID_SIZE));
    canvas.width = GRID_SIZE * CELL_SIZE;
    canvas.height = GRID_SIZE * CELL_SIZE;

    if (savedSpeed) {
        animationInterval = parseInt(savedSpeed);
        speedSelect.value = savedSpeed;
    } else {
        animationInterval = parseInt(speedSelect.value);
    }
}

loadSettings();
grid = Array(GRID_SIZE).fill().map(() => Array(GRID_SIZE).fill(0));
drawGrid();
updateToggleBtn();