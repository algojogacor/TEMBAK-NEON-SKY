export class MenuScene extends Phaser.Scene {
    constructor() {
        super('MenuScene');
    }

    create() {
        // Tambahkan judul game
        this.add.text(400, 200, 'NEON SKY', { 
            fontSize: '64px', 
            fill: '#00ff00' 
        }).setOrigin(0.5);

        // Tambahkan instruksi klik
        let playButton = this.add.text(400, 400, 'KLIK UNTUK MULAI', { 
            fontSize: '32px', 
            fill: '#fff' 
        }).setOrigin(0.5);

        // Buat teks berkedip agar menarik
        this.tweens.add({
            targets: playButton,
            alpha: 0,
            duration: 800,
            ease: 'Linear',
            yoyo: true,
            loop: -1
        });

        // Pindah ke GameScene saat layar diklik
        this.input.once('pointerdown', () => {
            this.scene.start('GameScene');
        });
    }
}
