
let WORD = "";
let MAX_ATTEMPTS = 6;
let currentAttempt = 0;
let VALID_WORDS = [];
let wins = 0;
let losses = 0;
let gameOver = false;
let loadRequest = 0;

// Get elements from the HTML file
const grid = document.getElementById('grid');
const input = document.getElementById('guess-input');
const message = document.getElementById('message');
const playAgainBtn = document.getElementById('play-again-btn');
const difficulty = document.getElementById('difficulty');
const attempts = document.getElementById('attempts');
const winsDisplay = document.getElementById('wins');
const lossesDisplay = document.getElementById('losses');

// Allow players to submit using the Enter key
input.addEventListener("keydown", function (e) {
    if (e.key === "Enter") {
        submitGuess();
    }
});

// Start a new game when difficulty changes
difficulty.addEventListener("change", function () {
    resetGame();
});

// Create the game board
function createGrid() {
    for (let i = 0; i < MAX_ATTEMPTS; i++) {
        const row = document.createElement('div');
        row.className = 'row';

        for (let j = 0; j < 5; j++) {
            const tile = document.createElement('div');
            tile.className = 'tile';
            row.appendChild(tile);
        }

        grid.appendChild(row);
    }
}

// Update the remaining attempts
function updateAttempts() {
    attempts.textContent = "Attempts Remaining: " +
        (MAX_ATTEMPTS - currentAttempt);
}

// Update the player's statistics
function updateStatistics() {
    winsDisplay.textContent = "Wins: " + wins;
    lossesDisplay.textContent = "Losses: " + losses;
}

// Check the player's guess
function submitGuess() {
    if (!WORD || gameOver) return;

    const guess = input.value.trim().toUpperCase();

    if (guess.length !== 5) {
        message.textContent = "Please enter a five-letter word.";
        input.focus();
        return;
    }

    if (!VALID_WORDS.includes(guess.toLowerCase())) {
        message.textContent = "This word is not in the word list.";
        input.focus();
        return;
    }

    const row = grid.children[currentAttempt];
    const tiles = row.children;

    // Count the letters in the correct word
    const letterCount = {};

    for (let letter of WORD) {
        letterCount[letter] = (letterCount[letter] || 0) + 1;
    }

    // Check letters in the correct position
    for (let i = 0; i < 5; i++) {
        const tile = tiles[i];
        tile.textContent = guess[i];

        if (guess[i] === WORD[i]) {
            tile.classList.add("correct");
            letterCount[guess[i]]--;
        }
    }

    // Check letters in the wrong position
    for (let i = 0; i < 5; i++) {
        const tile = tiles[i];

        if (!tile.classList.contains("correct")) {
            if (WORD.includes(guess[i]) && letterCount[guess[i]] > 0) {
                tile.classList.add("present");
                letterCount[guess[i]]--;
            } else {
                tile.classList.add("absent");
            }
        }
    }

    currentAttempt++;
    updateAttempts();

    input.value = "";
    input.focus();

    // Check if the player wins
    if (guess === WORD) {
        message.textContent = "Congratulations! You guessed the word!";
        wins++;
        gameOver = true;
        input.disabled = true;
        updateStatistics();
    }

    // Check if the player loses
    else if (currentAttempt === MAX_ATTEMPTS) {
        message.textContent = `Game Over! The correct word was ${WORD}.`;
        losses++;
        gameOver = true;
        input.disabled = true;
        updateStatistics();
    }

    else {
        message.textContent = "Keep guessing!";
    }
}

// Load a random word from the JSON file
async function loadWord() {
    const request = ++loadRequest;

    try {
        const response = await fetch("data/words.json");

        if (!response.ok) {
            throw new Error("Word list could not be loaded.");
        }

        const words = await response.json();

        if (request !== loadRequest) return;

        VALID_WORDS = words
            .filter(word => typeof word === "string" && /^[a-zA-Z]{5}$/.test(word))
            .map(word => word.toLowerCase());

        if (VALID_WORDS.length === 0) {
            throw new Error("No valid words found.");
        }

        WORD = VALID_WORDS[
            Math.floor(Math.random() * VALID_WORDS.length)
        ].toUpperCase();

        message.textContent = "Start guessing!";
        input.disabled = false;
        input.focus();

    } catch (err) {
        if (request !== loadRequest) return;

        console.error("Failed to load word list", err);
        message.textContent = "Error loading word list.";
        input.disabled = true;
    }
}

// Restart the game
function resetGame() {
    MAX_ATTEMPTS = Number(difficulty.value);
    currentAttempt = 0;
    gameOver = false;
    WORD = "";

    input.disabled = true;
    input.value = "";

    message.textContent = "Loading game...";
    grid.innerHTML = "";

    createGrid();
    updateAttempts();
    loadWord();
}

// Start the game
updateStatistics();
resetGame();
