// LAYER MANAGEMENT
function showLayer(layerName) {
    const layers = document.querySelectorAll('.layer');
    layers.forEach(layer => {
        layer.classList.remove('active');
    });
    
    const targetLayer = document.getElementById(layerName);
    if (targetLayer) {
        targetLayer.classList.add('active');
        targetLayer.scrollTop = 0;
    }
}

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    showLayer('pambuka');
    
    document.body.style.opacity = '0';
    document.body.style.transition = 'opacity 0.5s ease';
    
    setTimeout(() => {
        document.body.style.opacity = '1';
    }, 100);
});

// GAME VARIABLES
let gameState = {
    character: null,
    currentLevel: 1,
    score: 0,
    health: 3,
    timeLeft: 60,
    collectedItems: [],
    gameActive: false,
    playerPosition: { x: 50, y: 50 },
    gameTimer: null
};

// CHARACTER DATA
const characters = [
    { id: 0, name: "Kesatria", icon: "🦸", power: "Double Score" },
    { id: 1, name: "Pendekar", icon: "🧙", power: "Extra Time" },
    { id: 2, name: "Puteri", icon: "👸", power: "Extra Health" }
];

// LEVEL DATA
const levels = [
    {
        id: 1,
        name: "Hutan Angka",
        numbers: [1, 2, 3, 4, 5],
        enemyCount: 3,
        timeLimit: 60
    },
    {
        id: 2,
        name: "Gua Sandhangan", 
        numbers: [6, 7, 8, 9, 10],
        enemyCount: 4,
        timeLimit: 75
    },
    {
        id: 3,
        name: "Istana Puluhan",
        numbers: [11, 12, 15, 20, 25],
        enemyCount: 5,
        timeLimit: 90
    },
    {
        id: 4,
        name: "Menara Ratusan",
        numbers: [30, 40, 50, 100, 200],
        enemyCount: 6,
        timeLimit: 120
    },
    {
        id: 5,
        name: "Kerajaan Final",
        numbers: [8, 17, 23, 35, 49],
        enemyCount: 8,
        timeLimit: 150
    }
];

// SELECT CHARACTER FUNCTION
function selectCharacter(charId) {
    gameState.character = characters[charId];
    document.getElementById('playerIcon').textContent = gameState.character.icon;
    document.querySelector('.character-selection').style.display = 'none';
    document.getElementById('levelSelection').style.display = 'block';
}

// START GAME FUNCTION
function startGame(levelId) {
    gameState.currentLevel = levelId;
    gameState.score = 0;
    gameState.health = 3;
    gameState.timeLeft = levels[levelId-1].timeLimit;
    gameState.collectedItems = [];
    gameState.gameActive = true;
    gameState.playerPosition = { x: 50, y: 50 };
    
    document.getElementById('levelSelection').style.display = 'none';
    document.getElementById('gameContent').style.display = 'block';
    
    updateHUD();
    generateCollectibles();
    generateEnemies();
    startTimer();
    
    // Position player
    const player = document.getElementById('player');
    player.style.left = '50%';
    player.style.top = '50%';
}

// UPDATE HUD
function updateHUD() {
    document.getElementById('health').textContent = gameState.health;
    document.getElementById('score').textContent = gameState.score;
    document.getElementById('level').textContent = gameState.currentLevel;
    document.getElementById('time').textContent = gameState.timeLeft;
}

// GENERATE COLLECTIBLES
function generateCollectibles() {
    const collectiblesContainer = document.getElementById('collectibles');
    collectiblesContainer.innerHTML = '';
    
    const currentLevel = levels[gameState.currentLevel-1];
    
    currentLevel.numbers.forEach((number, index) => {
        const collectible = document.createElement('div');
        collectible.className = 'collectible';
        collectible.innerHTML = `
            <div class="collectible-icon">${convertToJawaNumber(number)}</div>
            <div class="collectible-value">${number}</div>
        `;
        collectible.style.left = `${20 + (index * 15)}%`;
        collectible.style.top = `${30 + (index * 10)}%`;
        collectible.onclick = () => collectItem(number, collectible);
        collectiblesContainer.appendChild(collectible);
    });
}

// GENERATE ENEMIES
function generateEnemies() {
    const enemiesContainer = document.getElementById('enemies');
    enemiesContainer.innerHTML = '';
    
    const enemyCount = levels[gameState.currentLevel-1].enemyCount;
    
    for (let i = 0; i < enemyCount; i++) {
        const enemy = document.createElement('div');
        enemy.className = 'enemy';
        enemy.innerHTML = '<div class="enemy-icon">👹</div>';
        enemy.style.left = `${70 + (i * 8)}%`;
        enemy.style.top = `${20 + (i * 15)}%`;
        enemy.onclick = () => startBattle(enemy);
        enemiesContainer.appendChild(enemy);
    }
}

// MOVE PLAYER FUNCTION
function movePlayer(direction) {
    if (!gameState.gameActive) return;
    
    const player = document.getElementById('player');
    const step = 10;
    
    switch(direction) {
        case 'left':
            gameState.playerPosition.x = Math.max(0, gameState.playerPosition.x - step);
            break;
        case 'right':
            gameState.playerPosition.x = Math.min(90, gameState.playerPosition.x + step);
            break;
        case 'up':
            gameState.playerPosition.y = Math.max(0, gameState.playerPosition.y - step);
            break;
        case 'down':
            gameState.playerPosition.y = Math.min(90, gameState.playerPosition.y + step);
            break;
    }
    
    player.style.left = `${gameState.playerPosition.x}%`;
    player.style.top = `${gameState.playerPosition.y}%`;
}

// COLLECT ITEM FUNCTION
function collectItem(number, element) {
    if (!gameState.gameActive) return;
    
    gameState.collectedItems.push(number);
    gameState.score += 50;
    element.style.display = 'none';
    
    showFloatingText(`+50`, element);
    updateHUD();
    
    if (gameState.collectedItems.length === levels[gameState.currentLevel-1].numbers.length) {
        levelComplete();
    }
}

// START BATTLE FUNCTION
function startBattle(enemy) {
    if (!gameState.gameActive) return;
    
    document.getElementById('gameContent').style.display = 'none';
    document.getElementById('battleScreen').style.display = 'block';
    
    const currentLevel = levels[gameState.currentLevel-1];
    const randomNumber = currentLevel.numbers[Math.floor(Math.random() * currentLevel.numbers.length)];
    
    document.getElementById('battleQuestion').textContent = `Tebak angka Jawa untuk: ${randomNumber}`;
    
    const optionsContainer = document.getElementById('battleOptions');
    optionsContainer.innerHTML = '';
    
    const correctAnswer = convertToJawaNumber(randomNumber);
    const options = [correctAnswer];
    
    while (options.length < 4) {
        const wrongNumber = currentLevel.numbers[Math.floor(Math.random() * currentLevel.numbers.length)];
        const wrongAnswer = convertToJawaNumber(wrongNumber);
        if (!options.includes(wrongAnswer)) {
            options.push(wrongAnswer);
        }
    }
    
    options.sort(() => Math.random() - 0.5);
    
    options.forEach((option, index) => {
        const button = document.createElement('button');
        button.className = 'battle-option';
        button.textContent = option;
        button.onclick = () => checkBattleAnswer(option === correctAnswer, enemy);
        optionsContainer.appendChild(button);
    });
}

// CHECK BATTLE ANSWER
function checkBattleAnswer(isCorrect, enemy) {
    if (isCorrect) {
        gameState.score += 100;
        showFloatingText(`+100`, document.querySelector('.battle-content'));
        enemy.style.display = 'none';
    } else {
        gameState.health--;
        if (gameState.health <= 0) {
            gameOver();
            return;
        }
    }
    
    updateHUD();
    document.getElementById('battleScreen').style.display = 'none';
    document.getElementById('gameContent').style.display = 'block';
}

// USE SPECIAL POWER
function useSpecialPower() {
    if (!gameState.gameActive) return;
    
    switch(gameState.character.id) {
        case 0:
            gameState.score *= 2;
            showFloatingText(`Double Score!`, document.getElementById('player'));
            break;
        case 1:
            gameState.timeLeft += 30;
            showFloatingText(`+30 Time!`, document.getElementById('player'));
            break;
        case 2:
            gameState.health++;
            showFloatingText(`+1 Health!`, document.getElementById('player'));
            break;
    }
    updateHUD();
}

// LEVEL COMPLETE
function levelComplete() {
    gameState.gameActive = false;
    clearInterval(gameState.gameTimer);
    
    const bonus = gameState.timeLeft * 10;
    gameState.score += bonus;
    
    setTimeout(() => {
        alert(`Level ${gameState.currentLevel} Complete!\nBonus Time: +${bonus} points!\nTotal Score: ${gameState.score}`);
        
        if (gameState.currentLevel < levels.length) {
            document.getElementById('gameContent').style.display = 'none';
            document.getElementById('levelSelection').style.display = 'block';
        } else {
            gameComplete();
        }
    }, 500);
}

// GAME COMPLETE
function gameComplete() {
    gameState.gameActive = false;
    alert(`Selamat! Anda menyelesaikan semua level!\nFinal Score: ${gameState.score}\nAnda adalah Master Angka Jawa!`);
    showLayer('menu');
}

// GAME OVER
function gameOver() {
    gameState.gameActive = false;
    clearInterval(gameState.gameTimer);
    setTimeout(() => {
        alert(`Game Over!\nFinal Score: ${gameState.score}`);
        showLayer('menu');
    }, 500);
}

// TIMER FUNCTION
function startTimer() {
    gameState.gameTimer = setInterval(() => {
        if (!gameState.gameActive) {
            clearInterval(gameState.gameTimer);
            return;
        }
        
        gameState.timeLeft--;
        updateHUD();
        
        if (gameState.timeLeft <= 0) {
            clearInterval(gameState.gameTimer);
            gameOver();
        }
    }, 1000);
}

// UTILITY FUNCTIONS
function convertToJawaNumber(number) {
    const jawaNumbers = {
        0: '꧐', 1: '꧑', 2: '꧒', 3: '꧓', 4: '꧔', 5: '꧕',
        6: '꧖', 7: '꧗', 8: '꧘', 9: '꧙', 10: '꧑꧐',
        11: '꧑꧑', 12: '꧑꧒', 13: '꧑꧓', 14: '꧑꧔', 15: '꧑꧕',
        16: '꧑꧖', 17: '꧑꧗', 18: '꧑꧘', 19: '꧑꧙', 20: '꧒꧐',
        21: '꧒꧑', 22: '꧒꧒', 23: '꧒꧓', 24: '꧒꧔', 25: '꧒꧕',
        30: '꧓꧐', 35: '꧓꧕', 40: '꧔꧐', 48: '꧔꧘', 49: '꧔꧙',
        50: '꧕꧐', 100: '꧑꧐꧐', 200: '꧒꧐꧐'
    };
    return jawaNumbers[number] || number.toString();
}

function showFloatingText(text, element) {
    const floatingText = document.createElement('div');
    floatingText.className = 'floating-text';
    floatingText.textContent = text;
    floatingText.style.position = 'absolute';
    floatingText.style.left = element.offsetLeft + 'px';
    floatingText.style.top = element.offsetTop + 'px';
    floatingText.style.color = '#27ae60';
    floatingText.style.fontWeight = 'bold';
    floatingText.style.fontSize = '1.2em';
    floatingText.style.pointerEvents = 'none';
    floatingText.style.zIndex = '100';
    floatingText.style.animation = 'floatUp 1s ease-out forwards';
    
    document.querySelector('.game-board').appendChild(floatingText);
    
    setTimeout(() => {
        floatingText.remove();
    }, 1000);
}

// Add floating text animation
const style = document.createElement('style');
style.textContent = `
    @keyframes floatUp {
        0% { transform: translateY(0); opacity: 1; }
        100% { transform: translateY(-50px); opacity: 0; }
    }
`;
document.head.appendChild(style);

// GLADHEN FUNCTIONS
const gladhenSoal = [
    {
        id: 1,
        soal: "ibu tumbas <strong>5</strong> kilogram beras, <strong>3</strong> kilogram gula, lan <strong>2</strong> kilogram tepung.",
        jawaban: "ꦲꦶꦧꦸꦠꦸꦩ꧀ꦧꦱ꧀꧇꧕꧇ꦏꦶꦭꦺꦴꦒꦿꦩ꧀ꦧꦼꦫꦱ꧀꧇꧓꧇ꦏꦶꦭꦺꦴꦒꦿꦩ꧀ꦒꦸꦭ꧈ꦭꦤ꧀꧇꧒꧇ꦏꦶꦭꦺꦴꦒꦿꦩ꧀ꦠꦼꦥꦸꦁ",
    },
    {
        id: 2,
        soal: "Bapak nduwe <strong>15</strong> pitik. dina iki, pitike bapak ngendhog <strong>7</strong>",
        jawaban: "ꦧꦥꦏꦸꦤ꧀ꦢꦸꦮꦼ꧇꧑꧕꧇ꦥꦶꦠꦶꦏ꧀꧈ꦢꦶꦤꦲꦶꦏꦶꦥꦶꦠꦶꦏꦺꦧꦥꦏ꧀ꦔꦼꦤ꧀ꦣꦺꦴꦓ꧀꧇꧗꧇",
    },
    {
        id: 3,
        soal: "Ing perpustakaan, ana <strong>25</strong> buku cerita, <strong>18</strong> buku ilmu, lan <strong>12</strong> buku komik.",
        jawaban: "ꦲꦶꦔꦥꦼꦂꦥꦸꦱ꧀ꦠꦏꦲꦤ꧀ꦲꦤ꧇꧒꧕꧇ꦧꦸꦏꦸꦕꦿꦶꦠ꧈꧇꧑꧘꧇ꦧꦸꦏꦸꦲꦶꦭ꧀ꦩꦸ꧈ꦭꦤ꧀꧇꧑꧒꧇ꦧꦸꦏꦸꦏꦺꦴꦩꦶꦏ꧀꧈",
    },
    {
        id: 4,
        soal: "Budi bali sekolah jam <strong>15.45</strong> amerga ana pramuka",
        jawaban: "ꦧꦸꦢꦶꦧꦭꦶꦱꦼꦏꦺꦴꦭꦃꦗꦩ꧀꧇꧑꧕꧈꧔꧕꧇ꦲꦩꦼꦂꦒꦲꦤꦥꦿꦩꦸꦏ",
    },
    {
        id: 5,
        soal: "seka omahe sarah tekan kampus kuwi jarake <strong>12</strong> kilometer",
        jawaban: "ꦱꦼꦏꦲꦺꦴꦩꦲꦺꦱꦫꦃꦠꦼꦏꦤ꧀ꦏꦩ꧀ꦥꦸꦱ꧀ꦑꦈꦮꦶꦗꦫꦏꦺ꧇꧑꧒꧇ꦏꦶꦭꦺꦴꦩꦺꦠꦼꦂ",
    }
];

function checkAnswer(soalId) {
    const input = document.querySelectorAll('.jawaban-input')[soalId-1];
    const feedback = document.getElementById(`feedback${soalId}`);
    const jawabanUser = input.value.trim();
    const jawabanBenar = gladhenSoal[soalId-1].jawaban;
    
    if (jawabanUser === jawabanBenar) {
        feedback.innerHTML = `<div class="feedback-correct"><i class="fas fa-check-circle"></i> Bener! ${gladhenSoal[soalId-1].penjelasan}</div>`;
        feedback.style.display = 'block';
        input.style.borderColor = '#27ae60';
        updateScore(10);
    } else if (jawabanUser === '') {
        feedback.innerHTML = `<div class="feedback-warning"><i class="fas fa-exclamation-triangle"></i> Tulis jawabanmu dulu!</div>`;
        feedback.style.display = 'block';
    } else {
        feedback.innerHTML = `<div class="feedback-incorrect"><i class="fas fa-times-circle"></i> Salah. Jawaban bener: ${jawabanBenar} - ${gladhenSoal[soalId-1].penjelasan}</div>`;
        feedback.style.display = 'block';
        input.style.borderColor = '#e74c3c';
    }
}

function updateScore(points) {
    const totalScoreElement = document.getElementById('totalScore');
    let currentScore = parseInt(totalScoreElement.textContent) || 0;
    currentScore += points;
    totalScoreElement.textContent = currentScore;
}

function submitGladhen() {
    const totalScore = parseInt(document.getElementById('totalScore').textContent) || 0;
    const maxScore = gladhenSoal.length * 10;
    
    let message = '';
    if (totalScore === maxScore) {
        message = `🎉 Luar biasa! Nilai sempurna ${totalScore}/${maxScore}!`;
    } else if (totalScore >= maxScore * 0.7) {
        message = `👍 Bagus! Nilai ${totalScore}/${maxScore}. Terus berlatih!`;
    } else {
        message = `💪 Nilai ${totalScore}/${maxScore}. Ayo belajar lagi!`;
    }
    
    alert(`Gladhen Selesai!\n${message}`);
}

// Auto-focus next input on Enter
document.addEventListener('DOMContentLoaded', function() {
    const inputs = document.querySelectorAll('.jawaban-input');
    inputs.forEach((input, index) => {
        input.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                checkAnswer(index + 1);
                if (inputs[index + 1]) {
                    inputs[index + 1].focus();
                }
            }
        });
    });
});
// Keyboard Functions
let currentInput = null;

function showKeyboard(inputElement) {
    currentInput = inputElement;
    const keyboard = document.getElementById('jawaKeyboard');
    keyboard.classList.add('active');
}

function closeKeyboard() {
    const keyboard = document.getElementById('jawaKeyboard');
    keyboard.classList.remove('active');
    currentInput = null;
}

function insertCharacter(char) {
    if (currentInput) {
        const start = currentInput.selectionStart;
        const end = currentInput.selectionEnd;
        const value = currentInput.value;
        
        currentInput.value = value.substring(0, start) + char + value.substring(end);
        currentInput.selectionStart = currentInput.selectionEnd = start + char.length;
        currentInput.focus();
    }
}

function insertSpace() {
    insertCharacter(' ');
}

function backspace() {
    if (currentInput) {
        const start = currentInput.selectionStart;
        const end = currentInput.selectionEnd;
        const value = currentInput.value;
        
        if (start === end && start > 0) {
            currentInput.value = value.substring(0, start - 1) + value.substring(end);
            currentInput.selectionStart = currentInput.selectionEnd = start - 1;
        } else if (start !== end) {
            currentInput.value = value.substring(0, start) + value.substring(end);
            currentInput.selectionStart = currentInput.selectionEnd = start;
        }
        currentInput.focus();
    }
}

// Enhanced Keyboard Functions
function switchTab(tabName) {
    // Hide all tab contents
    const tabContents = document.querySelectorAll('.keyboard-tab-content');
    tabContents.forEach(tab => tab.classList.remove('active'));
    
    // Show selected tab content
    const selectedTab = document.getElementById(`tab-${tabName}`);
    if (selectedTab) {
        selectedTab.classList.add('active');
    }
    
    // Update tab buttons
    const tabButtons = document.querySelectorAll('.tab-btn');
    tabButtons.forEach(btn => btn.classList.remove('active'));
    
    const activeButton = document.querySelector(`[data-tab="${tabName}"]`);
    if (activeButton) {
        activeButton.classList.add('active');
    }
    
    // Scroll to top of keyboard content
    const keyboardContainer = document.querySelector('.keyboard-container');
    if (keyboardContainer) {
        keyboardContainer.scrollTop = 0;
    }
}

// Initialize enhanced keyboard
document.addEventListener('DOMContentLoaded', function() {
    // Add keyboard toggle button to each input
    const inputs = document.querySelectorAll('.jawaban-input');
    inputs.forEach(input => {
        const container = input.parentElement;
        const keyboardBtn = document.createElement('button');
        keyboardBtn.type = 'button';
        keyboardBtn.className = 'keyboard-toggle';
        keyboardBtn.innerHTML = '<i class="fas fa-keyboard"></i> Aksara Jawa';
        keyboardBtn.onclick = () => showKeyboard(input);
        container.appendChild(keyboardBtn);
    });
    
    // Add event listeners to tab buttons
    const tabButtons = document.querySelectorAll('.tab-btn');
    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            switchTab(button.getAttribute('data-tab'));
        });
    });
    
    // Add event listeners to keyboard keys
    const keys = document.querySelectorAll('.keyboard-key[data-key]');
    keys.forEach(key => {
        key.addEventListener('click', () => {
            insertCharacter(key.getAttribute('data-key'));
        });
    });
    
    // Close keyboard when clicking outside
    document.getElementById('jawaKeyboard').addEventListener('click', (e) => {
        if (e.target.id === 'jawaKeyboard') {
            closeKeyboard();
        }
    });
    
    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        if (currentInput && e.key === 'Escape') {
            closeKeyboard();
        }
    });
});

// Enhanced insert character function for complex aksara
function insertCharacter(char) {
    if (currentInput) {
        const start = currentInput.selectionStart;
        const end = currentInput.selectionEnd;
        const value = currentInput.value;
        
        // Handle special characters that need to be combined
        if (char.includes('꦳') || char.includes('꧀')) {
            // For mahaprana and pangkon, insert at cursor position
            currentInput.value = value.substring(0, start) + char + value.substring(end);
            currentInput.selectionStart = currentInput.selectionEnd = start + char.length;
        } else {
            // Regular character insertion
            currentInput.value = value.substring(0, start) + char + value.substring(end);
            currentInput.selectionStart = currentInput.selectionEnd = start + char.length;
        }
        
        currentInput.focus();
        
        // Trigger input event for real-time validation
        currentInput.dispatchEvent(new Event('input', { bubbles: true }));
    }
}

// Enhanced backspace function for complex aksara
function backspace() {
    if (currentInput) {
        const start = currentInput.selectionStart;
        const end = currentInput.selectionEnd;
        const value = currentInput.value;
        
        if (start === end && start > 0) {
            // Check if we're deleting a combined character
            const beforeCursor = value.substring(0, start);
            const lastChar = beforeCursor.charAt(start - 1);
            
            // For combined characters, we might want to delete the whole combination
            // This is a simplified version - you might want to enhance this
            currentInput.value = value.substring(0, start - 1) + value.substring(end);
            currentInput.selectionStart = currentInput.selectionEnd = start - 1;
        } else if (start !== end) {
            currentInput.value = value.substring(0, start) + value.substring(end);
            currentInput.selectionStart = currentInput.selectionEnd = start;
        }
        currentInput.focus();
        
        // Trigger input event
        currentInput.dispatchEvent(new Event('input', { bubbles: true }));
    }
}

// Enhanced showKeyboard function
function showKeyboard(inputElement) {
    currentInput = inputElement;
    const keyboard = document.getElementById('jawaKeyboard');
    keyboard.classList.add('active');
    
    // Reset to first tab (Aksara Dasar)
    switchTab('aksara');
    
    // Focus the input
    inputElement.focus();
}

// Function to insert multiple characters (for complex combinations)
function insertAksaraCombination(baseChar, sandhangan) {
    if (currentInput) {
        insertCharacter(baseChar);
        insertCharacter(sandhangan);
    }
}

// Utility function to check if text contains valid aksara jawa
function isValidAksaraJawa(text) {
    // Basic validation - you can enhance this with more complex rules
    const jawaRegex = /[\uA980-\uA9DF]/;
    return jawaRegex.test(text);
}

// Update checkAnswer function to handle new soal IDs
function checkAnswer(soalId) {
    if (soalId > 5) {
        // Handle new questions (you'll need to add the correct answers)
        const input = document.querySelectorAll('.jawaban-input')[soalId-1];
        const feedback = document.getElementById(`feedback${soalId}`);
        const jawabanUser = input.value.trim();
        
        // For now, just show a generic message
        feedback.innerHTML = `<div class="feedback-warning"><i class="fas fa-info-circle"></i> Jawaban sedang diperiksa...</div>`;
        feedback.style.display = 'block';
        return;
    }
    
    // Existing checkAnswer logic for questions 1-5
    const input = document.querySelectorAll('.jawaban-input')[soalId-1];
    const feedback = document.getElementById(`feedback${soalId}`);
    const jawabanUser = input.value.trim();
    const jawabanBenar = gladhenSoal[soalId-1].jawaban;
    
    if (jawabanUser === jawabanBenar) {
        feedback.innerHTML = `<div class="feedback-correct"><i class="fas fa-check-circle"></i> Bener! Jawaban tepat.</div>`;
        feedback.style.display = 'block';
        input.style.borderColor = '#27ae60';
        updateScore(10);
    } else if (jawabanUser === '') {
        feedback.innerHTML = `<div class="feedback-warning"><i class="fas fa-exclamation-triangle"></i> Tulis jawabanmu dulu!</div>`;
        feedback.style.display = 'block';
    } else {
        feedback.innerHTML = `<div class="feedback-incorrect"><i class="fas fa-times-circle"></i> Salah. Jawaban bener: ${jawabanBenar}</div>`;
        feedback.style.display = 'block';
        input.style.borderColor = '#e74c3c';
    }
}

// Make showLayer function available globally
window.showLayer = showLayer;
window.selectCharacter = selectCharacter;
window.startGame = startGame;
window.movePlayer = movePlayer;
window.useSpecialPower = useSpecialPower;
window.checkAnswer = checkAnswer;
window.submitGladhen = submitGladhen;