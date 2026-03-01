export class PreloadScene extends Phaser.Scene {
    constructor() {
        super('PreloadScene');
    }

    preload() {
        // Kita pakai aset placeholder dari server Phaser agar langsung bisa jalan
        this.load.image('player', 'https://labs.phaser.io/assets/sprites/ship.png');
        this.load.image('enemy', 'https://labs.phaser.io/assets/sprites/ufo.png');
        this.load.image('bullet', 'https://labs.phaser.io/assets/sprites/bullets/bullet1.png');
        
        console.log("Loading assets...");
    }

    create() {
        // Setelah loading selesai, pindah ke GameScene
        this.scene.start('GameScene');
    }
}