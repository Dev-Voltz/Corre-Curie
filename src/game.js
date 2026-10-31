'use strict';


// CONFIGURAÇÕES GERAIS

const VIEW_WIDTH = 960;
const VIEW_HEIGHT = 540;
const WORLD_WIDTH = 4000;

const PLAYER_SPEED = 260;
const JUMP_SPEED = 520;

const DAMAGE_INVULNERABILITY_MS = 1000;

// FUNÇÕES AUXILIARES

// Criação de texturas retangulares temporárias.
function createRectangleTexture(scene, key, width, height, color) {
  const graphics = scene.make.graphics({ x: 0, y: 0, add: false });

  graphics.fillStyle(color, 1);
  graphics.fillRect(0, 0, width, height);

  graphics.generateTexture(key, width, height);
  graphics.destroy();
}


// CENA PRINCIPAL

class PrototypeScene extends Phaser.Scene {

  constructor() {
    super('PrototypeScene');
  }

  // CARREGAMENTO DE RECURSOS

  preload() {
    this.load.image('life-hearts', 'assets/vida.png');
    this.load.spritesheet('marie-idle', 'assets/idle_1.png', {
      frameWidth: 64,
      frameHeight: 64
    });

    this.load.spritesheet('marie-run', 'assets/run.png', {
      frameWidth: 64,
      frameHeight: 64
    });
  }

  create() {

    // PREPARAÇÃO DAS TEXTURAS

    // Texturas temporárias feitas pelo próprio Phaser.
    createRectangleTexture(this, 'platform-placeholder', 180, 24, 0x438a5e);
    createRectangleTexture(this, 'ground-placeholder', 600, 40, 0x315c42);


    // CRIAÇÃO DO CHÃO E DAS PLATAFORMAS

    // O chão e as plataformas são estáticos.
    this.platforms = this.physics.add.staticGroup();

    // Sete blocos de chão formam uma superfície contínua.
    for (let x = 300; x <= WORLD_WIDTH; x += 600) {
      this.platforms.create(x, 520, 'ground-placeholder');
    }

    // Posições das plataformas elevadas.
    const platformPositions = [
      [350, 430],
      [560, 380],
      [800, 440],
      [1040, 400],
      [1260, 350],
      [1500, 430],
      [1730, 390],
      [1950, 440],
      [2190, 390],
      [2410, 350],
      [2670, 430]
    ];

    // Criação das plataformas nas posições definidas.
    for (const [x, y] of platformPositions) {
      this.platforms.create(x, y, 'platform-placeholder');
    }


    // CRIAÇÃO DA MARIE

    this.player = this.physics.add.sprite(100, 450, 'marie-idle', 0);

    // ANIMAÇÕES DA MARIE

    this.anims.create({
      key: 'marie-idle',
      frames: this.anims.generateFrameNumbers('marie-idle', {
        start: 0,
        end: 3
      }),
      frameRate: 4,
      repeat: -1
    });

    this.anims.create({
      key: 'marie-run',
      frames: this.anims.generateFrameNumbers('marie-run', {
        start: 0,
        end: 7
      }),
      frameRate: 16,
      repeat: -1
    });

    this.player.play('marie-idle');

    // FÍSICA E COLISÕES

    // Limites físicos do mundo.
    this.physics.world.setBounds(0, 0, WORLD_WIDTH, VIEW_HEIGHT);

    // Impede o jogador de ultrapassar os limites do mundo.
    this.player.setCollideWorldBounds(true);

    // Remove o efeito de quique nas colisões.
    this.player.setBounce(0);

    // Colisão entre o jogador e as plataformas.
    this.physics.add.collider(this.player, this.platforms);

    // Ajusta a área de colisão ao tamanho visual da personagem.
    this.player.body.setSize(24, 48, true);


    // CONFIGURAÇÃO DOS CONTROLES

    this.keys = this.input.keyboard.addKeys({
      left: Phaser.Input.Keyboard.KeyCodes.A,
      right: Phaser.Input.Keyboard.KeyCodes.D,
      jump: Phaser.Input.Keyboard.KeyCodes.SPACE,
      damageTest: Phaser.Input.Keyboard.KeyCodes.H
    });


    // CONFIGURAÇÃO DA CÂMERA

    // Limites de movimentação da câmera.
    this.cameras.main.setBounds(0, 0, WORLD_WIDTH, VIEW_HEIGHT);

    // A câmera acompanha o jogador horizontalmente.
    this.cameras.main.startFollow(this.player, true, 1, 0);


    // INTERFACE DO JOGO (HUD)

    // Instruções dos controles.
    this.add.text(16, 14, 'A / D: mover     ESPAÇO: pular', {
      fontFamily: 'Arial, Helvetica, sans-serif',
      fontSize: '18px',
      color: '#ffffff',
      backgroundColor: '#172554',
      padding: { x: 10, y: 8 }
    }).setScrollFactor(0);

    // VIDA
    this.lives = 3;
    this.isInvulnerable = false;

    // Acessa a textura dos corações carregada no preload.
    const heartsTexture = this.textures.get('life-hearts');

    // Recorta os quatro estados da imagem original.
    heartsTexture.add('lives-3', 0, 11, 0, 42, 16);
    heartsTexture.add('lives-2', 0, 11, 16, 42, 16);
    heartsTexture.add('lives-1', 0, 11, 32, 42, 16);
    heartsTexture.add('lives-0', 0, 11, 48, 42, 16);

    // Exibe inicialmente os três corações.
    this.lifeHud = this.add.image(16, 100, 'life-hearts', 'lives-3');

    this.lifeHud.setOrigin(0, 0);
    this.lifeHud.setScale(3);
    this.lifeHud.setScrollFactor(0);

    this.updateLifeHud();

  }

  // ATUALIZAÇÃO DA CENA

  update() {

    // MOVIMENTAÇÃO HORIZONTAL

    // Primeiro zeramos a velocidade horizontal.
    // Depois aplicamos a direção pressionada.

    if (this.keys.left.isDown) {
      this.player.setVelocityX(-PLAYER_SPEED);
      this.player.setFlipX(true);

    } else if (this.keys.right.isDown) {
      this.player.setVelocityX(PLAYER_SPEED);
      this.player.setFlipX(false);

    } else {
      this.player.setVelocityX(0);
    }

    // ANIMAÇÕES DE MOVIMENTAÇÃO

    // Verifica se a personagem está se movimentando.
    const isMoving = Math.abs(this.player.body.velocity.x) > 0;

    // Alterna entre correr e ficar parada.
    if (isMoving) {
      this.player.play('marie-run', true);

    } else {
      this.player.play('marie-idle', true);
    }

    // PULO DO JOGADOR

    // Verifica se o jogador está tocando o chão ou uma plataforma.
    const isOnGround =
      this.player.body.blocked.down ||
      this.player.body.touching.down;

    // JustDown impede o pulo de ser repetido continuamente.
    if (Phaser.Input.Keyboard.JustDown(this.keys.jump) && isOnGround) {
      this.player.setVelocityY(-JUMP_SPEED);
    }

    // TESTE DE RECEBIMENTO DE DANO
    if (Phaser.Input.Keyboard.JustDown(this.keys.damageTest)) {
      this.takeDamage();
    }

  }

    // VIDA PT2

    updateLifeHud() {
      this.lifeHud.setFrame(`lives-${this.lives}`);
    }

    takeDamage() {

    if (this.isInvulnerable || this.lives <= 0) {
      return;
    }

    this.lives--;
    this.updateLifeHud();
    this.isInvulnerable = true;

    this.tweens.add({
      targets: this.player,
      alpha: 0.2,
      duration: 100,
      yoyo: true,
      repeat: 4,
      ease: 'Linear',

      onComplete: () => {
        this.player.setAlpha(1);
      }
    });

    this.time.delayedCall(DAMAGE_INVULNERABILITY_MS, () => {
      this.isInvulnerable = false;
    });

    if (this.lives === 0) {
      console.log('Marie perdeu todas as vidas!');
    }
  }

}


// CONFIGURAÇÃO DO PHASER

const gameConfig = {
  type: Phaser.AUTO,
  parent: 'game-container',

  width: VIEW_WIDTH,
  height: VIEW_HEIGHT,

  backgroundColor: '#cdeeff',

  pixelArt: true,

  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    fullscreenTarget: 'game-container'
  },

  physics: {
    default: 'arcade',

    arcade: {
      gravity: { y: 1300 },
      debug: false
    }
  },

  scene: [PrototypeScene]
};


// Inicialização do jogo.
const game = new Phaser.Game(gameConfig);

// Tela Cheia
const fullscreenButton = document.getElementById('fullscreen-button');

fullscreenButton.addEventListener('click', () => {
  game.scale.toggleFullscreen();
});