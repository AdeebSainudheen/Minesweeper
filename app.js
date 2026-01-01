document.addEventListener('DOMContentLoaded', () => {
    const gameBoard = document.getElementById('game-board');
    const flagsLeftElement = document.getElementById('flags-left');
    const newGameButton = document.getElementById('new-game');

    const rows = 10;
    const cols = 10;
    const mineCount = 10;

    let board = [];
    let flagsPlaced = 0;
    let gameOver = false;

    function createBoard() {
        // Create board array
        for (let i = 0; i < rows; i++) {
            board[i] = [];
            for (let j = 0; j < cols; j++) {
                board[i][j] = {
                    isMine: false,
                    isRevealed: false,
                    isFlagged: false,
                    adjacentMines: 0
                };
            }
        }

        // Place mines
        let minesPlaced = 0;
        while (minesPlaced < mineCount) {
            const row = Math.floor(Math.random() * rows);
            const col = Math.floor(Math.random() * cols);
            if (!board[row][col].isMine) {
                board[row][col].isMine = true;
                minesPlaced++;
            }
        }

        // Calculate adjacent mines
        for (let i = 0; i < rows; i++) {
            for (let j = 0; j < cols; j++) {
                if (!board[i][j].isMine) {
                    let count = 0;
                    for (let rowOffset = -1; rowOffset <= 1; rowOffset++) {
                        for (let colOffset = -1; colOffset <= 1; colOffset++) {
                            const newRow = i + rowOffset;
                            const newCol = j + colOffset;
                            if (newRow >= 0 && newRow < rows && newCol >= 0 && newCol < cols &&
                                board[newRow][newCol].isMine) {
                                count++;
                            }
                        }
                    }
                    board[i][j].adjacentMines = count;
                }
            }
        }
    }

    function render() {
        gameBoard.innerHTML = '';
        for (let i = 0; i < rows; i++) {
            for (let j = 0; j < cols; j++) {
                const cell = document.createElement('div');
                cell.classList.add('cell');
                cell.dataset.row = i;
                cell.dataset.col = j;

                if (board[i][j].isRevealed) {
                    cell.classList.add('revealed');
                    if (board[i][j].isMine) {
                        cell.classList.add('mine');
                        cell.innerHTML = '💣';
                    } else if (board[i][j].adjacentMines > 0) {
                        cell.innerHTML = board[i][j].adjacentMines;
                    }
                } else if (board[i][j].isFlagged) {
                    cell.classList.add('flagged');
                }

                cell.addEventListener('click', () => handleCellClick(i, j));
                cell.addEventListener('contextmenu', (e) => {
                    e.preventDefault();
                    handleRightClick(i, j);
                });

                gameBoard.appendChild(cell);
            }
        }
        flagsLeftElement.textContent = `Flags: ${mineCount - flagsPlaced}`;
    }

    function handleCellClick(row, col) {
        if (gameOver || board[row][col].isRevealed || board[row][col].isFlagged) {
            return;
        }

        board[row][col].isRevealed = true;

        if (board[row][col].isMine) {
            gameOver = true;
            revealAllMines();
            alert('Game Over!');
        } else if (board[row][col].adjacentMines === 0) {
            revealAdjacentCells(row, col);
        }

        render();
        checkWinCondition();
    }

    function handleRightClick(row, col) {
        if (gameOver || board[row][col].isRevealed) {
            return;
        }

        if (board[row][col].isFlagged) {
            board[row][col].isFlagged = false;
            flagsPlaced--;
        } else {
            if (flagsPlaced < mineCount) {
                board[row][col].isFlagged = true;
                flagsPlaced++;
            }
        }
        render();
    }

    function revealAdjacentCells(row, col) {
        for (let rowOffset = -1; rowOffset <= 1; rowOffset++) {
            for (let colOffset = -1; colOffset <= 1; colOffset++) {
                const newRow = row + rowOffset;
                const newCol = col + colOffset;
                if (newRow >= 0 && newRow < rows && newCol >= 0 && newCol < cols) {
                    handleCellClick(newRow, newCol);
                }
            }
        }
    }
    
    function revealAllMines() {
        for (let i = 0; i < rows; i++) {
            for (let j = 0; j < cols; j++) {
                if (board[i][j].isMine) {
                    board[i][j].isRevealed = true;
                }
            }
        }
        render();
    }


    function checkWinCondition() {
        let revealedCount = 0;
        for (let i = 0; i < rows; i++) {
            for (let j = 0; j < cols; j++) {
                if (board[i][j].isRevealed) {
                    revealedCount++;
                }
            }
        }

        if (revealedCount === rows * cols - mineCount) {
            gameOver = true;
            alert('You Win!');
            revealAllMines();
        }
    }

    function startGame() {
        board = [];
        flagsPlaced = 0;
        gameOver = false;
        createBoard();
        render();
    }

    newGameButton.addEventListener('click', startGame);

    startGame();
});