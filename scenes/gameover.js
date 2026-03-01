// scenes/gameover.js

// 🔑 KUNCI RAHASIA — WAJIB SAMA DENGAN DI FILE BOT WA
const SECRET_KEY = "NEON_SKY_OMEGA_KEY_2026";

async function generateRewardCode(score) {
    const timestamp = Date.now();
    const dataString = `${timestamp}-${score}-${SECRET_KEY}`;
    const encoder = new TextEncoder();
    const dataBuffer = encoder.encode(dataString);
    const hashBuffer = await crypto.subtle.digest('SHA-256', dataBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    const signature = hashHex.substring(0, 10).toUpperCase();
    return `NSKY-${timestamp}-${score}-${signature}`;
}

export class GameOverScene extends Phaser.Scene {
    constructor() {
        super('GameOverScene');
    }

    init(data) {
        this.finalScore = data.score || 0;
    }

    async create() {
        // 1. High Score
        let highScore = localStorage.getItem('neonSkyHighScore') || 0;
        if (this.finalScore > highScore) {
            highScore = this.finalScore;
            localStorage.setItem('neonSkyHighScore', highScore);
        }

        // 2. Hitung estimasi reward
        const reward = this.finalScore * 500;
        const fmt = (n) => Math.floor(n).toLocaleString('id-ID');

        // 3. Background
        this.add.rectangle(400, 300, 800, 600, 0x000000, 0.7);

        // 4. Teks utama
        this.add.text(400, 60, 'GAME OVER', {
            fontSize: '56px', fill: '#ff0033', fontFamily: 'Arial', fontStyle: 'bold'
        }).setOrigin(0.5);

        this.add.text(400, 130, `SCORE: ${this.finalScore}`, {
            fontSize: '32px', fill: '#ffffff', fontFamily: 'Arial'
        }).setOrigin(0.5);

        this.add.text(400, 170, `HIGH SCORE: ${highScore}`, {
            fontSize: '24px', fill: '#00ffff', fontFamily: 'Arial'
        }).setOrigin(0.5);

        // 5. Estimasi reward
        this.add.rectangle(400, 225, 420, 50, 0x003300, 1).setOrigin(0.5);
        this.add.text(400, 225, `💰 Estimasi Reward: Rp ${fmt(reward)}`, {
            fontSize: '20px', fill: '#00ff88', fontFamily: 'Arial'
        }).setOrigin(0.5);

        // 6. Generate kode reward
        const loadingText = this.add.text(400, 285, '⏳ Membuat kode reward...', {
            fontSize: '16px', fill: '#aaaaaa', fontFamily: 'Arial'
        }).setOrigin(0.5);

        const code = await generateRewardCode(this.finalScore);
        loadingText.destroy();

        // 7. Tampilkan kode
        this.add.rectangle(400, 285, 560, 38, 0x111111, 1).setOrigin(0.5);
        this.add.text(400, 285, code, {
            fontSize: '15px', fill: '#ffff00', fontFamily: 'monospace'
        }).setOrigin(0.5);

        // 8. Tombol SALIN KODE
        const copyBg = this.add.rectangle(400, 340, 200, 40, 0x0055aa, 1)
            .setOrigin(0.5).setInteractive({ useHandCursor: true });
        const copyLabel = this.add.text(400, 340, '📋 SALIN KODE', {
            fontSize: '18px', fill: '#ffffff', fontFamily: 'Arial'
        }).setOrigin(0.5);

        copyBg.on('pointerover', () => copyBg.setFillStyle(0x0077cc));
        copyBg.on('pointerout', () => copyBg.setFillStyle(0x0055aa));
        copyBg.on('pointerdown', () => {
            navigator.clipboard.writeText(code).then(() => {
                copyLabel.setText('✅ TERSALIN!');
                copyLabel.setStyle({ fill: '#00ff88' });
                this.time.delayedCall(1500, () => {
                    copyLabel.setText('📋 SALIN KODE');
                    copyLabel.setStyle({ fill: '#ffffff' });
                });
            }).catch(() => {
                copyLabel.setText('⬆️ Copy manual ya!');
                this.time.delayedCall(2000, () => copyLabel.setText('📋 SALIN KODE'));
            });
        });

        // 9. Instruksi claim
        this.add.text(400, 395, 'Kirim ke bot WA:', {
            fontSize: '16px', fill: '#aaaaaa', fontFamily: 'Arial'
        }).setOrigin(0.5);
        this.add.text(400, 420, '!claimneonsky <kode>', {
            fontSize: '18px', fill: '#ff9900', fontFamily: 'monospace'
        }).setOrigin(0.5);

        // 10. Tombol MAIN LAGI
        const restartBg = this.add.rectangle(400, 490, 200, 40, 0x006600, 1)
            .setOrigin(0.5).setInteractive({ useHandCursor: true });
        const restartBtn = this.add.text(400, 490, '🔄 MAIN LAGI', {
            fontSize: '20px', fill: '#00ff00', fontFamily: 'Arial'
        }).setOrigin(0.5);

        restartBg.on('pointerover', () => restartBg.setFillStyle(0x008800));
        restartBg.on('pointerout', () => restartBg.setFillStyle(0x006600));
        restartBg.on('pointerdown', () => this.scene.start('GameScene'));

        this.tweens.add({ targets: restartBtn, alpha: 0.4, duration: 800, yoyo: true, loop: -1 });
    }
}