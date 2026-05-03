class GameEngine {
    constructor(canvasId) {
        console.log("GameEngine v6.0 Initializing...");
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.words = [];
        this.currentInput = "";
        this.score = 0;
        this.accuracy = 100;
        this.totalTyped = 0;
        this.correctTyped = 0;
        this.level = 1;
        this.lives = 10;
        this.lastSpawn = 0;
        this.spawnRate = 4000;
        this.speedMultiplier = 0.5;
        this.isGameOver = true;
        this.isPaused = false;
        this.isIntermission = false;
        this.particles = [];
        this.wordPool = ["AND", "HOME", "ROOM", "CODE", "GAME", "LEVEL", "SKY", "BLUE", "FAST", "SLOW", "TIME", "LIFE", "PLAY", "WORK", "CHAT", "BOT"];
        this.loopStarted = false;

        this.init();
    }

    init() {
        this.resize();
        window.addEventListener('resize', () => this.resize());
        window.addEventListener('keydown', (e) => this.handleInput(e));
        if (!this.loopStarted) {
            this.loopStarted = true;
            this.loop();
        }
    }

    start() {
        this.isGameOver = false;
        this.isPaused = false;
        this.score = 0;
        this.level = 1;
        this.lives = 10;
        this.words = [];
        this.particles = [];
        this.totalTyped = 0;
        this.correctTyped = 0;
        this.currentInput = "";
        this.speedMultiplier = 0.5;
        this.spawnRate = 3500;
        this.lastSpawn = Date.now();
        this.updateStats();
        this.notify("Game Started! Good Luck.");
    }

    togglePause() {
        if (this.isGameOver) return;
        this.isPaused = !this.isPaused;
        this.notify(this.isPaused ? "GAME PAUSED" : "GAME RESUMED");
        return this.isPaused;
    }

    resize() {
        this.canvas.width = 1200;
        this.canvas.height = 750;
    }

    handleInput(e) {
        if (this.isGameOver) return;
        const key = e.key.toUpperCase();
        if (key.length !== 1 || !/[A-Z]/.test(key)) return;

        this.totalTyped++;
        this.currentInput += key;

        // Check if current input matches any falling word's prefix
        let matchFound = false;
        for (let i = 0; i < this.words.length; i++) {
            if (this.words[i].text.startsWith(this.currentInput)) {
                matchFound = true;
                
                // If full word matched
                if (this.words[i].text === this.currentInput) {
                    this.correctTyped += this.words[i].text.length;
                    const word = this.words[i];
                    this.createExplosion(word.x, word.y, word.color);
                    this.words.splice(i, 1);
                    this.score += 50 * this.level;
                    this.currentInput = "";
                    
                    if (this.score > this.level * 500) {
                        this.levelUp();
                    }
                    break;
                }
            }
        }

        if (!matchFound) {
            this.currentInput = ""; // Reset on mistake
        }

        this.updateStats();
    }

    levelUp() {
        if (this.isIntermission) return;
        this.isIntermission = true;
        
        let count = 3;
        const interval = setInterval(() => {
            this.notify(`✨ LEVEL COMPLETE! NEXT LEVEL IN ${count}s ✨`, "info");
            count--;
            if (count < 0) {
                clearInterval(interval);
                this.level++;
                this.speedMultiplier += 0.05;
                this.spawnRate = Math.max(1200, 4000 - (this.level * 200));
                this.isIntermission = false;
                this.notify(`🚀 STARTING LEVEL ${this.level} 🚀`, "info");
            }
        }, 1000);
    }

    updateStats() {
        this.accuracy = Math.round((this.correctTyped / Math.max(1, this.totalTyped)) * 100);
        document.getElementById('score-val').innerText = this.score;
        document.getElementById('accuracy-val').innerText = this.accuracy + '%';
        document.getElementById('level-val').innerText = this.level;
        this.updateLivesUI();
    }

    updateLivesUI() {
        const livesContainer = document.getElementById('lives-container');
        if (livesContainer) {
            livesContainer.innerHTML = 'SKIPS: ' + Array(this.lives).fill('<span style="color:#22d3ee; margin:0 2px;">✔</span>').join('');
        }
    }

    spawnWord() {
        const text = this.wordPool[Math.floor(Math.random() * this.wordPool.length)];
        const x = 150 + Math.random() * (this.canvas.width - 450);
        const colors = ['#22d3ee', '#fbbf24', '#a855f7', '#f43f5e'];
        
        this.words.push({
            text: text,
            x: x,
            y: 0,
            speed: (0.5 + Math.random() * 0.5) * this.speedMultiplier,
            color: colors[Math.floor(Math.random() * colors.length)]
        });
    }

    createExplosion(x, y, color) {
        for (let i = 0; i < 10; i++) {
            this.particles.push({
                x: x,
                y: y,
                vx: (Math.random() - 0.5) * 10,
                vy: (Math.random() - 0.5) * 10,
                alpha: 1,
                color: color
            });
        }
    }

    update() {
        if (this.isGameOver || this.isPaused || this.isIntermission) return;
        const now = Date.now();
        if (now - this.lastSpawn > this.spawnRate) {
            this.spawnWord();
            this.lastSpawn = now;
        }

        for (let i = this.words.length - 1; i >= 0; i--) {
            this.words[i].y += this.words[i].speed;
            
            if (this.words[i].y > this.canvas.height) {
                // Use a skip/life
                this.lives--;
                this.words.splice(i, 1);
                this.updateStats();
                this.notify("WORD SKIPPED! Lives left: " + this.lives, "danger");
                
                if (this.lives <= 0) {
                    this.gameOver();
                    return;
                }
            }
        }

        for (let i = this.particles.length - 1; i >= 0; i--) {
            this.particles[i].x += this.particles[i].vx;
            this.particles[i].y += this.particles[i].vy;
            this.particles[i].alpha -= 0.02;
            if (this.particles[i].alpha <= 0) this.particles.splice(i, 1);
        }
    }

    draw() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        // Draw Words
        this.ctx.font = 'bold 60px Inter';
        this.ctx.textAlign = 'left';
        this.ctx.textBaseline = 'middle';

        this.words.forEach(w => {
            // Shadow for glow effect
            this.ctx.shadowBlur = 15;
            this.ctx.shadowColor = w.color;
            this.ctx.fillStyle = w.color;
            
            // Draw word with highlighting for typed part
            const typedPart = this.currentInput && w.text.startsWith(this.currentInput) ? this.currentInput : "";
            
            this.ctx.fillText(w.text, w.x, w.y);
            
            if (typedPart) {
                this.ctx.fillStyle = "#ffffff";
                this.ctx.fillText(typedPart, w.x, w.y);
            }
            
            this.ctx.shadowBlur = 0;
        });

        // Draw Particles
        this.particles.forEach(p => {
            this.ctx.globalAlpha = p.alpha;
            this.ctx.fillStyle = p.color;
            this.ctx.beginPath();
            this.ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
            this.ctx.fill();
        });
        this.ctx.globalAlpha = 1.0;
    }

    loop() {
        this.update();
        this.draw();
        requestAnimationFrame(() => this.loop());
    }

    gameOver() {
        this.isGameOver = true;
        this.notify("GAME OVER! Final Score: " + this.score, "danger");
        setTimeout(() => {
            if (confirm("Game Over! Restart?")) {
                location.reload();
            }
        }, 100);
    }

    notify(msg, type = "info") {
        const container = document.getElementById('notifications');
        const n = document.createElement('div');
        n.className = `notification ${type}`;
        n.innerText = msg;
        container.appendChild(n);
        setTimeout(() => n.remove(), 3000);
    }
}

window.GameEngine = GameEngine;
