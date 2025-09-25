let board;
let score = 0;
let rows = 4;
let cols = 4;
let isGameOver = false;

window.onload = function() {
    loadHighScore();
    newGame();
}

function loadHighScore() {
    const high = localStorage.getItem('2048-high-score');
    if (high) {
        document.getElementById('high-score').textContent = high;
    }
}

function newGame() {
    board = [
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0]
    ];
    score = 0;
    isGameOver = false;
    document.getElementById('score').textContent = 0;
    const statusElement = document.getElementById('game-status');
    statusElement.textContent = 'Sử dụng phím mũi tên để chơi!';
    statusElement.classList.remove('fail');
    document.getElementById('game-over').style.display = 'none';

    const boardElement = document.getElementById('board');
    boardElement.innerHTML = '';

    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            let tile = document.createElement("div");
            tile.id = r.toString() + "-" + c.toString();
            tile.classList.add("tile");
            boardElement.append(tile);
            setTile(r, c, 0);
        }
    }

    setTwo();
    setTwo();
}

function setTile(r, c, num) {
    const tile = document.getElementById(r.toString() + "-" + c.toString());
    tile.textContent = num > 0 ? num : "";
    tile.className = "tile";

    if (num > 0) {
        tile.classList.add(`tile-${num}`);
    }
}

function hasEmptyTile() {
    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            if (board[r][c] === 0) return true;
        }
    }
    return false;
}

function setTwo() {
    if (!hasEmptyTile()) {
        return;
    }

    let found = false;
    while (!found) {
        let r = Math.floor(Math.random() * rows);
        let c = Math.floor(Math.random() * cols);

        if (board[r][c] === 0) {
            board[r][c] = 2;
            setTile(r, c, 2);
            found = true;
        }
    }
}

document.addEventListener('keyup', (e) => {
    if (isGameOver) return;

    let moved = false;
    if (e.code === "ArrowLeft") {
        moved = slideLeft();
    } else if (e.code === "ArrowRight") {
        moved = slideRight();
    } else if (e.code === "ArrowUp") {
        moved = slideUp();
    } else if (e.code === "ArrowDown") {
        moved = slideDown();
    }

    if (moved) {
        updateBoard();
        if (!checkGameOver()) {
             setTimeout(() => setTwo(), 200);
        } else {
            gameOver();
        }
    } else if (checkGameOver()) {
        gameOver();
    }
});

function filterZero(row) {
    return row.filter(num => num !== 0);
}

function combine(row) {
    let combined = false;
    for (let i = 0; i < row.length - 1; i++) {
        if (row[i] === row[i + 1] && row[i] !== 0) {
            row[i] *= 2;
            score += row[i];
            row[i + 1] = 0;
            combined = true;
        }
    }
    return [filterZero(row), combined];
}

function slide(row) {
    let hasMoved = false;
    let originalRow = [...row];

    row = filterZero(row);
    let [combinedRow, wasCombined] = combine(row);
    row = combinedRow;

    while (row.length < cols) {
        row.push(0);
    }

    if (originalRow.join(',') !== row.join(',') || wasCombined) {
        hasMoved = true;
    }

    return [row, hasMoved];
}

function slideLeft() {
    let moved = false;
    for (let r = 0; r < rows; r++) {
        let originalRow = [...board[r]];
        let newRow = slide(board[r])[0];
        board[r] = newRow;

        if (originalRow.join(',') !== newRow.join(',')) {
            moved = true;
        }
    }
    return moved;
}

function slideRight() {
    let moved = false;
    for (let r = 0; r < rows; r++) {
        let originalRow = [...board[r]];
        let row = [...board[r]];
        row.reverse();
        let newRow = slide(row)[0];
        newRow.reverse();
        board[r] = newRow;

        if (originalRow.join(',') !== newRow.join(',')) {
            moved = true;
        }
    }
    return moved;
}

function slideUp() {
    let moved = false;
    for (let c = 0; c < cols; c++) {
        let originalCol = [];
        let col = [];
        for (let r = 0; r < rows; r++) {
            col.push(board[r][c]);
            originalCol.push(board[r][c]);
        }
        let newCol = slide(col)[0];

        for (let r = 0; r < rows; r++) {
            board[r][c] = newCol[r];
        }
        if (originalCol.join(',') !== newCol.join(',')) {
            moved = true;
        }
    }
    return moved;
}

function slideDown() {
    let moved = false;
    for (let c = 0; c < cols; c++) {
        let originalCol = [];
        let col = [];
        for (let r = 0; r < rows; r++) {
            col.push(board[r][c]);
            originalCol.push(board[r][c]);
        }
        col.reverse();
        let newCol = slide(col)[0];
        newCol.reverse();

        for (let r = 0; r < rows; r++) {
            board[r][c] = newCol[r];
        }
        if (originalCol.join(',') !== newCol.join(',')) {
            moved = true;
        }
    }
    return moved;
}

function updateBoard() {
    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            setTile(r, c, board[r][c]);
        }
    }
    document.getElementById('score').textContent = score;

    let highScore = parseInt(localStorage.getItem('2048-high-score') || '0');
    if (score > highScore) {
        localStorage.setItem('2048-high-score', score);
        document.getElementById('high-score').textContent = score;
    }
}

function canMove() {
    if (hasEmptyTile()) {
        return true;
    }

    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            const current = board[r][c];
            if (c < cols - 1 && current === board[r][c + 1]) {
                return true;
            }
            if (r < rows - 1 && current === board[r + 1][c]) {
                return true;
            }
        }
    }

    return false;
}

function checkGameOver() {
    return !canMove();
}

function gameOver() {
    isGameOver = true;
    const statusElement = document.getElementById('game-status');
    const gameOverElement = document.getElementById('game-over');
    const gameOverSound = document.getElementById('game-over-sound');

    statusElement.textContent = 'Bạn đã thua';
    statusElement.classList.add('fail');
    gameOverElement.style.display = 'block';
    gameOverSound.play();
}