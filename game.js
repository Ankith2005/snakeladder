let tog = 1;
let sixCount = 0;

// 🎵 Sounds
let rollingSound = new Audio('dice.mpeg');
let winSound = new Audio('win.mpeg');
let snakeSound = new Audio('snake.mpeg');
let ladderSound = new Audio('ladder.mpeg');

rollingSound.preload = "auto";
winSound.preload = "auto";
snakeSound.preload = "auto";
ladderSound.preload = "auto";

// 🧮 Positions
let p1sum = 0;
let p2sum = 0;

/* ---------------- HELPER: MOVE PIECE ---------------- */
function movePiece(player, pos, correction) {
    let piece = document.getElementById(player);
    piece.style.transition = "all linear 0.5s";

    if (pos < 10) {
        piece.style.left = `${(pos - 1) * 62}px`;
        piece.style.top = `${-correction}px`;
        return;
    }

    let row = Math.floor(pos / 10);
    let col = pos % 10;

    if (row % 2 !== 0) {
        piece.style.left = `${(col === 0 ? 9 : 9 - (col - 1)) * 62}px`;
        piece.style.top = `${(-row + (col === 0 ? 1 : 0)) * 62 - correction}px`;
    } else {
        piece.style.left = `${(col === 0 ? 0 : (col - 1)) * 62}px`;
        piece.style.top = `${(-row + (col === 0 ? 1 : 0)) * 62 - correction}px`;
    }
}

/* ---------------- MAIN GAME LOGIC ---------------- */
function play(player, psum, correction, num) {

    let oldSum, tempSum, finalSum;
    let isInvalidMove = false;

    // -------- SELECT PLAYER --------
    let currentSum = (psum === 'p1sum') ? p1sum : p2sum;

    oldSum = currentSum;
    tempSum = currentSum + num;

    // -------- INVALID MOVE (>100) --------
    if (tempSum > 100) {
        tempSum = oldSum;
        isInvalidMove = true;
    }

    // -------- APPLY TEMP POSITION --------
    currentSum = tempSum;

    // -------- SNAKES & LADDERS --------
    const jumps = {
        1: 38, 4: 14, 8: 30, 21: 42, 28: 76,
        32: 10, 36: 6, 48: 26, 50: 67, 62: 18,
        71: 92, 80: 99, 88: 24, 95: 56, 97: 78
    };

    finalSum = jumps[currentSum] || currentSum;

    // -------- SAVE BACK --------
    if (psum === 'p1sum') p1sum = finalSum;
    else p2sum = finalSum;

    /* -------- STEP 1: MOVE TO TEMP -------- */
    movePiece(player, tempSum, correction);

    /* -------- STEP 2: SNAKE / LADDER MOVE -------- */
    if (!isInvalidMove && finalSum !== tempSum) {

        setTimeout(() => {
            if (finalSum > tempSum) {
                ladderSound.currentTime = 0;
                ladderSound.play();
            } else {
                snakeSound.currentTime = 0;
                snakeSound.play();
            }

            movePiece(player, finalSum, correction);
        }, 600);
    }

    /* -------- WIN AFTER MOVEMENT -------- */
    if (finalSum === 100) {
        setTimeout(() => {
            winSound.currentTime = 0;
            winSound.play();

            setTimeout(() => {
                alert(player === 'p1' ? "Red Won !!" : "Yellow Won !!");
                location.reload();
            }, 400);
        }, finalSum !== tempSum ? 1200 : 600);
    }
}

/* ---------------- DICE BUTTON ---------------- */
document.getElementById("diceBtn").addEventListener("click", function () {

    // 🔓 Unlock sounds
    snakeSound.play(); snakeSound.pause();
    ladderSound.play(); ladderSound.pause();
    winSound.play(); winSound.pause();

    rollingSound.currentTime = 0;
    rollingSound.play();

    let num = Math.floor(Math.random() * 6) + 1;
    document.getElementById("dice").innerText = num;

    if (tog % 2 !== 0) {
        document.getElementById('tog').innerText = "Yellow's Turn : ";
        play('p1', 'p1sum', 0, num);
    } else {
        document.getElementById('tog').innerText = "Red's Turn : ";
        play('p2', 'p2sum', 55, num);
    }

    // 🎲 Extra turn logic
    if (num === 6) {
        sixCount++;
        if (sixCount === 3) {
            sixCount = 0;
            tog++;
        }
    } else {
        sixCount = 0;
        tog++;
    }
});
