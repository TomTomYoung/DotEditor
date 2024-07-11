




//#region テトリス
// テトリスゲームの状態
let tetrisLoop;
let tetrisScore = 0;
let currentPiece;
let gameBoard;

// ゲーム設定
const FPS = 60; // 1秒あたりのフレーム数
let fallSpeed = 1; // 1秒あたりの落下数
let lastTime = 0;
let dropCounter = 0;

// テトリスのピース
const PIECES = [
    [
        [1, 1, 1, 1]
    ],
    [
        [1, 1],
        [1, 1]
    ],
    [
        [1, 1, 1],
        [0, 1, 0]
    ],
    [
        [1, 1, 0],
        [0, 1, 1]
    ],
    [
        [0, 1, 1],
        [1, 1, 0]
    ],
    [
        [1, 0, 0],
        [1, 1, 1]
    ],
    [
        [0, 0, 1],
        [1, 1, 1]
    ]
];

// ゲームの初期化
function initTetris() {
    gameBoard = Array(grid.rowCount).fill().map(() => Array(grid.colCount).fill(0));
    tetrisScore = 0;
    document.getElementById('tetrisScore').textContent = tetrisScore;
    createNewPiece();
    drawTetris();
}

// Gridクリアせず開始
function initTetrisNotClear() {
    gameBoard = Array(grid.rowCount).fill().map(() => Array(grid.colCount).fill(0));

    // 既存のグリッドの状態を読み取り、白でないセルを固定ブロックとして設定
    for (let row = 0; row < grid.rowCount; row++) {
        for (let col = 0; col < grid.colCount; col++) {
            const cellColor = grid.getColorAtIndex(row, col);
            if (!isWhite(cellColor)) {
                gameBoard[row][col] = 1;  // 1は固定ブロックを表す
            }
        }
    }

    tetrisScore = 0;
    document.getElementById('tetrisScore').textContent = tetrisScore;
    createNewPiece();
    drawTetris();
}

// 新しいピースを作成
// function createNewPiece() {
//     const pieceType = Math.floor(Math.random() * PIECES.length);
//     const piece = PIECES[pieceType];
//     const col = Math.floor(grid.colCount / 2) - Math.ceil(piece[0].length / 2);
//     const row = 0;
//     currentPiece = { piece, row, col };
// }

function createNewPiece() {
    const pieceType = Math.floor(Math.random() * PIECES.length);
    const piece = PIECES[pieceType];
    const col = Math.floor(grid.colCount / 2) - Math.ceil(piece[0].length / 2);
    const row = 0;
    currentPiece = { piece, row, col };

    // 新しいピースが既存のブロックと衝突する場合、ゲームオーバー
    if (collision(currentPiece.piece, currentPiece.row, currentPiece.col)) {
        gameOver();
    }
}

// テトリスボードを描画
// function drawTetris() {
//     // グリッドを完全にクリア
//     for (let row = 0; row < grid.rowCount; row++) {
//         for (let col = 0; col < grid.colCount; col++) {
//             grid.setDirectColorAtIndex(row, col, new Color(255, 255, 255, 0));  // 完全に透明な白色
//         }
//     }

//     // 固定されたブロックを描画
//     for (let row = 0; row < grid.rowCount; row++) {
//         for (let col = 0; col < grid.colCount; col++) {
//             if (gameBoard[row][col]) {
//                 grid.setDirectColorAtIndex(row, col, new Color(100, 100, 100));
//             }
//         }
//     }

//     // 現在のピースを描画
//     if (currentPiece) {
//         currentPiece.piece.forEach((row, i) => {
//             row.forEach((value, j) => {
//                 if (value) {
//                     grid.setDirectColorAtIndex(currentPiece.row + i, currentPiece.col + j, new Color(0, 0, 255));
//                 }
//             });
//         });
//     }

//     grid.draw();
// }

// テトリスボードを描画

function drawTetris() {
    // グリッドをクリア
    for (let row = 0; row < grid.rowCount; row++) {
        for (let col = 0; col < grid.colCount; col++) {
            if (gameBoard[row][col] === 0) {
                grid.setDirectColorAtIndex(row, col, new Color(255, 255, 255, 255));  // 白い背景
            } else {
                grid.setDirectColorAtIndex(row, col, new Color(100, 100, 100, 255));  // 固定ブロック
            }
        }
    }

    // 現在のピースを描画
    if (currentPiece) {
        currentPiece.piece.forEach((row, i) => {
            row.forEach((value, j) => {
                if (value) {
                    grid.setDirectColorAtIndex(currentPiece.row + i, currentPiece.col + j, new Color(0, 0, 255, 255));
                }
            });
        });
    }

    grid.draw();
}

// ピースの衝突チェック
function collision(piece, row, col) {
    for (let i = 0; i < piece.length; i++) {
        for (let j = 0; j < piece[i].length; j++) {
            if (piece[i][j] && (
                row + i >= grid.rowCount ||
                col + j < 0 ||
                col + j >= grid.colCount ||
                gameBoard[row + i][col + j]
            )) {
                return true;
            }
        }
    }
    return false;
}

// ピースを固定
function lockPiece() {
    currentPiece.piece.forEach((row, i) => {
        row.forEach((value, j) => {
            if (value) {
                gameBoard[currentPiece.row + i][currentPiece.col + j] = value;
            }
        });
    });
}

// 行が揃っているかチェック
function checkRows() {
    let rowsCleared = 0;
    for (let i = grid.rowCount - 1; i >= 0; i--) {
        if (gameBoard[i].every(cell => cell)) {
            gameBoard.splice(i, 1);
            gameBoard.unshift(Array(grid.colCount).fill(0));
            rowsCleared++;
        }
    }
    if (rowsCleared > 0) {
        tetrisScore += rowsCleared * 100;
        document.getElementById('tetrisScore').textContent = tetrisScore;
    }
}

// ゲームオーバーチェック
function checkGameOver() {
    if (collision(currentPiece.piece, currentPiece.row, currentPiece.col)) {
        //alert('Game Over! Your score: ' + tetrisScore);
        //stopTetrisGame();
        gameOver();
    }
}

// メインゲームループ
function gameLoop(currentTime = 0) {

    const deltaTime = currentTime - lastTime;
    lastTime = currentTime;

    dropCounter += deltaTime * fallSpeed / 1000;
    if (dropCounter > 1) {
        moveDown();
        dropCounter = 0;
    }

    drawTetris();
    tetrisLoop = setTimeout(() => requestAnimationFrame(gameLoop), 1000 / FPS);
}

// 下に移動
function moveDown() {
    if (!collision(currentPiece.piece, currentPiece.row + 1, currentPiece.col)) {
        currentPiece.row++;
    } else {
        lockPiece();
        checkRows();
        createNewPiece();
        checkGameOver();
    }
}

// 左に移動
function moveLeft() {
    if (!collision(currentPiece.piece, currentPiece.row, currentPiece.col - 1)) {
        currentPiece.col--;
    }
}

// 右に移動
function moveRight() {
    if (!collision(currentPiece.piece, currentPiece.row, currentPiece.col + 1)) {
        currentPiece.col++;
    }
}

// 回転
function rotate() {
    const rotated = currentPiece.piece[0].map((_, i) => currentPiece.piece.map(row => row[i]).reverse());
    if (!collision(rotated, currentPiece.row, currentPiece.col)) {
        currentPiece.piece = rotated;
    }
}

// キーボード入力の処理
function handleTetrisKeydown(event) {
    switch(event.keyCode) {
        case 37: // 左矢印
            moveLeft();
            break;
        case 39: // 右矢印
            moveRight();
            break;
        case 40: // 下矢印
            moveDown();
            break;
        case 38: // 上矢印
            rotate();
            break;
    }
    drawTetris();
}

// 落下速度を設定する関数
function setFallSpeed(speed) {
    fallSpeed = speed;
}

// テトリスゲームを開始
function startTetrisGame() {
    document.getElementById('tetrisControls').style.display = 'block';
    document.removeEventListener('keydown', handleTetrisKeydown);
    document.addEventListener('keydown', handleTetrisKeydown);
    initTetris();
    lastTime = 0;
    dropCounter = 0;
    tetrisLoop = requestAnimationFrame(gameLoop);
}

function startTetrisGameNotClear() {
    document.getElementById('tetrisControls').style.display = 'block';
    document.removeEventListener('keydown', handleTetrisKeydown);
    document.addEventListener('keydown', handleTetrisKeydown);
    initTetrisNotClear();
    lastTime = 0;
    dropCounter = 0;
    tetrisLoop = requestAnimationFrame(gameLoop);
}

// テトリスゲームを終了
function stopTetrisGame() {
    clearTimeout(tetrisLoop);
    document.removeEventListener('keydown', handleTetrisKeydown);
    document.getElementById('tetrisControls').style.display = 'none';
    grid.clearCells();
    grid.draw();
}



// イベントリスナーの設定
document.getElementById('startClearTetrisBtn').addEventListener('click', startTetrisGame);
document.getElementById('startTetrisBtn').addEventListener('click', startTetrisGameNotClear);
document.getElementById('stopTetrisBtn').addEventListener('click', stopTetrisGame);

// 落下速度を更新するイベントリスナー
document.getElementById('updateFallSpeedBtn').addEventListener('click', () => {
    const newSpeed = parseFloat(document.getElementById('fallSpeedInput').value);
    if (!isNaN(newSpeed) && newSpeed >= 0.1 && newSpeed <= 10) {
        setFallSpeed(newSpeed);
    } else {
        alert('Please enter a valid speed between 0.1 and 10');
    }
});

// テトリスゲームを表示するボタンのイベントリスナー
document.getElementById('showTetrisBtn').addEventListener('click', () => {
    document.getElementById('tetrisControls').style.display = 'block';
});


// 色が白かどうかを判定する関数
function isWhite(color) {
    return color.r === 255 && color.g === 255 && color.b === 255;
}

// ゲームオーバー処理
function gameOver() {
    //alert('Game Over! Your score: ' + tetrisScore);
    stopTetrisGame();
}


//#endregion

