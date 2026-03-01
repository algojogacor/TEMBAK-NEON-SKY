export class GameScene extends Phaser.Scene {
    constructor() {
        super('GameScene');
    }

    create() {
        // --- 1. AUDIO & MUSIK ---
        if (this.cache.audio.exists('bgm_game')) {
            this.bgm = this.sound.add('bgm_game', { loop: true, volume: 0.3 });
            this.bgm.play();
        }

        // --- 2. STATUS & VARIABEL ---
        this.lastFired = 0;      
        this.fireRate = 150;     
        this.playerSpeed = 200;
        this.bulletSpeed = 500;
        this.xp = 0;
        this.xpToLevel = 10;
        this.level = 1;
        this.score = 0; 
        this.lastClickTime = 0; // Untuk deteksi double tap HP

        this.isDashing = false;
        this.dashCooldown = false;

        // --- 3. WAVE SYSTEM ---
        this.wave = 1;
        this.enemiesToSpawn = 5; 
        this.enemiesSpawnedSoFar = 0;
        this.isWaitingForNextWave = false;

        // --- 4. RENDER PLAYER ---
        this.player = this.physics.add.sprite(400, 300, 'player');
        this.player.setCollideWorldBounds(true);

        // --- 5. GROUPS ---
        this.bullets = this.physics.add.group({ defaultKey: 'bullet', maxSize: 30 });
        this.enemies = this.physics.add.group();
        this.xpOrbs = this.physics.add.group();
        this.enemyBullets = this.physics.add.group({ defaultKey: 'bullet', maxSize: 20 });

        // --- 6. INPUT ---
        this.cursors = this.input.keyboard.addKeys({
            up: Phaser.Input.Keyboard.KeyCodes.W,
            down: Phaser.Input.Keyboard.KeyCodes.S,
            left: Phaser.Input.Keyboard.KeyCodes.A,
            right: Phaser.Input.Keyboard.KeyCodes.D,
            space: Phaser.Input.Keyboard.KeyCodes.SPACE
        });

        // Input sentuh untuk Dash (Double Tap)
        this.input.on('pointerdown', (pointer) => {
            let now = this.time.now;
            if (now - this.lastClickTime < 300) {
                if (!this.dashCooldown) this.dash();
            }
            this.lastClickTime = now;
        });

        // --- 7. COLLISION ---
        this.physics.add.overlap(this.bullets, this.enemies, this.hitEnemy, null, this);
        this.physics.add.overlap(this.player, this.enemies, this.hitPlayer, null, this);
        this.physics.add.overlap(this.player, this.xpOrbs, this.collectXP, null, this);
        this.physics.add.overlap(this.player, this.enemyBullets, this.hitPlayer, null, this);

        // --- 8. UI ---
        this.levelText = this.add.text(20, 20, `LEVEL: ${this.level}`, { fontSize: '24px', fill: '#0ff', fontFamily: 'Arial' }).setDepth(100).setScrollFactor(0);
        this.scoreText = this.add.text(20, 50, `SCORE: ${this.score}`, { fontSize: '20px', fill: '#ffffff', fontFamily: 'Arial' }).setDepth(100).setScrollFactor(0);
        this.waveText = this.add.text(20, 110, `WAVE: ${this.wave}`, { fontSize: '20px', fill: '#ff0', fontFamily: 'Arial' }).setDepth(100).setScrollFactor(0);
        
        this.add.rectangle(20, 85, 200, 15, 0x333333).setOrigin(0).setDepth(99).setScrollFactor(0);
        this.xpBar = this.add.rectangle(20, 85, 0, 15, 0x00ff00).setOrigin(0).setDepth(100).setScrollFactor(0);

        this.startSpawnTimer();
    }

    update(time, delta) {
        let pointer = this.input.activePointer;
        let isMovingViaKeyboard = false;

        if (!this.isDashing) {
            this.player.setVelocity(0);

            // --- KONTROL KEYBOARD ---
            if (this.cursors.left.isDown) { this.player.setVelocityX(-this.playerSpeed); isMovingViaKeyboard = true; }
            else if (this.cursors.right.isDown) { this.player.setVelocityX(this.playerSpeed); isMovingViaKeyboard = true; }
            
            if (this.cursors.up.isDown) { this.player.setVelocityY(-this.playerSpeed); isMovingViaKeyboard = true; }
            else if (this.cursors.down.isDown) { this.player.setVelocityY(this.playerSpeed); isMovingViaKeyboard = true; }

            // --- KONTROL SENTUH (Jika tidak tekan keyboard) ---
            if (pointer.isDown && !isMovingViaKeyboard) {
                this.physics.moveToObject(this.player, pointer, this.playerSpeed);
            }

            // --- ROTASI (Selalu menghadap kursor/sentuhan) ---
            let angle = Phaser.Math.Angle.Between(this.player.x, this.player.y, pointer.x, pointer.y);
            this.player.setRotation(angle + 1.57);
        }

        // Dash Keyboard
        if (Phaser.Input.Keyboard.JustDown(this.cursors.space) && !this.dashCooldown) {
            this.dash();
        }

        // Tembak Otomatis saat sentuh/klik
        if (pointer.isDown && time > this.lastFired) {
            this.shoot();
            this.lastFired = time + this.fireRate;
        }

        // Logika Musuh
        this.enemies.getChildren().forEach(enemy => {
            if (enemy.active) {
                let angleToPlayer = Phaser.Math.Angle.Between(enemy.x, enemy.y, this.player.x, this.player.y);
                this.physics.velocityFromRotation(angleToPlayer, 100, enemy.body.velocity);

                if (!enemy.lastShot) enemy.lastShot = 0;
                if (time > enemy.lastShot) {
                    this.enemyShoot(enemy);
                    enemy.lastShot = time + Phaser.Math.Between(2000, 4000);
                }
            }
        });

        if (this.enemiesSpawnedSoFar >= this.enemiesToSpawn && this.enemies.countActive(true) === 0 && !this.isWaitingForNextWave) {
            this.startNextWave();
        }
    }

    dash() {
        this.isDashing = true;
        this.dashCooldown = true;
        let dashAngle = this.player.rotation - 1.57;
        this.physics.velocityFromRotation(dashAngle, 1500, this.player.body.velocity);
        this.player.setTint(0xffff00);
        this.cameras.main.shake(100, 0.005);

        this.time.delayedCall(150, () => {
            this.isDashing = false;
            this.player.clearTint();
            this.player.setVelocity(0); 
        });

        this.time.delayedCall(1000, () => {
            this.dashCooldown = false;
        });
    }

    shoot() {
        let bullet = this.bullets.get(this.player.x, this.player.y);
        if (bullet) {
            if (this.cache.audio.exists('sfx_shoot')) this.sound.play('sfx_shoot', { volume: 0.4 });
            bullet.setActive(true).setVisible(true).setTint(0x00ffff);
            let angle = Phaser.Math.Angle.Between(this.player.x, this.player.y, this.input.activePointer.x, this.input.activePointer.y);
            bullet.setRotation(angle + 1.57);
            this.physics.velocityFromRotation(angle, this.bulletSpeed, bullet.body.velocity);
            this.checkBulletBounds(bullet);
        }
    }

    enemyShoot(enemy) {
        let bullet = this.enemyBullets.get(enemy.x, enemy.y);
        if (bullet) {
            bullet.setActive(true).setVisible(true).setTint(0xff00ff);
            let angle = Phaser.Math.Angle.Between(enemy.x, enemy.y, this.player.x, this.player.y);
            bullet.setRotation(angle + 1.57);
            this.physics.velocityFromRotation(angle, 150, bullet.body.velocity);
            
            this.time.delayedCall(3000, () => {
                if (bullet.active) bullet.setActive(false).setVisible(false).body.stop();
            });
        }
    }

    hitEnemy(bullet, enemy) {
        if (bullet.active && enemy.active) {
            this.createExplosion(enemy.x, enemy.y);
            if (this.cache.audio.exists('sfx_explosion')) this.sound.play('sfx_explosion', { volume: 0.5 });
            bullet.setActive(false).setVisible(false).body.stop();
            enemy.setActive(false).setVisible(false).body.stop();
            this.score += 10;
            this.scoreText.setText(`SCORE: ${this.score}`);
            this.spawnXP(enemy.x, enemy.y);
        }
    }

    hitPlayer(player, target) {
        if (target.active) {
            if (this.bgm) this.bgm.stop();
            this.scene.start('GameOverScene', { score: this.score });
        }
    }

    collectXP(player, orb) {
        if (orb.active) {
            if (this.cache.audio.exists('sfx_xp')) this.sound.play('sfx_xp', { volume: 0.4 });
            orb.destroy();
            this.xp += 2;
            this.updateUI();
            if (this.xp >= this.xpToLevel) this.levelUp();
        }
    }

    startSpawnTimer() {
        this.spawnEvent = this.time.addEvent({
            delay: 1000,
            callback: this.spawnEnemy,
            callbackScope: this,
            loop: true
        });
    }

    spawnEnemy() {
        if (this.enemiesSpawnedSoFar < this.enemiesToSpawn) {
            let x = Math.random() < 0.5 ? -50 : 850;
            let y = Phaser.Math.Between(0, 600);
            let enemy = this.enemies.get(x, y, 'enemy');
            if (enemy) {
                enemy.setActive(true).setVisible(true).setTint(0xff0000);
                enemy.body.reset(x, y);
                enemy.lastShot = 0;
                this.enemiesSpawnedSoFar++;
            }
        } else {
            if (this.spawnEvent) this.spawnEvent.remove();
        }
    }

    startNextWave() {
        this.isWaitingForNextWave = true;
        this.wave++;
        this.time.delayedCall(2000, () => {
            this.enemiesSpawnedSoFar = 0;
            this.enemiesToSpawn += 3;
            this.waveText.setText(`WAVE: ${this.wave}`);
            this.isWaitingForNextWave = false;
            this.startSpawnTimer();
        });
    }

    checkBulletBounds(bullet) {
        this.time.addEvent({
            delay: 2000,
            callback: () => { if (bullet.active) bullet.setActive(false).setVisible(false).body.stop(); }
        });
    }

    createExplosion(x, y) {
        const particles = this.add.particles(x, y, 'bullet', {
            speed: { min: -100, max: 100 },
            angle: { min: 0, max: 360 },
            scale: { start: 0.5, end: 0 },
            blendMode: 'ADD',
            lifespan: 500,
            tint: 0xff4400,
            quantity: 15
        });
        this.time.delayedCall(500, () => particles.destroy());
    }

    spawnXP(x, y) {
        let orb = this.xpOrbs.create(x, y, 'bullet');
        orb.setTint(0x00ff00);
        orb.setScale(1.5);
    }

    updateUI() {
        this.levelText.setText(`LEVEL: ${this.level}`);
        let percentage = this.xp / this.xpToLevel;
        this.xpBar.width = 200 * percentage;
    }

    levelUp() {
        this.level++;
        this.xp = 0;
        this.xpToLevel = Math.floor(this.xpToLevel * 1.5);
        this.fireRate = Math.max(50, this.fireRate - 20);
        this.cameras.main.flash(500);
        this.updateUI();
    }
}