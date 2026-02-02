// Game State
let gameState = {
    pattern: [],
    playerPattern: [],
    level: 1,
    score: 0,
    bestScore: localStorage.getItem('memoryBestScore') || 0,
    lives: 3,
    isPlaying: false,
    isWatching: false,
    difficulty: 'easy',
    speeds: {
        easy: 800,
        medium: 600,
        hard: 400
    }
};

// DOM Elements
const tiles = document.querySelectorAll('.pattern-tile');
const startBtn = document.getElementById('startBtn');
const resetBtn = document.getElementById('resetBtn');
const gameStatus = document.getElementById('gameStatus');
const levelDisplay = document.getElementById('levelDisplay');
const scoreDisplay = document.getElementById('scoreDisplay');
const bestDisplay = document.getElementById('bestDisplay');
const livesDisplay = document.getElementById('livesDisplay');
const difficultyBtns = document.querySelectorAll('.difficulty-btn');
const modal = document.getElementById('gameOverModal');
const playAgainBtn = document.getElementById('playAgainBtn');
const finalLevel = document.getElementById('finalLevel');
const finalScore = document.getElementById('finalScore');
const newRecordBadge = document.getElementById('newRecordBadge');

// Initialize
function init() {
    updateDisplay();
    setupEventListeners();
}

// Setup Event Listeners
function setupEventListeners() {
    startBtn.addEventListener('click', startGame);
    resetBtn.addEventListener('click', resetGame);
    playAgainBtn.addEventListener('click', playAgain);
    
    tiles.forEach(tile => {
        tile.addEventListener('click', () => handleTileClick(tile));
    });
    
    difficultyBtns.forEach(btn => {
        btn.addEventListener('click', () => setDifficulty(btn));
    });
}

// Set Difficulty
function setDifficulty(btn) {
    if (gameState.isPlaying) return;
    
    difficultyBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    gameState.difficulty = btn.dataset.difficulty;
}

// Start Game
function startGame() {
    if (gameState.isPlaying) return;
    
    gameState.isPlaying = true;
    gameState.pattern = [];
    gameState.playerPattern = [];
    gameState.level = 1;
    gameState.score = 0;
    gameState.lives = 3;
    
    updateDisplay();
    updateStatus('Get ready...', 'watching');
    disableTiles();
    
    setTimeout(() => {
        nextRound();
    }, 1000);
}

// Next Round
function nextRound() {
    gameState.playerPattern = [];
    addToPattern();
    updateStatus(`Level ${gameState.level} - Watch the pattern!`, 'watching');
    
    setTimeout(() => {
        playPattern();
    }, 1000);
}

// Add to Pattern
function addToPattern() {
    const randomIndex = Math.floor(Math.random() * tiles.length);
    gameState.pattern.push(randomIndex);
}

// Play Pattern
async function playPattern() {
    gameState.isWatching = true;
    disableTiles();
    
    const speed = gameState.speeds[gameState.difficulty];
    
    for (let i = 0; i < gameState.pattern.length; i++) {
        await wait(speed);
        await lightUpTile(gameState.pattern[i]);
    }
    
    gameState.isWatching = false;
    enableTiles();
    updateStatus('Your turn! Repeat the pattern!', 'your-turn');
}

// Light Up Tile
function lightUpTile(index) {
    return new Promise(resolve => {
        const tile = tiles[index];
        tile.classList.add('active');
        playSound(tile.dataset.color);
        
        setTimeout(() => {
            tile.classList.remove('active');
            resolve();
        }, 400);
    });
}

// Handle Tile Click
async function handleTileClick(tile) {
    if (!gameState.isPlaying || gameState.isWatching) return;
    
    const index = parseInt(tile.dataset.index);
    gameState.playerPattern.push(index);
    
    // Animate tile
    tile.classList.add('active');
    playSound(tile.dataset.color);
    setTimeout(() => {
        tile.classList.remove('active');
    }, 300);
    
    // Check if correct
    const currentStep = gameState.playerPattern.length - 1;
    
    if (gameState.playerPattern[currentStep] !== gameState.pattern[currentStep]) {
        // Wrong!
        handleWrongMove(tile);
        return;
    }
    
    // Check if pattern complete
    if (gameState.playerPattern.length === gameState.pattern.length) {
        // Correct!
        handleCorrectPattern();
    }
}

// Handle Wrong Move
function handleWrongMove(tile) {
    tile.classList.add('wrong');
    setTimeout(() => tile.classList.remove('wrong'), 500);
    
    gameState.lives--;
    updateLives();
    updateStatus('Wrong! Try again...', 'wrong');
    disableTiles();
    
    if (gameState.lives <= 0) {
        // Game Over
        setTimeout(() => {
            gameOver();
        }, 1500);
    } else {
        // Replay pattern
        setTimeout(() => {
            gameState.playerPattern = [];
            playPattern();
        }, 1500);
    }
}

// Handle Correct Pattern
function handleCorrectPattern() {
    disableTiles();
    
    // Calculate score
    const baseScore = 100;
    const difficultyMultiplier = {
        easy: 1,
        medium: 1.5,
        hard: 2
    };
    const levelBonus = gameState.level * 50;
    const scoreGained = Math.floor((baseScore + levelBonus) * difficultyMultiplier[gameState.difficulty]);
    
    gameState.score += scoreGained;
    gameState.level++;
    
    updateDisplay();
    updateStatus(`Correct! +${scoreGained} points!`, 'correct');
    
    // Celebrate
    celebrateSuccess();
    
    setTimeout(() => {
        nextRound();
    }, 2000);
}

// Celebrate Success
function celebrateSuccess() {
    tiles.forEach((tile, index) => {
        setTimeout(() => {
            tile.classList.add('active');
            setTimeout(() => {
                tile.classList.remove('active');
            }, 200);
        }, index * 100);
    });
}

// Game Over
function gameOver() {
    gameState.isPlaying = false;
    updateStatus('Game Over!', 'wrong');
    
    // Update best score
    if (gameState.score > gameState.bestScore) {
        gameState.bestScore = gameState.score;
        localStorage.setItem('memoryBestScore', gameState.bestScore);
        bestDisplay.textContent = gameState.bestScore;
        newRecordBadge.style.display = 'flex';
    } else {
        newRecordBadge.style.display = 'none';
    }
    
    // Show modal
    finalLevel.textContent = gameState.level - 1;
    finalScore.textContent = gameState.score;
    
    setTimeout(() => {
        modal.classList.add('show');
    }, 500);
}

// Play Again
function playAgain() {
    modal.classList.remove('show');
    setTimeout(() => {
        startGame();
    }, 300);
}

// Reset Game
function resetGame() {
    gameState.isPlaying = false;
    gameState.isWatching = false;
    gameState.pattern = [];
    gameState.playerPattern = [];
    gameState.level = 1;
    gameState.score = 0;
    gameState.lives = 3;
    
    updateDisplay();
    updateStatus('Click START to begin!', '');
    enableTiles();
    
    tiles.forEach(tile => {
        tile.classList.remove('active', 'wrong');
    });
}

// Update Display
function updateDisplay() {
    levelDisplay.textContent = gameState.level;
    scoreDisplay.textContent = gameState.score;
    bestDisplay.textContent = gameState.bestScore;
    updateLives();
}

// Update Lives
function updateLives() {
    const lifeElements = livesDisplay.querySelectorAll('.life');
    lifeElements.forEach((life, index) => {
        if (index >= gameState.lives) {
            life.classList.add('lost');
        } else {
            life.classList.remove('lost');
        }
    });
}

// Update Status
function updateStatus(text, className) {
    const statusText = document.querySelector('.status-text');
    statusText.textContent = text;
    
    gameStatus.className = 'game-status';
    if (className) {
        gameStatus.classList.add(className);
    }
}

// Disable Tiles
function disableTiles() {
    tiles.forEach(tile => {
        tile.disabled = true;
    });
}

// Enable Tiles
function enableTiles() {
    tiles.forEach(tile => {
        tile.disabled = false;
    });
}

// Play Sound (Visual feedback simulation)
function playSound(color) {
    // Create a brief visual pulse on the status bar to simulate sound
    const statusPulse = document.querySelector('.status-pulse');
    if (statusPulse) {
        statusPulse.style.animation = 'none';
        setTimeout(() => {
            statusPulse.style.animation = 'statusPulse 0.5s ease-out';
        }, 10);
    }
}

// Wait Helper
function wait(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

// Keyboard Support
document.addEventListener('keydown', (e) => {
    if (e.code === 'Space' && !gameState.isPlaying) {
        e.preventDefault();
        startGame();
    }
    
    if (e.code === 'KeyR') {
        resetGame();
    }
    
    // Number keys 1-9 for tiles
    if (e.key >= '1' && e.key <= '9' && !gameState.isWatching && gameState.isPlaying) {
        const index = parseInt(e.key) - 1;
        if (tiles[index]) {
            handleTileClick(tiles[index]);
        }
    }
});

// Prevent right-click menu on tiles
tiles.forEach(tile => {
    tile.addEventListener('contextmenu', (e) => {
        e.preventDefault();
    });
});

// Add touch feedback for mobile
tiles.forEach(tile => {
    tile.addEventListener('touchstart', (e) => {
        e.preventDefault();
        if (!gameState.isWatching && gameState.isPlaying) {
            handleTileClick(tile);
        }
    });
});

// Initialize game
init();

// Add visual feedback for when user returns to tab
document.addEventListener('visibilitychange', () => {
    if (!document.hidden && gameState.isPlaying && !gameState.isWatching) {
        updateStatus('Welcome back! Continue playing!', 'your-turn');
    }
});

// Add confetti effect for high scores
function createConfetti() {
    const colors = ['#ef4444', '#3b82f6', '#10b981', '#fbbf24', '#8b5cf6', '#ec4899'];
    
    for (let i = 0; i < 50; i++) {
        const confetti = document.createElement('div');
        confetti.style.position = 'fixed';
        confetti.style.width = '10px';
        confetti.style.height = '10px';
        confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        confetti.style.left = Math.random() * 100 + '%';
        confetti.style.top = '-10px';
        confetti.style.opacity = '1';
        confetti.style.borderRadius = '50%';
        confetti.style.pointerEvents = 'none';
        confetti.style.zIndex = '9999';
        
        document.body.appendChild(confetti);
        
        const duration = 2000 + Math.random() * 1000;
        const xMovement = (Math.random() - 0.5) * 200;
        
        confetti.animate([
            { transform: 'translateY(0) translateX(0) rotate(0deg)', opacity: 1 },
            { transform: `translateY(${window.innerHeight}px) translateX(${xMovement}px) rotate(${Math.random() * 720}deg)`, opacity: 0 }
        ], {
            duration: duration,
            easing: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)'
        }).onfinish = () => {
            confetti.remove();
        };
    }
}

// Trigger confetti on new record
const originalGameOver = gameOver;
gameOver = function() {
    originalGameOver.call(this);
    
    if (gameState.score > gameState.bestScore) {
        setTimeout(() => {
            createConfetti();
        }, 800);
    }
};
