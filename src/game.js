'use strict';


// CONFIGURAÇÕES GERAIS //

const VIEW_WIDTH = 960;
const VIEW_HEIGHT = 540;
const WORLD_WIDTH = 4000;

const PLAYER_MAX_SPEED = 220;
const PLAYER_ACCELERATION = 900;
const PLAYER_DRAG = 1000;
const JUMP_SPEED = 520;

const DAMAGE_INVULNERABILITY_MS = 1000;

// FUNÇÕES AUXILIARES //

// Criação de texturas retangulares temporárias.
function createRectangleTexture(scene, key, width, height, color) {
  const graphics = scene.make.graphics({ x: 0, y: 0, add: false });

  graphics.fillStyle(color, 1);
  graphics.fillRect(0, 0, width, height);

  graphics.generateTexture(key, width, height);
  graphics.destroy();
}

// CENA DE INTRODUÇÃO //

// CONFIGURAÇÃO DO BOTÃO JOGAR //

const PLAY_BUTTON_Y = VIEW_HEIGHT * 0.65;
const PLAY_BUTTON_SCALE = 0.1;

// CONFIGURAÇÃO DA INTRODUÇÃO //

// Corrida da personagem.
const RUN_START_X = -100;
const RUN_END_X = VIEW_WIDTH + 100;
const RUN_DURATION = 3500;

// Queda das letras e animação dos ornamentos.
const LETTER_FALL_DURATION = 800;
const ORNAMENT_FRAME_RATE = 10;

// Letras do título e o x do centro de cada uma (posição original na imagem).
const TITLE_LETTERS = [
  { key: '01', x: 150 },
  { key: '02', x: 232 },
  { key: '03', x: 298 },
  { key: '04', x: 358 },
  { key: '05', x: 416 },
  { key: '06', x: 522 },
  { key: '07', x: 604 },
  { key: '08', x: 670 },
  { key: '09', x: 730 },
  { key: '10', x: 776 },
  { key: '11', x: 824 }
];

// Fonte da mensagem "Pressione qualquer tecla".
const PRESS_KEY_FONT = '"Pixelify Sans", Arial, sans-serif';

// Brilho (névoa branca) atrás do botão Jogar.
const GLOW_WIDTH = 140;      // largura em pixels
const GLOW_HEIGHT = 70;     // altura em pixels
const GLOW_MAX_ALPHA = 0.20; // opacidade máxima ao passar o mouse
const GLOW_FADE_MS = 300;    // duração da transição

class IntroScene extends Phaser.Scene {

  constructor() {
    super('IntroScene');
  }

  preload() {
    this.load.spritesheet('intro-run', 'assets/run_spritesheet.png', {
      frameWidth: 32,
      frameHeight: 32
    });

    this.load.atlas('titulo', 'assets/titulo.png', 'assets/titulo.json');

    this.load.spritesheet('play-button', 'assets/playbutton_spritesheet.png', {
      frameWidth: 1774,
      frameHeight: 887
    });
  }

  create() {
    // Fundo preto.
    this.cameras.main.setBackgroundColor('#000000');

    // Garante que a fonte já esteja carregada quando a mensagem aparecer.
    document.fonts.load('28px ' + PRESS_KEY_FONT);

    // Deixa o container preto também (cobre as faixas fora do canvas).
    const container = document.getElementById('game-container');
    container.classList.add('intro-active');

    // Animação de corrida da personagem.
    this.anims.create({
      key: 'intro-run',
      frames: this.anims.generateFrameNumbers('intro-run', {
        start: 0,
        end: 5
      }),
      frameRate: 12,
      repeat: -1
    });

    // Começa fora da tela, à esquerda.
    const runner = this.add.sprite(RUN_START_X, VIEW_HEIGHT / 2, 'intro-run');
    runner.setScale(4);
    runner.setDepth(10); // passa na frente das letras
    runner.play('intro-run');

    // Atravessa a tela da esquerda para a direita e sai.
    this.tweens.add({
      targets: runner,
      x: RUN_END_X,
      duration: RUN_DURATION,
      ease: 'Linear',

      onComplete: () => {
        runner.destroy();
      }
    });

    // Animação dos ornamentos (quadros 01 a 08 do atlas).
    this.anims.create({
      key: 'title-ornaments',
      frames: this.anims.generateFrameNames('titulo', {
        prefix: 'ornamento_',
        start: 1,
        end: 8,
        zeroPad: 2
      }),
      frameRate: ORNAMENT_FRAME_RATE,
      repeat: 0
    });

    // Animação do botão Jogar (hover).
    this.anims.create({
      key: 'play-button-hover',
      frames: this.anims.generateFrameNumbers('play-button', {
        start: 0,
        end: 5
      }),
      frameRate: 30,
      repeat: 0
    });

    // Cria o título: as letras caem conforme a personagem passa.
    this.createTitle();
  }

  // TÍTULO: LETRAS CAINDO //
  createTitle() {
    // Todas as peças ficam num container no centro da tela.
    // Cada peça é posicionada em (0, 0) e o atlas a coloca no lugar original.
    const title = this.add.container(VIEW_WIDTH / 2, VIEW_HEIGHT / 2);

    let fallen = 0;

    TITLE_LETTERS.forEach(({ key, x }) => {
      // Começa acima da tela.
      const letter = this.add.image(0, -VIEW_HEIGHT, 'titulo', key);
      title.add(letter);

      // A letra cai quando a personagem chega na posição dela.
      const delay =
        ((x - RUN_START_X) / (RUN_END_X - RUN_START_X)) * RUN_DURATION;

      this.tweens.add({
        targets: letter,
        y: 0,
        delay: delay,
        duration: LETTER_FALL_DURATION,
        ease: 'Bounce.easeOut',

        onComplete: () => {
          fallen++;

          // Quando a última letra cair, começam os ornamentos.
          if (fallen === TITLE_LETTERS.length) {
            this.playOrnaments(title);
          }
        }
      });
    });
  }

  // ORNAMENTOS //
  playOrnaments(title) {
    const ornaments = this.add.sprite(0, 0, 'titulo', 'ornamento_01');
    title.add(ornaments);

    ornaments.play('title-ornaments');

    // Quando a animação terminar, aparece o símbolo.
    ornaments.once('animationcomplete', () => {
      this.showSymbol(title);
    });
  }

  // SÍMBOLO //
  showSymbol(title) {
    const symbol = this.add.image(0, 0, 'titulo', 'simbolo_01');
    symbol.setAlpha(0);
    title.add(symbol);

    // Transição de opacidade.
    this.tweens.add({
      targets: symbol,
      alpha: 1,
      duration: 1000,
      ease: 'Linear',

      onComplete: () => {
        // Só agora aparece a mensagem.
        this.showPressKeyText(title);
      }
    });
  }

  // MENSAGEM "PRESSIONE QUALQUER TECLA" //
  showPressKeyText(title) {
    const message = this.add.text(
      VIEW_WIDTH / 2,
      VIEW_HEIGHT - 50,
      'Pressione qualquer tecla para continuar',
      {
        fontFamily: PRESS_KEY_FONT,
        fontSize: '28px',
        color: '#ffffff'
      }
    );

    message.setOrigin(0.5);
    message.setAlpha(0);

    // Transição de opacidade: aparece gradualmente.
    this.tweens.add({
      targets: message,
      alpha: 1,
      duration: 1000,
      ease: 'Linear'
    });

    // Espera o jogador pressionar qualquer tecla (apenas uma vez).
    this.input.keyboard.once('keydown', () => {
      this.leaveTitleScreen(title, message);
    });
  }

  // SAÍDA DA MENSAGEM E REDUÇÃO DA IMAGEM //
  leaveTitleScreen(title, message) {
    // O botão aparece junto com o início da redução da imagem.
    this.showPlayButton();

    // Interrompe o fade-in caso ainda esteja acontecendo.
    this.tweens.killTweensOf(message);

    // O texto desaparece.
    this.tweens.add({
      targets: message,
      alpha: 0,
      duration: 400,
      ease: 'Linear'
    });

    // A imagem diminui e sobe para o 2º quarto da tela
    // (centro da faixa entre 1/4 e 2/4 da altura = 3/8).
    this.tweens.add({
      targets: title,
      scale: 0.5,
      y: VIEW_HEIGHT * 2 / 8,
      duration: 1000,
      ease: 'Cubic.easeInOut'
    });
  }

  // TEXTURA DO BRILHO //
  createGlowTexture() {
    if (this.textures.exists('play-glow')) {
      return;
    }

    const size = 256;
    const texture = this.textures.createCanvas('play-glow', size, size);
    const ctx = texture.getContext();

    // Gradiente circular: branco no centro, transparente nas bordas.
    const gradient = ctx.createRadialGradient(
      size / 2, size / 2, 0,
      size / 2, size / 2, size / 2
    );
    gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
    gradient.addColorStop(0.4, 'rgba(255, 255, 255, 0.4)');
    gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);
    texture.refresh();

    // O jogo usa pixelArt (filtro "nearest"), que deixaria o degradê em blocos.
    texture.setFilter(Phaser.Textures.FilterMode.LINEAR);
  }

  // BOTÃO JOGAR //
  showPlayButton() {
    // Brilho atrás do botão (criado antes, para ficar por baixo).
    this.createGlowTexture();

    const glow = this.add.image(VIEW_WIDTH / 2, PLAY_BUTTON_Y, 'play-glow');
    glow.setDisplaySize(GLOW_WIDTH, GLOW_HEIGHT);
    glow.setAlpha(0);

    const button = this.add.sprite(
      VIEW_WIDTH / 2,
      PLAY_BUTTON_Y,
      'play-button',
      0
    );

    button.setScale(PLAY_BUTTON_SCALE);
    button.setAlpha(0);

    // Transição de opacidade: aparece gradualmente.
    this.tweens.add({
      targets: button,
      alpha: 1,
      duration: 1000,
      ease: 'Linear',

      onComplete: () => {
        // Só reage ao mouse depois de estar visível.
        button.setInteractive({ useHandCursor: true });
      }
    });

    // Mouse entra: animação normal + brilho aparece.
    // Se a animação de saída ainda estiver rodando, apenas inverte o sentido.
    button.on('pointerover', () => {
      this.tweens.killTweensOf(glow);
      this.tweens.add({
        targets: glow,
        alpha: GLOW_MAX_ALPHA,
        duration: GLOW_FADE_MS,
        ease: 'Linear'
      });

      if (button.anims.isPlaying) {
        button.anims.reverse();
      } else {
        button.play('play-button-hover');
      }
    });

    // Mouse sai: animação ao contrário + brilho desaparece.
    button.on('pointerout', () => {
      this.tweens.killTweensOf(glow);
      this.tweens.add({
        targets: glow,
        alpha: 0,
        duration: GLOW_FADE_MS,
        ease: 'Linear'
      });

      if (button.anims.isPlaying) {
        button.anims.reverse();
      } else {
        button.playReverse('play-button-hover');
      }
    });

    // Clique: escurece a tela e leva para a cena do jogo.
    button.on('pointerdown', () => {
      // Impede cliques repetidos durante a transição.
      button.disableInteractive();

      this.cameras.main.fadeOut(600, 0, 0, 0);

      this.cameras.main.once(
        Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE,
        () => {
          // Devolve o fundo original do container (tirando o preto da introdução).
          document
            .getElementById('game-container')
            .classList.remove('intro-active');

          this.scene.start('PrototypeScene');
        }
      );
    });
  }

}

// CENA PRINCIPAL //

class PrototypeScene extends Phaser.Scene {

  constructor() {
    super('PrototypeScene');
  }

  // CARREGAMENTO DE RECURSOS //

  preload() {
    this.load.spritesheet('life-hearts', 'assets/hearts.png', {
      frameWidth: 64,
      frameHeight: 16
    });

    this.load.spritesheet('marie-idle', 'assets/idle_1.png', {
      frameWidth: 64,
      frameHeight: 64
    });

    this.load.spritesheet('marie-run', 'assets/run.png', {
      frameWidth: 64,
      frameHeight: 64
    });

    this.load.spritesheet('marie-jump', 'assets/jump.png', {
      frameWidth: 64,
      frameHeight: 64
    });

    this.load.spritesheet('landing-dust', 'assets/dust.png', {
      frameWidth: 663,
      frameHeight: 260
    });

  }


  create() {

    // PREPARAÇÃO DAS TEXTURAS //

    // Texturas temporárias feitas pelo próprio Phaser.
    createRectangleTexture(this, 'platform-placeholder', 180, 24, 0x438a5e);
    createRectangleTexture(this, 'ground-placeholder', 600, 40, 0x315c42);
    createSlimePlaceholderTexture(this);
    createSlimePuddleTexture(this);
    createSlimeProjectileTexture(this);
    createBottlePlaceholderTexture(this);
    createBottleDropTexture(this);

    // CRIAÇÃO DO CHÃO E DAS PLATAFORMAS //

    // O chão e as plataformas são estáticos.
    this.platforms = this.physics.add.staticGroup();

    // Sete blocos de chão formam uma superfície contínua.
    for (let x = 300; x <= WORLD_WIDTH; x += 600) {
      this.platforms.create(x, 520, 'ground-placeholder');
    }

    // Posições das plataformas elevadas.
    const platformPositions = [
      [350, 430],
      [630, 350],
      [1040, 400],
      [1260, 350],
      [1500, 430],
      [2190, 390],
      [2410, 350],
      [2670, 430]
    ];

    // Criação das plataformas nas posições definidas.
    for (const [x, y] of platformPositions) {
      this.platforms.create(x, y, 'platform-placeholder');
    }

    // CRIAÇÃO DA TEXTURA TEMPORÁRIA DO SLIME
    function createSlimePlaceholderTexture(scene) {

      const graphics = scene.make.graphics({
        x: 0,
        y: 0,
        add: false
      });

      // Corpo principal da gosma.
      graphics.fillStyle(0x16803b, 1);
      graphics.fillEllipse(32, 34, 60, 28);

      // Parte mais clara do corpo.
      graphics.fillStyle(0x38d96b, 1);
      graphics.fillEllipse(32, 30, 54, 24);

      // Brilho na superfície.
      graphics.fillStyle(0xb7ff77, 1);
      graphics.fillEllipse(24, 25, 16, 6);

      // Olhos.
      graphics.fillStyle(0xffffff, 1);
      graphics.fillCircle(23, 31, 5);
      graphics.fillCircle(41, 31, 5);

      // Pupilas.
      graphics.fillStyle(0x102b16, 1);
      graphics.fillCircle(24, 32, 2);
      graphics.fillCircle(42, 32, 2);

      // Gera a textura.
      graphics.generateTexture('slime-placeholder', 64, 48);

      graphics.destroy();
    }

    // CRIAÇÃO DA TEXTURA TEMPORÁRIA DA POÇA DE GOSMA
    function createSlimePuddleTexture(scene) {
      const graphics = scene.make.graphics({
        x: 0,
        y: 0,
        add: false
      });

      // Corpo principal da poça.
      graphics.fillStyle(0x16803b, 0.9);
      graphics.fillEllipse(24, 8, 46, 14);
      // Parte mais clara da gosma.
      graphics.fillStyle(0x65e879, 0.9);
      graphics.fillEllipse(22, 6, 25, 6);
      // Pequenas bolhas.
      graphics.fillStyle(0xb7ff77, 0.9);
      graphics.fillCircle(9, 5, 3);
      graphics.fillCircle(38, 7, 3);
      graphics.generateTexture('slime-puddle', 48, 16);

      graphics.destroy();
    }

    function createSlimeProjectileTexture(scene) {
      const graphics = scene.make.graphics({
        x: 0,
        y: 0,
        add: false
      });

      graphics.fillStyle(0x16803b, 1);
      graphics.fillEllipse(12, 8, 22, 14);

      graphics.fillStyle(0x65e879, 1);
      graphics.fillEllipse(11, 6, 14, 7);

      graphics.fillStyle(0xb7ff77, 1);
      graphics.fillCircle(7, 5, 2);

      graphics.generateTexture('slime-projectile', 24, 16);
      graphics.destroy();
    }

    // CRIAÇÃO DA TEXTURA TEMPORÁRIA DO FRASCO
    function createBottlePlaceholderTexture(scene) {
      const graphics = scene.make.graphics({
        x: 0,
        y: 0,
        add: false
      });

      // Silhueta externa do vidro.
      graphics.fillStyle(0x164e36, 1);
      graphics.fillEllipse(28, 45, 52, 42);
      graphics.fillRect(18, 8, 20, 29);

      // Parte interna do vidro.
      graphics.fillStyle(0x8bd5b4, 0.8);
      graphics.fillEllipse(28, 45, 44, 34);
      graphics.fillRect(21, 10, 14, 25);

      // Solução verde dentro do frasco.
      graphics.fillStyle(0x39b54a, 1);
      graphics.fillEllipse(28, 51, 38, 20);

      // Pequenas bolhas da solução.
      graphics.fillStyle(0xc9ff88, 1);
      graphics.fillCircle(21, 45, 3);
      graphics.fillCircle(31, 39, 2);
      graphics.fillCircle(36, 49, 2);

      // Reflexo no vidro.
      graphics.fillStyle(0xe5fff0, 0.85);
      graphics.fillRect(10, 37, 3, 12);

      // Rolha do frasco.
      graphics.fillStyle(0x6b4428, 1);
      graphics.fillRect(17, 3, 22, 7);

      // Gera a textura.
      graphics.generateTexture('bottle-placeholder', 56, 68);

      graphics.destroy();
    }

    // CRIAÇÃO DA TEXTURA TEMPORÁRIA DO RESPINGO
    function createBottleDropTexture(scene) {
      const graphics = scene.make.graphics({
        x: 0,
        y: 0,
        add: false
      });
      // Corpo principal do respingo.
      graphics.fillStyle(0x39b54a, 1);
      graphics.fillEllipse(6, 8, 10, 14);
      // Região mais clara.
      graphics.fillStyle(0xb7ff77, 1);
      graphics.fillEllipse(5, 5, 5, 5);
      graphics.generateTexture('bottle-drop', 12, 16);
      graphics.destroy();
    }

    // CRIAÇÃO DA MARIE //
    this.player = this.physics.add.sprite(100, 450, 'marie-idle', 0);

    // ANIMAÇÕES DA MARIE //
    // Correr e Parada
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

    // Tudo envolvendo o Pulo
    this.anims.create({
      key: 'marie-jump-up',
      frames: this.anims.generateFrameNumbers('marie-jump', {
        start: 0,
        end: 5
      }),
      frameRate: 6,
      repeat: 0
    });

    this.anims.create({
      key: 'marie-jump-fall',
      frames: this.anims.generateFrameNumbers('marie-jump', {
        start: 6,
        end: 9
      }),
      frameRate: 6,
      repeat: 0
    });

    this.anims.create({
      key: 'marie-jump-land',
      frames: this.anims.generateFrameNumbers('marie-jump', {
        start: 10,
        end: 12
      }),
      frameRate: 6,
      repeat: 0
    });

    this.anims.create({
      key: 'landing-dust',
      frames: this.anims.generateFrameNumbers('landing-dust', {
        start: 0,
        end: 8
      }),
      frameRate: 18,
      repeat: 0
    });

    this.player.play('marie-idle');

    // Vida | Corações
    // Primeiro dano: 3 corações para 2.
    this.anims.create({
      key: 'heart-damage-3',
      frames: this.anims.generateFrameNumbers('life-hearts', {
        frames: [0, 3, 6, 9]
      }),
      frameRate: 6,
      repeat: 0
    });

    // Segundo dano: 2 corações para 1.
    this.anims.create({
      key: 'heart-damage-2',
      frames: this.anims.generateFrameNumbers('life-hearts', {
        frames: [1, 4, 7, 10]
      }),
      frameRate: 6,
      repeat: 0
    });

    // Terceiro dano: 1 coração para 0.
    this.anims.create({
      key: 'heart-damage-1',
      frames: this.anims.generateFrameNumbers('life-hearts', {
        frames: [2, 5, 8, 11]
      }),
      frameRate: 6,
      repeat: 0
    });

    // FÍSICA E COLISÕES //

    // PLAYER - MARIE //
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

    // Configura a movimentação horizontal.
    this.player.body.setMaxVelocityX(PLAYER_MAX_SPEED);
    this.player.body.setDragX(PLAYER_DRAG);

    // INIMIGO - SLIME //
    this.slime = this.physics.add.sprite(1050, 475, 'slime-placeholder');

    this.slime.setCollideWorldBounds(true);

    this.slime.setBounce(0);

    this.physics.add.collider(this.slime, this.platforms);

    // INIMIGO 2 - FRASCO //
    this.bottle = this.physics.add.staticSprite(
      1800,
      468,
      'bottle-placeholder'
    );

    // CONFIGURAÇÃO DO ATAQUE DO FRASCO
    this.bottleAttack = {
      range: 265,
      isDetecting: false,
      dropsPerSide: 3,
      initialVelocityY: -520,
      minDropDistance: 40,
      cooldown: 1500,
      nextAttackTime: 0
    };

    // SISTEMA DE RESPINGOS DO FRASCO
    // Grupo que armazenará os respingos.
    this.bottleDrops = this.physics.add.group();

    // Colisão dos respingos com o chão e plataformas.
    // DETECTA QUANDO OS RESPINGOS ATINGEM O CHÃO OU PLATAFORMAS.
    this.physics.add.overlap(
      this.bottleDrops,
      this.platforms,
      this.handleBottleDropGround,
      this.shouldBottleDropCollide,
      this
    );

    // Detecta quando Marie encosta em um respingo.
    this.physics.add.overlap(
      this.player,
      this.bottleDrops,
      this.handleBottleDropPlayer,
      null,
      this
    );


    // SISTEMA DE DANO POR CONTATO COM O SLIME
    // Detecta quando Marie encosta no slime.
    this.physics.add.overlap(
      this.player,
      this.slime,
      this.handleSlimeContact,
      null,
      this
    );

    // SISTEMA DE POÇAS DE GOSMA DO SLIME
    // Grupo que armazenará todas as poças criadas.
    this.slimePuddles = this.physics.add.staticGroup();

    // Primeiro intervalo para criação de uma poça.
    this.nextPuddleTime = this.time.now + 1500;

    // Detecta quando Marie encosta em alguma poça.
    this.physics.add.overlap(
      this.player,
      this.slimePuddles,
      this.handleSlimePuddleContact,
      null,
      this
    );

    // SISTEMA DO PROJÉTIL DO SLIME 
    // Grupo de projéteis da gosma
    this.slimeProjectiles = this.physics.add.group();

    // Colisão entre Marie e os projéteis
    this.physics.add.overlap(
      this.player,
      this.slimeProjectiles,
      this.handleSlimeProjectileContact,
      null,
      this
    );

    // Destruir projéteis ao atingir plataformas
    this.physics.add.collider(
      this.slimeProjectiles,
      this.platforms,
      this.destroySlimeProjectile,
      null,
      this
    );

    // Detecta quando um projétil atinge o slime.
    this.physics.add.overlap(
      this.slime,
      this.slimeProjectiles,
      this.handleReflectedProjectileHit,
      null,
      this
    );

    // Patrulha do Slime
    this.slimePatrol = {
      minX: 780,
      maxX: 1050,
      speed: 70,
      direction: 1
    };

    // CONFIGURAÇÃO DO ATAQUE DO SLIME
    this.slimeAttack = {
      range: 320,
      verticalRange: 80,
      windUp: 600,
      cooldown: 1800,
      isPreparing: false,
      nextAttackTime: 0
    };

    // Começa andando para a direita.
    this.slime.setVelocityX(this.slimePatrol.speed);

    // CONFIGURAÇÃO DOS CONTROLES //

    this.keys = this.input.keyboard.addKeys({
      left: Phaser.Input.Keyboard.KeyCodes.A,
      right: Phaser.Input.Keyboard.KeyCodes.D,
      jump: Phaser.Input.Keyboard.KeyCodes.SPACE,
      parry: Phaser.Input.Keyboard.KeyCodes.K
    });

    // CONTROLES AO SAIR DA TELA CHEIA //

    this.scale.on('leavefullscreen', () => {

      // Reseta o estado das teclas.
      this.keys.left.reset();
      this.keys.right.reset();
      this.keys.jump.reset();
      this.keys.parry.reset();

      // Interrompe a movimentação horizontal.
      this.player.body.setAccelerationX(0);
      this.player.setVelocityX(0);

    });

    // CONFIGURAÇÃO DA CÂMERA //

    // Limites de movimentação da câmera.
    this.cameras.main.setBounds(0, 0, WORLD_WIDTH, VIEW_HEIGHT);

    // A câmera acompanha o jogador horizontalmente.
    this.cameras.main.startFollow(this.player, true, 1, 0);

    // ESTADOS DO PULO E ATERRISSAGEM //
    this.wasOnGround = false;
    this.ignoreInitialLanding = true;
    this.isLanding = false;

    // Detecta o fim da animação de aterrissagem.
    this.player.on('animationcomplete', (animation) => {

      if (animation.key === 'marie-jump-land') {
        this.isLanding = false;
      }

    });


    // INTERFACE DO JOGO (HUD) //

    // Instruções dos controles.
    this.add.text(16, 14, 'A / D: mover     ESPAÇO: pular', {
      fontFamily: 'Arial, Helvetica, sans-serif',
      fontSize: '18px',
      color: '#ffffff',
      backgroundColor: '#172554',
      padding: { x: 10, y: 8 }
    }).setScrollFactor(0);

    // VIDA //
    this.lives = 3;
    this.isInvulnerable = false;

    // Exibe os corações do jogador.
    this.lifeHud = this.add.sprite(-20, 100, 'life-hearts', 0);

    this.lifeHud.setOrigin(0, 0);
    this.lifeHud.setScale(3);
    this.lifeHud.setScrollFactor(0);

    this.updateLifeHud();

    // SISTEMA DE PARRY
    this.isParrying = false;

    // SISTEMA DA MÁQUINA FINAL
    this.machineSystem = new window.MachineSystem(this, {
      x: WORLD_WIDTH - 250,
      y: 434,
      interactionRange: 110,
      interactionVerticalRange: 95
    });

  }

  // ATUALIZAÇÃO DA CENA //
  update(time, delta) {

    // ATUALIZAÇÃO DA MÁQUINA FINAL
    this.machineSystem.update(delta);
    // Impede os controles de Marie durante o puzzle
    // e depois da conclusão da fase.
    if (this.machineSystem.blocksPlayerControls) {
      return;
    }

    // MOVIMENTAÇÃO HORIZONTAL //
    if (this.keys.left.isDown) {
      this.player.body.setAccelerationX(-PLAYER_ACCELERATION);
      this.player.setFlipX(true);
    } else if (this.keys.right.isDown) {
      this.player.body.setAccelerationX(PLAYER_ACCELERATION);
      this.player.setFlipX(false);
    } else {
      this.player.body.setAccelerationX(0);
    }

    // VERIFICAÇÃO DO CHÃO //
    const isOnGround =
      this.player.body.blocked.down ||
      this.player.body.touching.down;

    // PULO DO JOGADOR //
    if (Phaser.Input.Keyboard.JustDown(this.keys.jump) && isOnGround) {
      this.isLanding = false;
      this.player.setVelocityY(-JUMP_SPEED);
    }

    // DETECÇÃO DE ATERRISSAGEM //
    const justLanded =
      !this.wasOnGround &&
      isOnGround &&
      this.player.body.velocity.y >= 0;
    if (justLanded) {
      if (this.ignoreInitialLanding) {
        // Ignora a primeira queda ao iniciar o jogo.
        this.ignoreInitialLanding = false;
      } else {
        // Inicia a animação de aterrissagem.
        this.isLanding = true;
        this.player.play('marie-jump-land');
        // Cria o efeito de poeira.
        this.createLandingDust();
      }
    }

    // Atualiza o estado do chão.
    this.wasOnGround = isOnGround;

    // ANIMAÇÕES DE MOVIMENTAÇÃO //
    const isMoving = Math.abs(this.player.body.velocity.x) > 10;
    const isGoingUp = this.player.body.velocity.y < 0;
    const isAirborne = !isOnGround || isGoingUp;

    if (!this.isLanding) {
      let animationKey;
      if (isAirborne) {
        // SUBIDA OU DESCIDA
        animationKey = isGoingUp
          ? 'marie-jump-up'
          : 'marie-jump-fall';
      } else {
        // PARADA OU CORRIDA
        animationKey = isMoving
          ? 'marie-run'
          : 'marie-idle';
      }
      // Evita reiniciar a animação em todas as atualizações.
      if (this.player.anims.currentAnim?.key !== animationKey) {
        this.player.play(animationKey);
      }

    }

    // MOVIMENTAÇÃO DO SLIME
    if (this.slime.active) {
      // Verifica se atingiu o limite direito e esquerdo.
      if (this.slime.x >= this.slimePatrol.maxX) {
        this.slimePatrol.direction = -1;
      } else if (this.slime.x <= this.slimePatrol.minX) {
        this.slimePatrol.direction = 1;
      }

      // Aplica a velocidade conforme a direção.
      this.slime.setVelocityX(
        this.slimePatrol.speed * this.slimePatrol.direction
      );

      // Vira o slime conforme a direção.
      this.slime.setFlipX(this.slimePatrol.direction < 0);

      // CRIAÇÃO PERIÓDICA DE POÇAS
      if (
        this.time.now >= this.nextPuddleTime &&
        this.slime.body.blocked.down
      ) {
        this.createSlimePuddle();
        // Define quando a próxima poça poderá aparecer.
        this.nextPuddleTime = this.time.now + 700;
      }

      // DETECÇÃO DA MARIE PARA INICIAR O ATAQUE DO SLIME
      const distanceX = Math.abs(this.player.x - this.slime.x);
      const distanceY = Math.abs(this.player.y - this.slime.y);

      if (
        distanceX <= this.slimeAttack.range &&
        distanceY <= this.slimeAttack.verticalRange &&
        !this.slimeAttack.isPreparing &&
        this.time.now >= this.slimeAttack.nextAttackTime
      ) {
        this.prepareSlimeAttack();
      }

    }

    // DETECÇÃO DA MARIE PELO FRASCO
    const distanceX = Math.abs(this.player.x - this.bottle.x);
    const isPlayerInRange = distanceX <= this.bottleAttack.range;

    // Marie entrou no alcance.
    if (isPlayerInRange && !this.bottleAttack.isDetecting) {
      console.log('Frasco detectou Marie!');
      this.bottleAttack.isDetecting = true;
    } else if (!isPlayerInRange && this.bottleAttack.isDetecting) {
      console.log('Marie saiu do alcance do frasco.');
      this.bottleAttack.isDetecting = false;
    }

    // ATAQUE AUTOMÁTICO DO FRASCO
    if (
      this.bottleAttack.isDetecting &&
      this.time.now >= this.bottleAttack.nextAttackTime
    ) {
      // Lança os seis respingos.
      this.launchBottleAttack();
      // Define quando poderá realizar outro ataque.
      this.bottleAttack.nextAttackTime =
        this.time.now + this.bottleAttack.cooldown;
    }

    // ATIVAÇÃO DA TECLA DE PARRY //
    if (Phaser.Input.Keyboard.JustDown(this.keys.parry)) {
      this.activateParry();
    }

  }

  // SISTEMA DE VIDA - PT2 //
  updateLifeHud() {
    const framesByLives = {
      3: 0,
      2: 9,
      1: 10,
      0: 11
    };
    this.lifeHud.setFrame(framesByLives[this.lives]);
  }

  takeDamage() {
    if (this.isInvulnerable || this.lives <= 0) {
      return;
    }

    const livesBeforeDamage = this.lives;
    this.lives--;

    // ANIMAÇÃO DOS CORAÇÕES.
    const damageAnimations = {
      3: 'heart-damage-3',
      2: 'heart-damage-2',
      1: 'heart-damage-1'
    };

    const animationKey = damageAnimations[livesBeforeDamage];
    this.lifeHud.play(animationKey);

    // SISTEMA DE INVULNERABILIDADE. //
    this.isInvulnerable = true;

    // Efeito visual de piscar da personagem.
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

    // Tempo de invulnerabilidade.
    this.time.delayedCall(DAMAGE_INVULNERABILITY_MS, () => {
      this.isInvulnerable = false;
    });

    // VERIFICAÇÃO DE DERROTA. (BETA) //
    if (this.lives === 0) {
      console.log('Marie perdeu todas as vidas!');
    }
  }

  // POEIRA NA ATERRISSAGEM //
  createLandingDust() {
    const dust = this.add.sprite(
      this.player.x,
      this.player.body.bottom + 10,
      'landing-dust'
    );
    // Posiciona a poeira junto aos pés da Marie.
    dust.setOrigin(0.5, 1);
    // Reduz o tamanho da imagem original.
    dust.setScale(0.1);
    // Desenha a poeira acima da personagem.
    dust.setDepth(this.player.depth + 1);
    // Executa a animação uma única vez.
    dust.play('landing-dust');
    // Remove o efeito quando a animação terminar.
    dust.once('animationcomplete', () => {
      dust.destroy();
    });

  }

  // CRIAÇÃO DAS POÇAS DE GOSMA //
  createSlimePuddle() {
    // Cria a poça na posição atual do slime.
    const puddle = this.slimePuddles.create(
      this.slime.x,
      this.slime.body.bottom - 4,
      'slime-puddle'
    );
    // Remove a poça depois de 1,5 segundos.
    this.time.delayedCall(1500, () => {
      puddle.destroy();
    });
  }

  shootSlimeProjectile() {
    // Verifica se o slime está vivo
    if (!this.slime.active) {
      return;
    }

    // Descobre em qual direção Marie está
    const direction = this.player.x < this.slime.x ? -1 : 1;

    // Cria o projétil diretamente no grupo
    const projectile = this.slimeProjectiles.create(
      this.slime.x + direction * 38,
      this.slime.y - 3,
      'slime-projectile'
    );

    // Desativa a gravidade do projétil
    projectile.body.setAllowGravity(false);
    // Define sua velocidade e direção
    projectile.setVelocity(direction * 350, 0);
    projectile.setDepth(this.slime.depth + 1);

    // Remove o projétil após 1 segundos
    this.time.delayedCall(1500, () => {
      if (projectile.active) {
        projectile.destroy();
      }
    });
  }

  // PREPARAÇÃO DO ATAQUE DO SLIME
  prepareSlimeAttack() {
    // Impede preparações duplicadas.
    if (!this.slime.active || this.slimeAttack.isPreparing) {
      return;
    }

    // Ativa o estado de preparação.
    this.slimeAttack.isPreparing = true;
    // Clareia o slime para avisar sobre o ataque.
    this.slime.setTint(0xb7ff77);
    // Aguarda o tempo de preparação.
    this.time.delayedCall(this.slimeAttack.windUp, () => {

      // Verifica se o slime ainda existe.
      if (!this.slime.active) {
        return;
      }
      // Retira o efeito visual.
      this.slime.clearTint();
      // Finaliza a preparação.
      this.slimeAttack.isPreparing = false;
      // Define o tempo para o próximo ataque.
      this.slimeAttack.nextAttackTime =
        this.time.now + this.slimeAttack.cooldown;
      // Dispara o projétil.
      this.shootSlimeProjectile();
    });

  }

  // TIPOS DE DANOS DO SLIME
  // Por contato
  handleSlimeContact() {
    this.takeDamage();
  }

  // Pela a gosma do chão
  handleSlimePuddleContact() {
    this.takeDamage();
  }

  // Por projétil
  handleSlimeProjectileContact(player, projectile) {
    // Evita processar novamente um projétil já refletido.
    if (projectile.getData('isReflected')) {
      return;
    }
    // Verifica se Marie acertou o parry.
    if (this.isParrying) {
      // Marca o projétil como refletido.
      projectile.setData('isReflected', true);
      // Inverte a direção horizontal do projétil.
      projectile.setVelocityX(-projectile.body.velocity.x);
      console.log('Projétil refletido!');
      return;
    }
    // Se não houve parry, o projétil desaparece.
    projectile.destroy();
    // Marie recebe dano.
    this.takeDamage();
  }

  destroySlimeProjectile(projectile) {
    projectile.destroy();
  }

  // SISTEMA DE PARRY - PT2 //
  activateParry() {
    // Impede reativar o parry enquanto ele estiver ativo.
    if (this.isParrying) {
      return;
    }

    // Ativa a janela de defesa.
    this.isParrying = true;
    console.log('Parry ativado!');

    // Desativa a defesa depois de 100 milissegundos.
    this.time.delayedCall(100, () => {
      this.isParrying = false;
    });
  }

  // DANO CAUSADO PELO PROJÉTIL REFLETIDO
  handleReflectedProjectileHit(slime, projectile) {

    // Só permite derrotar o slime com projéteis refletidos.
    if (!projectile.getData('isReflected')) {
      return;
    }

    // Remove o projétil.
    projectile.destroy();

    // Remove o slime.
    slime.destroy();

    console.log('Slime derrotado!');
  }

  // VERIFICAÇÕES - ATAQUE DO FRASCO //
  // VERIFICA SE O RESPINGO ESTÁ CAINDO.
  shouldBottleDropCollide(drop) {
    return drop.active && drop.body.velocity.y > 0;
  }

  // RESPINGO ATINGIU O CHÃO OU UMA PLATAFORMA.
  handleBottleDropGround(drop, platform) {
    if (!drop.active) {
      return;
    }
    drop.destroy();
    console.log('Respingo atingiu uma superfície!');
  }

  // RESPINGO ATINGIU MARIE.
  handleBottleDropPlayer(player, drop) {
    if (!drop.active) {
      return;
    }
    drop.destroy();
    this.takeDamage();
  }

  // FUNÇÕES TESTES //
  // LANÇAMENTO DOS RESPINGOS DO FRASCO
  launchBottleAttack() {
    // Verifica se o frasco existe.
    if (!this.bottle.active) {
      return;
    }

    // Posição inicial dos respingos.
    const startY = this.bottle.y - 28;
    // Altura superior do chão.
    const groundTopY = 501;
    // Metade da altura do corpo físico do respingo.
    const dropHalfHeight = 8;
    // Posição central do respingo quando tocar o chão.
    const landingY = groundTopY - dropHalfHeight;
    // Gravidade configurada no jogo.
    const gravityY = this.physics.world.gravity.y;
    // Velocidade inicial para cima.
    const initialVelocityY = this.bottleAttack.initialVelocityY;
    // Distância vertical entre o lançamento e a queda.
    const verticalDistance = landingY - startY;

    // Calcula quanto tempo o respingo levará para atingir o chão.
    const flightTime = (
      -initialVelocityY +
      Math.sqrt(
        initialVelocityY ** 2 +
        2 * gravityY * verticalDistance
      )
    ) / gravityY;

    // Lança três respingos para cada lado.
    const directions = [-1, 1];
    for (const direction of directions) {
      for (let i = 0; i < this.bottleAttack.dropsPerSide; i++) {
        // Sorteia a distância de queda dentro da área permitida.
        const distance = Phaser.Math.FloatBetween(
          this.bottleAttack.minDropDistance,
          this.bottleAttack.range
        );

        // Define a posição horizontal onde o respingo deverá cair.
        const targetX = this.bottle.x + direction * distance;
        // Pequena variação na posição inicial.
        const spawnX = this.bottle.x + Phaser.Math.FloatBetween(-3, 3);

        // Cria o respingo.
        const drop = this.bottleDrops.create(
          spawnX,
          startY,
          'bottle-drop'
        );

        // Identificação temporária para diagnóstico.
        const side = direction === -1 ? 'Esquerda' : 'Direita';
        drop.setData('debugId', `${side}-${i + 1}`);
        drop.setData('debugOverlapLogged', false);

        // Permite a ação da gravidade.
        drop.body.setAllowGravity(true);
        // Calcula a velocidade horizontal necessária.
        const velocityX = (targetX - spawnX) / flightTime;
        // Aplica as velocidades.
        drop.setVelocity(velocityX, initialVelocityY);
        // Desenha o respingo acima do frasco.
        drop.setDepth(this.bottle.depth + 1);
      }
    }
    console.log('Frasco lançou seis respingos!');

  }

}


// CONFIGURAÇÃO DO PHASER //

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

  scene: [IntroScene, PrototypeScene]
};


// Inicialização do jogo.
const game = new Phaser.Game(gameConfig);

// Tela Cheia
const fullscreenButton = document.getElementById('fullscreen-button');

fullscreenButton.addEventListener('click', () => {
  game.scale.toggleFullscreen();
});