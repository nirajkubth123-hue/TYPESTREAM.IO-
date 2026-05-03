let game;
console.log("App v4.0 Loaded");
let currentThemeIndex = 0;
const themes = ['default', 'neon', 'matrix'];

function startGame() {
    if (!game) {
        game = new GameEngine('gameCanvas');
    }
    game.start();
    document.getElementById('start-btn').style.display = 'none';
    document.getElementById('pause-btn').style.display = 'inline-block';
    document.getElementById('restart-btn').style.display = 'inline-block';
}

function pauseGame() {
    if (game) {
        const isPaused = game.togglePause();
        document.getElementById('pause-btn').innerText = isPaused ? 'Resume' : 'Pause';
    }
}

function restartGame() {
    if (game) {
        game.start();
        document.getElementById('pause-btn').innerText = 'Pause';
        document.getElementById('pause-btn').style.display = 'inline-block';
    }
}

function selectRoom(roomName, element) {
    document.querySelectorAll('.room-item').forEach(el => el.classList.remove('active'));
    if (element) element.classList.add('active');
    notify(`Switched to room: ${roomName}`);
    addChatMessage('System', `You joined ${roomName}`);
}

function handleChat(e) {
    if (e.key === 'Enter') sendMessage();
}

function sendMessage() {
    const input = document.getElementById('chat-input');
    const msg = input.value.trim();
    if (msg) {
        addChatMessage('You', msg);
        input.value = '';
        
        // Mock Bot Response
        setTimeout(() => {
            const bots = ['AI_Emily', 'AI_Kenji', 'Bot_Rajesh'];
            const bot = bots[Math.floor(Math.random() * bots.length)];
            const responses = ['Nice speed!', 'I am catching up!', 'Type faster!', 'Wow, 100% accuracy?'];
            addChatMessage(bot, responses[Math.floor(Math.random() * responses.length)]);
        }, 1000);
    }
}

function addChatMessage(user, msg) {
    const chat = document.getElementById('chat-messages');
    const div = document.createElement('div');
    div.className = 'message';
    div.innerHTML = `<span class="message-user">${user}:</span> ${msg}`;
    chat.appendChild(div);
    chat.scrollTop = chat.scrollHeight;
}

function changeTheme() {
    currentThemeIndex = (currentThemeIndex + 1) % themes.length;
    document.body.className = themes[currentThemeIndex];
    notify(`Theme changed to ${themes[currentThemeIndex].toUpperCase()}`);
}

function notify(msg, type = "info") {
    if (game) {
        game.notify(msg, type);
    } else {
        const container = document.getElementById('notifications');
        const n = document.createElement('div');
        n.className = `notification ${type}`;
        n.innerText = msg;
        container.appendChild(n);
        setTimeout(() => n.remove(), 3000);
    }
}

function toggleChat() {
    const content = document.getElementById('chat-content');
    const toggleBtn = document.getElementById('chat-toggle');
    if (content.style.display === 'none') {
        content.style.display = 'block';
        toggleBtn.innerText = '−';
    } else {
        content.style.display = 'none';
        toggleBtn.innerText = '+';
    }
}

// Analytics Simulation
setInterval(() => {
    const bars = document.querySelectorAll('#mini-graph div');
    bars.forEach(bar => {
        bar.style.height = Math.floor(Math.random() * 90) + 10 + '%';
    });
}, 2000);
