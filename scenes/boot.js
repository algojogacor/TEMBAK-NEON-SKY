export class BootScene extends Phaser.Scene {
    constructor() {
        super('BootScene');
    }

    preload() {
        // --- 1. MEMUAT GAMBAR ---
        // Kita gunakan link internet untuk memastikan gambar muncul
        this.load.image('player', 'https://labs.phaser.io/assets/sprites/ship.png');
        this.load.image('enemy', 'https://labs.phaser.io/assets/sprites/ufo.png');
        this.load.image('bullet', 'https://labs.phaser.io/assets/sprites/purple_ball.png');
        
        // --- 2. MEMUAT AUDIO ---
        // Pastikan file-file ini ada di folder assets kamu
        this.load.audio('sfx_shoot', 'assets/shoot.wav');
        this.load.audio('sfx_explosion', 'assets/explosion.wav');
        this.load.audio('sfx_xp', 'assets/xp.wav');
        
        // Menambahkan Background Music (BGM)
        this.load.audio('bgm_game', 'assets/bgm.wav');

        // --- 3. LOADING UI ---
        let width = this.cameras.main.width;
        let height = this.cameras.main.height;
        let loadingText = this.make.text({
            x: width / 2,
            y: height / 2 - 50,
            text: 'Loading...',
            style: { font: '20px monospace', fill: '#0f0' }
        });
        loadingText.setOrigin(0.5, 0.5);
    }

    create() {
        // Berpindah ke MenuScene
        this.scene.start('MenuScene');
    }
}