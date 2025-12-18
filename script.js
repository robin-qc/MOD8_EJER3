// ------------ VARIABLES BASE (ORIGINALES) ------------
const board = document.getElementById("gameBoard");
const timerEl = document.getElementById("timer");
const movesEl = document.getElementById("moves");
const scoreEl = document.getElementById("score");
const resetBtn = document.getElementById("resetBtn");

let icons = ["🍎", "🍌", "🍇", "🍓", "🍉", "🍒", "🍑", "🍍"];
let cards = [];
let firstCard = null;
let secondCard = null;
let lock = false;

let moves = 0;
let score = 0;
let time = 0;
let timer = null;
let previewActive = false; // true mientras se muestran las cartas al inicio

// ------------ VARIABLES NUEVAS AÑADIDAS ------------
const pauseBtn = document.getElementById("pauseBtn");
const hintBtn = document.getElementById("hintBtn");
const themeBtn = document.getElementById("themeBtn");
const hintCountEl = document.getElementById("hintCount");
const victoryModal = document.getElementById("victoryModal");
const victoryTime = document.getElementById("victoryTime");
const victoryMoves = document.getElementById("victoryMoves");
const victoryScore = document.getElementById("victoryScore");
const victoryStars = document.getElementById("victoryStars");
const playAgainBtn = document.getElementById("playAgainBtn");
const shareBtn = document.getElementById("shareBtn");
const notification = document.getElementById("notification");
const bestTimeEl = document.getElementById("bestTime");
const bestScoreEl = document.getElementById("bestScore");
const gamesWonEl = document.getElementById("gamesWon");

// Estado adicional del juego
let gameState = {
    isPaused: false,
    hintsRemaining: 3,
    bestTime: localStorage.getItem('bestTime') || Infinity,
    bestScore: localStorage.getItem('bestScore') || 0,
    gamesWon: localStorage.getItem('gamesWon') || 0,
    soundEnabled: localStorage.getItem('soundEnabled') !== 'false',
    theme: localStorage.getItem('theme') || 'light'
};

// ------------ INICIALIZACIÓN MEJORADA ------------
function startGame(fromPreview = false) {
    // Código original
    moves = 0;
    score = 0;
    time = 0;
    firstCard = null;
    secondCard = null;
    lock = false;

    movesEl.textContent = moves;
    scoreEl.textContent = score;
    timerEl.textContent = "00:00";

    clearInterval(timer);

    // Si venimos de la vista previa, la variable `cards` ya contiene
    // la baraja en el mismo orden que se mostró. Si no, generamos y mezclamos.
    if (!fromPreview || !Array.isArray(cards) || cards.length === 0) {
        cards = [...icons, ...icons];
        shuffle(cards);
    }

    // Construir tablero a partir de `cards` (mantiene orden de la vista previa)
    board.innerHTML = "";
    cards.forEach((icon, index) => {
        const card = document.createElement("div");
        card.classList.add("card");
        card.dataset.icon = icon;
        card.dataset.index = index;
        card.textContent = "";

        board.appendChild(card);
    });

    // Iniciar temporizador
    startTimer();

    // Nuevas funcionalidades añadidas
    gameState.isPaused = false;
    gameState.hintsRemaining = 3;
    hintCountEl.textContent = gameState.hintsRemaining;
    pauseBtn.innerHTML = '<i class="fas fa-pause"></i> Pausar';
    
    // Aplicar tema guardado
    applyTheme();
    
    // Actualizar estadísticas en UI
    updateStatsUI();
    
    // Mostrar notificación de inicio
    showNotification('¡Comienza el juego! Encuentra todas las parejas 🎯', 'info');
    
    // Reproducir sonido si está activado
    playSound('start');
}

// ------------ FUNCIONES ORIGINALES (SIN MODIFICAR) ------------
function shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
}

function startTimer() {
    timer = setInterval(() => {
        time++;
        const min = String(Math.floor(time / 60)).padStart(2, "0");
        const sec = String(time % 60).padStart(2, "0");
        timerEl.textContent = `${min}:${sec}`;
    }, 1000);
}

board.addEventListener("click", (e) => {
    const card = e.target;

    if (previewActive) return; // ignorar clics durante la vista previa

    if (!card.classList.contains("card")) return;
    if (lock) return;
    if (card.classList.contains("revealed")) return;
    if (gameState.isPaused) return;

    revealCard(card);

    if (!firstCard) {
        firstCard = card;
    } else {
        secondCard = card;
        checkMatch();
    }
});

function revealCard(card) {
    card.classList.add("revealed");
    card.textContent = card.dataset.icon;
    playSound('flip');
}

function hideCard(card) {
    card.classList.remove("revealed");
    card.textContent = "";
}

function checkMatch() {
    lock = true;
    moves++;
    movesEl.textContent = moves;

    const isMatch = firstCard.dataset.icon === secondCard.dataset.icon;

    if (isMatch) {
        firstCard.classList.add("matched");
        secondCard.classList.add("matched");

        score += 10;
        scoreEl.textContent = score;
        
        // Efecto adicional para match
        createMatchEffect(firstCard);
        createMatchEffect(secondCard);
        
        playSound('match');
        showNotification('¡Pareja encontrada! +10 puntos 🎉', 'success');

        resetSelection();
        checkWin();
    } else {
        // Efecto de error
        firstCard.classList.add('shake');
        secondCard.classList.add('shake');
        
        playSound('error');
        showNotification('¡Ups! Intenta de nuevo 😅', 'error');
        
        setTimeout(() => {
            hideCard(firstCard);
            hideCard(secondCard);
            firstCard.classList.remove('shake');
            secondCard.classList.remove('shake');
            resetSelection();
        }, 900);
    }
}

function resetSelection() {
    firstCard = null;
    secondCard = null;
    lock = false;
}

function checkWin() {
    const matchedCards = document.querySelectorAll(".matched");
    if (matchedCards.length === cards.length) {
        clearInterval(timer);
        
        // Actualizar estadísticas
        updateStatistics();
        
        // Mostrar modal de victoria
        showVictoryModal();
        
        // Mostrar notificación
        showNotification('¡Felicidades! Has ganado el juego 🏆', 'success');
        
        // Reproducir sonido de victoria
        playSound('victory');
    }
}

// ------------ NUEVAS FUNCIONALIDADES AÑADIDAS ------------

// Sistema de pausa
function togglePause() {
    if (previewActive) { showNotification('Espera a que termine la vista previa', 'info'); return; }
    gameState.isPaused = !gameState.isPaused;
    
    if (gameState.isPaused) {
        clearInterval(timer);
        pauseBtn.innerHTML = '<i class="fas fa-play"></i> Continuar';
        showNotification('Juego en pausa ⏸️', 'info');
    } else {
        startTimer();
        pauseBtn.innerHTML = '<i class="fas fa-pause"></i> Pausar';
        showNotification('¡Continuamos! ▶️', 'success');
    }
    
    playSound('click');
}

// Sistema de pistas
function useHint() {
    if (previewActive) { showNotification('Espera a que termine la vista previa', 'info'); return; }
    if (gameState.hintsRemaining <= 0 || lock || gameState.isPaused) {
        showNotification('No tienes pistas disponibles 😔', 'error');
        return;
    }
    
    // Encontrar dos cartas no emparejadas
    const unrevealedCards = Array.from(document.querySelectorAll('.card:not(.revealed):not(.matched)'));
    
    if (unrevealedCards.length < 2) {
        showNotification('No hay cartas para mostrar 😅', 'info');
        return;
    }
    
    // Usar una pista
    gameState.hintsRemaining--;
    hintCountEl.textContent = gameState.hintsRemaining;
    
    // Encontrar una pareja
    let foundMatch = false;
    
    for (let i = 0; i < unrevealedCards.length && !foundMatch; i++) {
        const card1 = unrevealedCards[i];
        
        for (let j = i + 1; j < unrevealedCards.length; j++) {
            const card2 = unrevealedCards[j];
            
            if (card1.dataset.icon === card2.dataset.icon) {
                // Mostrar pista
                showHint(card1, card2);
                foundMatch = true;
                break;
            }
        }
    }
    
    // Si no se encontró pareja, mostrar dos cartas aleatorias
    if (!foundMatch) {
        const randomCards = [unrevealedCards[0], unrevealedCards[1]];
        showHint(...randomCards);
    }
    
    playSound('hint');
    showNotification('Pista usada 💡', 'info');
}

function showHint(card1, card2) {
    // Resaltar las cartas
    card1.classList.add('glow');
    card2.classList.add('glow');
    
    // Quitar resaltado después de 2 segundos
    setTimeout(() => {
        card1.classList.remove('glow');
        card2.classList.remove('glow');
    }, 2000);
}

// Sistema de tema
function toggleTheme() {
    gameState.theme = gameState.theme === 'light' ? 'dark' : 'light';
    localStorage.setItem('theme', gameState.theme);
    applyTheme();
    playSound('click');
    
    const themeMessage = gameState.theme === 'dark' ? 'Tema oscuro activado 🌙' : 'Tema claro activado ☀️';
    showNotification(themeMessage, 'info');
}

function applyTheme() {
    if (gameState.theme === 'dark') {
        document.body.classList.add('dark-theme');
        themeBtn.innerHTML = '<i class="fas fa-sun"></i> Tema claro';
    } else {
        document.body.classList.remove('dark-theme');
        themeBtn.innerHTML = '<i class="fas fa-moon"></i> Tema oscuro';
    }
}

// Sistema de estadísticas
function updateStatistics() {
    // Incrementar partidas ganadas
    gameState.gamesWon++;
    gamesWonEl.textContent = gameState.gamesWon;
    localStorage.setItem('gamesWon', gameState.gamesWon);
    
    // Actualizar mejor tiempo
    if (time < gameState.bestTime) {
        gameState.bestTime = time;
        bestTimeEl.textContent = formatTime(time);
        localStorage.setItem('bestTime', time);
    }
    
    // Actualizar mejor puntuación
    if (score > gameState.bestScore) {
        gameState.bestScore = score;
        bestScoreEl.textContent = score;
        localStorage.setItem('bestScore', score);
    }
}

function updateStatsUI() {
    // Mostrar mejor tiempo
    if (gameState.bestTime === Infinity) {
        bestTimeEl.textContent = '--:--';
    } else {
        bestTimeEl.textContent = formatTime(gameState.bestTime);
    }
    
    // Mostrar mejor puntuación
    bestScoreEl.textContent = gameState.bestScore;
    
    // Mostrar partidas ganadas
    gamesWonEl.textContent = gameState.gamesWon;
}

function formatTime(seconds) {
    const min = String(Math.floor(seconds / 60)).padStart(2, "0");
    const sec = String(seconds % 60).padStart(2, "0");
    return `${min}:${sec}`;
}

// Modal de victoria
function showVictoryModal() {
    // Actualizar información del modal
    victoryTime.textContent = timerEl.textContent;
    victoryMoves.textContent = moves;
    victoryScore.textContent = score;
    
    // Calcular estrellas
    const stars = calculateStars();
    updateStars(stars);
    
    // Mostrar modal
    victoryModal.classList.add('active');
}

function calculateStars() {
    // Calificación basada en tiempo según especificación del usuario:
    // <= 60s: 3 estrellas
    // >60s y <=120s: 2 estrellas
    // >120s y <=180s: 1 estrella
    // >180s: 0 estrellas (no mostrar)
    if (time > 180) return 0;
    if (time > 120) return 1;
    if (time > 60) return 2;
    return 3;
}

function updateStars(count) {
    const starIcons = victoryStars.querySelectorAll('i');
    // Si no hay estrellas, ocultar el contenedor
    if (count === 0) {
        victoryStars.style.display = 'none';
        starIcons.forEach((star) => { star.className = 'far fa-star'; star.style.color = '#6c757d'; });
        return;
    } else {
        victoryStars.style.display = '';
    }
    starIcons.forEach((star, index) => {
        if (index < count) {
            star.className = 'fas fa-star';
            star.style.color = '#ffc107';
        } else {
            star.className = 'far fa-star';
            star.style.color = '#6c757d';
        }
    });
}

// Sistema de sonido
function playSound(type) {
    if (!gameState.soundEnabled) return;
    
    // Usar la Web Audio API para sonidos simples
    try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        switch(type) {
            case 'flip':
                oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
                break;
            case 'match':
                oscillator.frequency.setValueAtTime(1200, audioContext.currentTime);
                break;
            case 'error':
                oscillator.frequency.setValueAtTime(300, audioContext.currentTime);
                break;
            case 'victory':
                // Secuencia de notas para victoria
                oscillator.frequency.setValueAtTime(523.25, audioContext.currentTime); // Do
                setTimeout(() => oscillator.frequency.setValueAtTime(659.25, audioContext.currentTime + 0.2), 200); // Mi
                setTimeout(() => oscillator.frequency.setValueAtTime(783.99, audioContext.currentTime + 0.4), 400); // Sol
                break;
            case 'hint':
                oscillator.frequency.setValueAtTime(1000, audioContext.currentTime);
                break;
            case 'click':
                oscillator.frequency.setValueAtTime(600, audioContext.currentTime);
                break;
            case 'start':
                oscillator.frequency.setValueAtTime(1000, audioContext.currentTime);
                break;
        }
        
        gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.1);
    } catch (e) {
        // Fallback silencioso si el audio no funciona
    }
}

// Sistema de notificaciones
function showNotification(message, type = 'info') {
    notification.textContent = message;
    notification.className = `notification ${type} show`;
    
    // Cambiar color según tipo
    const colors = {
        success: 'linear-gradient(135deg, #4caf50, #45a049)',
        error: 'linear-gradient(135deg, #f44336, #d32f2f)',
        info: 'linear-gradient(135deg, #2196f3, #1976d2)',
        warning: 'linear-gradient(135deg, #ffc107, #ff9800)'
    };
    
    notification.style.background = colors[type] || colors.info;
    
    // Ocultar después de 3 segundos
    setTimeout(() => {
        notification.classList.remove('show');
    }, 3000);
}

// Efectos visuales
function createMatchEffect(card) {
    const effect = document.createElement('div');
    effect.className = 'match-effect';
    effect.innerHTML = '✨';
    effect.style.cssText = `
        position: absolute;
        font-size: 2rem;
        animation: matchEffect 0.5s ease-out forwards;
        z-index: 10;
    `;
    
    const rect = card.getBoundingClientRect();
    effect.style.left = `${rect.left + rect.width / 2 - 15}px`;
    effect.style.top = `${rect.top + rect.height / 2 - 15}px`;
    
    document.body.appendChild(effect);
    
    // Remover después de la animación
    setTimeout(() => effect.remove(), 500);
}

// Agregar animación CSS para el efecto de coincidencia
const effectStyle = document.createElement('style');
effectStyle.textContent = `
    @keyframes matchEffect {
        0% {
            opacity: 0;
            transform: scale(0) rotate(0deg);
        }
        50% {
            opacity: 1;
            transform: scale(1.5) rotate(180deg);
        }
        100% {
            opacity: 0;
            transform: scale(0) rotate(360deg);
        }
    }
`;
document.head.appendChild(effectStyle);

// ------------ EVENT LISTENERS ADICIONALES ------------

// Botón de pausa
pauseBtn.addEventListener('click', togglePause);

// El botón de inicio fue removido (el juego inicia automáticamente)

// Botón de pista
hintBtn.addEventListener('click', useHint);

// Botón de tema
themeBtn.addEventListener('click', toggleTheme);

// Botones del modal
playAgainBtn.addEventListener('click', () => {
    victoryModal.classList.remove('active');
    previewAndStart(5);
    playSound('click');
});

shareBtn.addEventListener('click', () => {
    const shareText = `¡Acabo de ganar en el Juego de Memoria! 🎮\nTiempo: ${timerEl.textContent}\nMovimientos: ${moves}\nPuntuación: ${score}\n\n¿Te atreves a superarme?`;
    
    if (navigator.share) {
        navigator.share({
            title: 'Juego de Memoria',
            text: shareText,
            url: window.location.href
        });
    } else {
        navigator.clipboard.writeText(shareText);
        showNotification('¡Resultado copiado al portapapeles! 📋', 'success');
    }
    
    playSound('click');
});

// Cerrar modal al hacer clic fuera
victoryModal.addEventListener('click', (e) => {
    if (e.target === victoryModal) {
        victoryModal.classList.remove('active');
    }
});

// Reiniciar juego (original)
// Reiniciar: mostrar vista previa y luego iniciar
resetBtn.addEventListener("click", () => {
    if (previewActive) return;
    previewAndStart(5);
    playSound('click');
});

// ------------ INICIALIZACIÓN ------------
// Cargar preferencias guardadas
function loadPreferences() {
    const savedSound = localStorage.getItem('soundEnabled');
    const savedTheme = localStorage.getItem('theme');
    
    if (savedSound !== null) {
        gameState.soundEnabled = savedSound === 'true';
    }
    
    if (savedTheme) {
        gameState.theme = savedTheme;
    }
    
    const savedBestTime = localStorage.getItem('bestTime');
    const savedBestScore = localStorage.getItem('bestScore');
    const savedGamesWon = localStorage.getItem('gamesWon');
    
    if (savedBestTime) gameState.bestTime = parseInt(savedBestTime);
    if (savedBestScore) gameState.bestScore = parseInt(savedBestScore);
    if (savedGamesWon) gameState.gamesWon = parseInt(savedGamesWon);
}

// Inicializar juego
loadPreferences();
// Forzar tema oscuro al comenzar (el usuario decidirá luego si quiere el toggle)
gameState.theme = 'dark';
applyTheme();

// Iniciar vista previa automáticamente al cargar
previewAndStart(5);
// Mostrar vista previa de cartas (5 segundos) antes de iniciar el juego
function previewAndStart(previewSecs = 5) {
    previewActive = true;
    // Crear tablero temporal con las cartas visibles
    cards = [...icons, ...icons];
    shuffle(cards);

    board.innerHTML = '';
    cards.forEach((icon, index) => {
        const card = document.createElement('div');
        card.className = 'card revealed preview';
        card.dataset.icon = icon;
        card.dataset.index = index;
        card.textContent = icon;
        board.appendChild(card);
    });

    showNotification(`Observa las cartas: se voltearán en ${previewSecs} segundos`, 'info');
    playSound('click');

    setTimeout(() => {
        // Voltear (ocultar) las cartas y comenzar el juego normal
        const previewEls = board.querySelectorAll('.card.preview');
        previewEls.forEach(c => { c.classList.remove('revealed', 'preview'); c.textContent = ''; });
        previewActive = false;
        // startGame with fromPreview = true to reuse `cards`
        startGame(true);
    }, previewSecs * 1000);
}


// Mostrar mensaje de bienvenida
setTimeout(() => {
    showNotification('¡Bienvenido al Juego de Memoria! 🎮', 'info');
}, 1000);

// Mensaje en consola
console.log(`
🎮 JUEGO DE MEMORIA MEJORADO 🎮
===============================
¡El juego ha sido mejorado con:
• Sistema de pausa
• Pistas disponibles
• Tema claro/oscuro
• Estadísticas persistentes
• Efectos de sonido
• Notificaciones visuales
• Modal de victoria mejorado

¡Disfruta del juego! 🚀
`);