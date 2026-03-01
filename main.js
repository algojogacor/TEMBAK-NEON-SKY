import { BootScene } from './scenes/boot.js';
import { MenuScene } from './scenes/menu.js';
import { GameScene } from './scenes/game.js';
import { GameOverScene } from './scenes/gameover.js';

const config = {
    type: Phaser.AUTO,
    // --- SETTING RESPONSIVE UNTUK HP & PC ---
    scale: {
        mode: Phaser.Scale.FIT,           // Game akan menyesuaikan ukuran layar
        autoCenter: Phaser.Scale.CENTER_BOTH, // Game otomatis di tengah layar
        width: 800,
        height: 600
    },
    physics: {
        default: 'arcade',
        arcade: { 
            debug: false 
        }
    },
    // URUTAN SCENE:
    // 1. Boot (Loading aset)
    // 2. Menu (Layar judul)
    // 3. Game (Tempat main)
    // 4. GameOver (Layar skor & high score)
    scene: [BootScene, MenuScene, GameScene, GameOverScene] 
};

new Phaser.Game(config);