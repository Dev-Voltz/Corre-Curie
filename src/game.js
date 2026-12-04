'use strict';

// CORREÇÃO DE COMPATIBILIDADE — GAMEPAD PHASER 3.90.0
(() => {
  const GamepadPlugin = Phaser.Input.Gamepad.GamepadPlugin;
  const prototype = GamepadPlugin.prototype;

  // Evita aplicar a correção mais de uma vez.
  if (prototype.__correCurieGamepadFix) {
    return;
  }

  const originalStopListeners = prototype.stopListeners;

  prototype.stopListeners = function () {
    // Guarda a lista original de controles.
    const originalGamepads = this.gamepads;

    // Remove temporariamente as posições vazias.
    if (Array.isArray(originalGamepads)) {
      this.gamepads = originalGamepads.filter(Boolean);
    }

    try {
      // Executa o método original do Phaser.
      return originalStopListeners.call(this);

    } finally {
      // Restaura a lista original, preservando os índices.
      this.gamepads = originalGamepads;
    }
  };

  prototype.__correCurieGamepadFix = true;

  console.log('Correção de compatibilidade do Gamepad aplicada.');
})();

  // ATALHO GLOBAL DO GAMEPAD — BOTÃO LB
  window.installLBRestart = function (scene) {

    const gamepadPlugin = scene.input.gamepad;

    if (!gamepadPlugin) {
      return;
    }

    let restartRequested = false;

    const handleLBPress = (pad, button) => {

      // LB corresponde ao botão 4 no mapeamento padrão Xbox.
      if (button.index !== 4 || restartRequested) {
        return;
      }

      restartRequested = true;

      const currentScene = scene.sys.settings.key;

      console.log('LB pressionado: retornando à fase.');

      // Se já estiver na gameplay, reinicia a própria cena.
      if (currentScene === 'PrototypeScene') {
        scene.scene.restart();
      } else {
        // De qualquer outra tela, inicia a gameplay.
        scene.scene.start('PrototypeScene');
      }
    };

    gamepadPlugin.on('down', handleLBPress);

    // Remove o evento ao encerrar a cena para evitar duplicações.
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      gamepadPlugin.off('down', handleLBPress);
    });
  };

// CONFIGURAÇÕES GERAIS //

const VIEW_WIDTH = 960;
const VIEW_HEIGHT = 540;
const WORLD_WIDTH = 6400;

// CONFIGURAÇÕES DOS SLIMES
// Cada objeto representa um slime e sua área individual de patrulha.
// Posições provisórias: podem ser ajustadas conforme o level design.
const SLIME_CONFIGURATIONS = [
  {
    x: 1080,
    y: 475,
    minX: 845,
    maxX: 1250,
    speed: 80
  },
  {
    x: 5100,
    y: 290,
    minX: 5025,
    maxX: 5192,
    speed: 80
  }
];
// DOCUMENTOS COLETÁVEIS DA PESQUISA
// POSIÇÕES PROVISÓRIAS — AJUSTAR NO LEVEL DESIGN

const RESEARCH_FRAGMENT_DISPLAY_SIZE = 52;

const RESEARCH_FRAGMENT_POSITIONS = [
  { key: 'research-fragment-1', index: 1, x: 2130, y: 280 },
  { key: 'research-fragment-2', index: 2, x: 3270, y: 300 },
  { key: 'research-fragment-3', index: 3, x: 5505, y: 280 }
];

const PLAYER_MAX_SPEED = 220;
const PLAYER_ACCELERATION = 900;
const PLAYER_DRAG = 1000;
const JUMP_SPEED = 520;

const DAMAGE_INVULNERABILITY_MS = 1000;
const PARRY_COOLDOWN_MS = 500;

// CONFIGURAÇÃO DA TELA DE DERROTA //

const DEFEAT_FADE_DELAY_MS = 700;
const DEFEAT_FADE_MS = 500; //fade para tela preta

// CENA DO CALDEIRÃO
const GAMEOVER_SCALE = 3;
const GAMEOVER_CAULDRON_X = VIEW_WIDTH / 2;
const GAMEOVER_CAULDRON_Y = VIEW_HEIGHT - 60;
const GAMEOVER_CAULDRON_DELAY_MS = 500;
const GAMEOVER_CAULDRON_FADE_MS = 800;
const GAMEOVER_FALL_MS = 900; //duração da queda

const CAULDRON_BASE_ROW = 42; //base do caldeirão (JSON)
const CAULDRON_SURFACE_ROW = 15; //linha em que o caldeirão corta a personagem

// Última linha com pixels de cada frame
const CAULDRON_FALL_BOTTOMS = [28, 26, 24, 22, 20, 18, 16, 15, 14];

// IMAGEM "VOCÊ PERDEU" //

const GAMEOVER_IMAGE_Y = 150;
const GAMEOVER_IMAGE_FADE_MS = 1800;
const GAMEOVER_IMAGE_DELAY_MS = 600;

// Redução da escala
const GAMEOVER_IMAGE_SHRINK_DELAY_MS = 500;
const GAMEOVER_IMAGE_SHRINK_MS = 900;
const GAMEOVER_IMAGE_FINAL_SCALE = 0.6;
const GAMEOVER_IMAGE_FINAL_Y = VIEW_HEIGHT * 0.25;

// BOTÕES DA TELA DE DERROTA //

const GAMEOVER_BUTTONS_FADE_MS = 800;
const GAMEOVER_BUTTON_SCALE = 0.5;
const GAMEOVER_RETRY_Y = 260;
const GAMEOVER_MENU_Y = 305;
const GAMEOVER_BUTTON_GLOW_HEIGHT = 40;
const GAMEOVER_RETRY_GLOW_WIDTH = 255;
const GAMEOVER_MENU_GLOW_WIDTH = 190;
const GAMEOVER_LEAVE_FADE_MS = 600;

// CONFIGURAÇÃO DO PLANO DE FUNDO (PARALAXE) //

const BG_SCALE = 3;

const BG_GROUND_Y = 500;

//Efeito paralaxe
const PARALLAX_LAYERS = [
  { key: 'bg-far-buildings', factor: 0.1 },
  { key: 'bg-buildings', factor: 0.25 },
  { key: 'bg-foreground', factor: 0.5 }
];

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
const PLAY_BUTTON_SCALE = 1;

// CONFIGURAÇÃO DO BOTÃO CRÉDITOS //

const CREDITS_BUTTON_Y = PLAY_BUTTON_Y + 50;
const CREDITS_BUTTON_SCALE = 0.5;

const CREDITS_GLOW_WIDTH = 200 * CREDITS_BUTTON_SCALE;
const CREDITS_GLOW_HEIGHT = 70 * CREDITS_BUTTON_SCALE;

// CONFIGURAÇÃO DA INTRODUÇÃO //

// Animação da intro da personagem
const RUN_START_X = -100;
const RUN_END_X = VIEW_WIDTH + 100;
const RUN_DURATION = 3500;

// Animação das letras e ornamentos
const LETTER_FALL_DURATION = 800;
const ORNAMENT_FRAME_RATE = 10;

// Letras do título e o x do centro de cada uma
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

// Escala final depois de pressinar qualquer tecla
const TITLE_MENU_SCALE = 0.5;
const TITLE_MENU_Y = VIEW_HEIGHT * 2 / 8;

// Duração do fade ao voltar direto para o menu principal
const MENU_RETURN_FADE_MS = 500;

// Fonte da mensagem "Pressione qualquer tecla"
const PRESS_KEY_FONT = '"Pixelify Sans", Arial, sans-serif';

const RESEARCH_HUD_FONT = '"Silkscreen", monospace';

// CONFIGURAÇÃO DOS CRÉDITOS //

const CREDITS_FONT = PRESS_KEY_FONT;
const CREDITS_PANEL_WIDTH = 620;
const CREDITS_PANEL_HEIGHT = 340;
const CREDITS_PANEL_BORDER = 1;
const CREDITS_OPEN_MS = 400;
const CREDITS_TEXT_FADE_MS = 400; //fade-in do texto

const CREDITS_LIST = [
  { name: 'Direção Criativa e Game Design', role: 'José L. A. Guimarães' },
  { name: 'Direção de Arte e Design Visual', role: 'Luís G. C. Holanda' },
  { name: 'Desenvolvimento de Software e Design de Áudio', role: 'Pedro J. Carvalho' },
  { name: 'Desenvolvimento de Software', role: 'Muryllo S. Oliveira' }
];

// Brilho atrás do botão "Jogar"
const GLOW_WIDTH = 140;
const GLOW_HEIGHT = 70;
const GLOW_MAX_ALPHA = 0.20;
const GLOW_FADE_MS = 300;

// SLIMES //
// As posições y de SLIME_CONFIGURATIONS foram pensadas para o corpo antigo (64 × 48).
// A arte nova tem os pés 8 px mais abaixo do centro do sprite, então o y de criação
// é reduzido neste valor para os pés continuarem na mesma altura.
const SLIME_SPAWN_Y_OFFSET = 8;

// FRASCO //
const BOTTLE_SCALE = 0.175;
const BOTTLE_FEET_Y = 502;

// EFEITOS SONOROS //
const SFX_VOLUMES = {
  'sfx-ui-click': 0.8,
  'sfx-credits-exit': 1,
  'sfx-run': 1,
  'sfx-parry': 0.35,
  'sfx-slime-shot': 0.25,
  'sfx-bottle-shot': 0.7,
  'bgm-game': 0.3,
  'sfx-collect': 0.7,
  'sfx-collect-complete': 0.5,
  'sfx-game-over': 0.6
};

function playSfx(scene, key) {
  if (!scene.sound || !scene.cache.audio.exists(key)) {
    return;
  }
  scene.sound.play(key, { volume: SFX_VOLUMES[key] ?? 0.5 });
}

class IntroScene extends Phaser.Scene {

  constructor() {
    super('IntroScene');
  }

  init(data) {
    // Menu principal da tela de derrota
    this.skipToMenu = !!(data && data.skipToMenu);
  }

  preload() {
    this.load.spritesheet('intro-run', 'assets/run_spritesheet.png', {
      frameWidth: 32,
      frameHeight: 32
    });

    this.load.atlas('titulo', 'assets/titulo.png', 'assets/titulo.json');

    this.load.spritesheet('play-button', 'assets/playbutton_spritesheet.png', {
      frameWidth: 200,
      frameHeight: 100
    });

    this.load.spritesheet('credits-button', 'assets/creditos_spritesheet.png', {
      frameWidth: 200,
      frameHeight: 100
    });

    this.load.audio('sfx-ui-click', 'sfx/click_botao.wav');
    this.load.audio('sfx-credits-exit', 'sfx/saida_tela_creditos.mp3');
  }

  create() {
    window.installLBRestart(this);

    this.cameras.main.setBackgroundColor('#000000');

    // Garante que a fonte esteja carregada antes da imagem aparecer
    document.fonts.load('28px ' + PRESS_KEY_FONT);

    // Deixa o container preto
    const container = document.getElementById('game-container');
    container.classList.add('intro-active');

    if (!this.skipToMenu) {

      // Animação de corrida da personagem
      this.anims.create({
        key: 'intro-run',
        frames: this.anims.generateFrameNumbers('intro-run', {
          start: 0,
          end: 5
        }),
        frameRate: 12,
        repeat: -1
      });

      // Começa fora da tela, à esquerda
      const runner = this.add.sprite(RUN_START_X, VIEW_HEIGHT / 2, 'intro-run');
      runner.setScale(4);
      runner.setDepth(10); // passa na frente das letras
      runner.play('intro-run');

      // Atravessa a tela da esquerda para a direita e sai
      this.tweens.add({
        targets: runner,
        x: RUN_END_X,
        duration: RUN_DURATION,
        ease: 'Linear',

        onComplete: () => {
          runner.destroy();
        }
      });
    }

    // Animação dos ornamentos (quadros 01 a 08 do atlas)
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

    // Animação do botão "Jogar" (hover)
    this.anims.create({
      key: 'play-button-hover',
      frames: this.anims.generateFrameNumbers('play-button', {
        start: 0,
        end: 5
      }),
      frameRate: 18,
      repeat: 0
    });

    // Animação do botão "Créditos" (hover)
    this.anims.create({
      key: 'credits-button-hover',
      frames: this.anims.generateFrameNumbers('credits-button', {
        start: 0,
        end: 5
      }),
      frameRate: 18,
      repeat: 0
    });

    // Letras caindo conforme a corrida da personagem
    // Ou direto para o Menu Principal
    if (this.skipToMenu) {
      this.showMenuDirectly();
    } else {
      this.createTitle();
    }
  }

  // QUEDA DAS LETRAS //
  createTitle() {
    // As peças ficam em um container no centro da tela
    // Cada peça é posicionada em (0, 0) e o atlas a coloca na posição original
    const title = this.add.container(VIEW_WIDTH / 2, VIEW_HEIGHT / 2);

    let fallen = 0;

    TITLE_LETTERS.forEach(({ key, x }) => {
      // Queda começa acima da tela
      const letter = this.add.image(0, -VIEW_HEIGHT, 'titulo', key);
      title.add(letter);

      // A letra cai conforme a corrida da personagem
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

          // Quando a última letra cair, acontece a animação dos ornamentos
          if (fallen === TITLE_LETTERS.length) {
            this.playOrnaments(title);
          }
        }
      });
    });
  }

  // MENU DIRETO //
  showMenuDirectly() {
    // Título já reduzido de escala e na posição final do menu principal
    const title = this.add.container(VIEW_WIDTH / 2, TITLE_MENU_Y);
    title.setScale(TITLE_MENU_SCALE);

    TITLE_LETTERS.forEach(({ key }) => {
      title.add(this.add.image(0, 0, 'titulo', key));
    });
    title.add(this.add.image(0, 0, 'titulo', 'ornamento_08'));
    title.add(this.add.image(0, 0, 'titulo', 'simbolo_01'));

    // Transição de opacidade vinda do preto
    this.cameras.main.fadeIn(MENU_RETURN_FADE_MS, 0, 0, 0);

    this.showPlayButton();
    this.showCreditsButton();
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

    // Transição de opacidade
    this.tweens.add({
      targets: symbol,
      alpha: 1,
      duration: 1000,
      ease: 'Linear',

      onComplete: () => {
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

    // Transição de opacidade: aparece gradualmente
    this.tweens.add({
      targets: message,
      alpha: 1,
      duration: 1000,
      ease: 'Linear'
    });

    // Espera o usuário pressionar qualquer tecla
    this.input.keyboard.once('keydown', () => {
      this.leaveTitleScreen(title, message);
    });
  }

  // SAÍDA DA MENSAGEM E REDUÇÃO DA IMAGEM //
  leaveTitleScreen(title, message) {
    this.showPlayButton();
    this.showCreditsButton();

    // Interrompe o fade-in caso ainda esteja acontecendo
    this.tweens.killTweensOf(message);

    // Desaparecimento da mensagem
    this.tweens.add({
      targets: message,
      alpha: 0,
      duration: 500,
      ease: 'Linear',
      onComplete: () => {
        message.destroy();
      }
    });

    // Redução da escala
    this.tweens.add({
      targets: title,
      scale: TITLE_MENU_SCALE,
      y: TITLE_MENU_Y,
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

    // Gradiente circular: branco no centro, transparente nas bordas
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

    // O jogo usa pixelArt (filtro "nearest"), que deixaria o degradê em blocos
    texture.setFilter(Phaser.Textures.FilterMode.LINEAR);
  }

  // BOTÃO DE MENU ("Jogar", "Créditos") //
  createMenuButton({ texture, hoverAnim, y, glowWidth, glowHeight, hitArea, onClick, scale = PLAY_BUTTON_SCALE }) {
    // Brilho atrás do botão
    this.createGlowTexture();

    const glow = this.add.image(VIEW_WIDTH / 2, y, 'play-glow');
    glow.setDisplaySize(glowWidth, glowHeight);
    glow.setAlpha(0);

    const button = this.add.sprite(VIEW_WIDTH / 2, y, texture, 0);

    button.setScale(scale);
    button.setAlpha(0);

    // Transição de opacidade: aparece gradualmente
    this.tweens.add({
      targets: button,
      alpha: 1,
      duration: 1000,
      ease: 'Linear',

      onComplete: () => {
        // Só reage ao mouse depois de estar visível
        // A área de clique corresponde somente ao texto
        button.setInteractive({
          hitArea: hitArea,
          hitAreaCallback: Phaser.Geom.Rectangle.Contains,
          useHandCursor: true
        });
      }
    });

    // Mouse entra: animação + brilho
    // Se a animação de saída ainda estiver acontecendo, apenas inverte o sentido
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
        button.play(hoverAnim);
      }
    });

    // Mouse sai: animação ao contrário + brilho desaparece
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
        button.playReverse(hoverAnim);
      }
    });

    // Clique (opcional)
    if (onClick) {
      button.on('pointerdown', () => {
        playSfx(this, 'sfx-ui-click');
        onClick(button);
      });
    }

    return button;
  }

  // BOTÃO JOGAR //
  showPlayButton() {
    this.createMenuButton({
      texture: 'play-button',
      hoverAnim: 'play-button-hover',
      y: PLAY_BUTTON_Y,
      glowWidth: GLOW_WIDTH,
      glowHeight: GLOW_HEIGHT,
      hitArea: new Phaser.Geom.Rectangle(30, 20, 140, 56),

      // Clique: escurece a tela e leva para a próxima scene
      onClick: (button) => {
        // Impede cliques repetidos durante a transição
        button.disableInteractive();

        this.cameras.main.fadeOut(600, 0, 0, 0);

        this.cameras.main.once(
          Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE,
          () => {
            // Devolve o fundo original do container (tirando o preto da intro)
            document
              .getElementById('game-container')
              .classList.remove('intro-active');

            // Nova partida: zera as derrotas acumuladas
            this.registry.set('tentativas', 0);

            this.scene.start('PrototypeScene');
          }
        );
      }
    });
  }

  // BOTÃO CRÉDITOS //
  showCreditsButton() {
    this.createMenuButton({
      texture: 'credits-button',
      hoverAnim: 'credits-button-hover',
      y: CREDITS_BUTTON_Y,
      scale: CREDITS_BUTTON_SCALE,
      glowWidth: CREDITS_GLOW_WIDTH,
      glowHeight: CREDITS_GLOW_HEIGHT,
      hitArea: new Phaser.Geom.Rectangle(8, 20, 184, 48),

      onClick: () => {
        this.openCredits();
      }
    });
  }

  // JANELA DE CRÉDITOS //
  openCredits() {
    // Evita que a janela seja aberta duas vezes
    if (this.creditsPanel) {
      return;
    }

    // Tudo está em um container, que começa com escala 0
    const panel = this.add.container(VIEW_WIDTH / 2, VIEW_HEIGHT / 2);
    panel.setDepth(100);
    panel.setScale(0);
    this.creditsPanel = panel;

    // Retângulo: fundo preto e borda branca
    // É interativo para que cliques e hover não "atravessem" para os botões atrás
    const box = this.add.rectangle(
      0, 0,
      CREDITS_PANEL_WIDTH,
      CREDITS_PANEL_HEIGHT,
      0x000000
    );
    box.setStrokeStyle(CREDITS_PANEL_BORDER, 0xffffff);
    box.setInteractive();
    panel.add(box);

    // Texto dos créditos (começa invisível)
    const content = this.add.container(0, 0);
    content.setAlpha(0);
    panel.add(content);

    const blockHeight = 72;
    const firstY = -((CREDITS_LIST.length - 1) * blockHeight) / 2;

    CREDITS_LIST.forEach((item, i) => {
      const y = firstY + i * blockHeight;

      const name = this.add.text(0, y - 14, item.name, {
        fontFamily: CREDITS_FONT,
        fontSize: '22px',
        color: '#ffffff'
      });
      name.setOrigin(0.5);

      const role = this.add.text(0, y + 14, item.role, {
        fontFamily: CREDITS_FONT,
        fontSize: '18px',
        color: '#ffffff'
      });
      role.setOrigin(0.5);

      content.add([name, role]);
    });

    // Fechamento ao clicar no retângulo ou ESC, assim que o texto aparecer
    const close = () => {
      if (this.creditsClosing) {
        return;
      }
      this.creditsClosing = true;
      this.input.keyboard.off('keydown-ESC', close);
      playSfx(this, 'sfx-credits-exit');

      // O texto some e, logo depois, o retângulo diminui a escala para 0
      this.tweens.add({
        targets: content,
        alpha: 0,
        duration: 150,
        ease: 'Linear',

        onComplete: () => {
          this.tweens.add({
            targets: panel,
            scale: 0,
            duration: 300,
            ease: 'Cubic.easeIn',

            onComplete: () => {
              panel.destroy();
              this.creditsPanel = null;
              this.creditsClosing = false;
            }
          });
        }
      });
    };

    // O retângulo cresce até a escala 1
    this.tweens.add({
      targets: panel,
      scale: 1,
      duration: CREDITS_OPEN_MS,
      ease: 'Cubic.easeOut',

      onComplete: () => {
        // Imediatamente depois, o texto aparece
        this.tweens.add({
          targets: content,
          alpha: 1,
          duration: CREDITS_TEXT_FADE_MS,
          ease: 'Linear',

          onComplete: () => {
            box.on('pointerdown', close);
            this.input.keyboard.on('keydown-ESC', close);
          }
        });
      }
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

    this.load.spritesheet('marie-idle', 'assets/idle_spritesheet.png', {
      frameWidth: 32,
      frameHeight: 32
    });

    this.load.spritesheet('marie-run', 'assets/run_spritesheet.png', {
      frameWidth: 32,
      frameHeight: 32
    });

    this.load.spritesheet('marie-jump', 'assets/jump_spritesheet.png', {
      frameWidth: 32,
      frameHeight: 32
    });

    this.load.spritesheet('landing-dust', 'assets/dust.png', {
      frameWidth: 663,
      frameHeight: 260
    });

    this.load.image('bg-sky', 'assets/bg.png');
    this.load.image('bg-far-buildings', 'assets/far-buildings.png');
    this.load.image('bg-buildings', 'assets/buildings.png');
    this.load.image('bg-foreground', 'assets/skill-foreground.png');

    this.load.image('ground-tile', 'assets/chao.png');
    this.load.image('platform-tile', 'assets/plataforma.png');

    this.load.image('research-fragment-1', 'assets/parte1.png');
    this.load.image('research-fragment-2', 'assets/parte2.png');
    this.load.image('research-fragment-3', 'assets/parte3.png');
    this.load.image('research-document-complete', 'assets/documento_completo.png');

    this.load.audio('machine-success', 'sfx/machine_success.wav');
    this.load.audio('machine-error', 'sfx/machine_error.wav');

    this.load.image('research-hud-divider', 'assets/barra_pesquisa.png');

    this.load.spritesheet('slime-run', 'assets/spritesheet_slime_run.png', {
      frameWidth: 64,
      frameHeight: 64
    });

    this.load.spritesheet('slime-death', 'assets/spritesheet_death_slime.png', {
      frameWidth: 64,
      frameHeight: 64
    });

    this.load.spritesheet('slime-projectile', 'assets/spritesheet_projetil_slime.png', {
      frameWidth: 32,
      frameHeight: 32
    });

    this.load.spritesheet('bottle', 'assets/spritesheet_frasco.png', {
      frameWidth: 423,
      frameHeight: 504
    });

    this.load.spritesheet('marie-parry', 'assets/Parry_Frames_3-4-6_96x32.png', {
      frameWidth: 32,
      frameHeight: 32
    });

    MachineSystem.preload(this);

    this.load.audio('sfx-run', 'sfx/corrida.mp3');
    this.load.audio('sfx-parry', 'sfx/parry_som2.mp3');
    this.load.audio('sfx-slime-shot', 'sfx/slime_atirando.wav');
    this.load.audio('sfx-bottle-shot', 'sfx/frasco_atirando.wav');
    this.load.audio('bgm-game', 'sfx/fundo3.ogg');
    this.load.audio('sfx-collect', 'sfx/coletavel_som.mp3');
    this.load.audio('sfx-collect-complete', 'sfx/coletavel_completo_som.mp3');

  }


  create() {
    window.installLBRestart(this);

    // PLANO DE FUNDO COM PARALAXE //
    this.createBackground();

    // ESTADO DE DERROTA
    this.isDefeated = false;

    // CONTADORES PARA A AVALIAÇÃO
    this.levelStartTime = this.time.now;
    this.slimesDefeated = 0;
    this.levelFinished = false;

    // PREPARAÇÃO DAS TEXTURAS //

    // Texturas temporárias feitas pelo próprio Phaser.
    createRectangleTexture(this, 'platform-placeholder', 180, 24, 0x438a5e);
    createRectangleTexture(this, 'ground-placeholder', 600, 40, 0x315c42);
    createSlimePuddleTexture(this);
    createBottleDropTexture(this);

    // CRIAÇÃO DO CHÃO E DAS PLATAFORMAS //
    this.platforms = this.physics.add.staticGroup();

    // CONFIGURAÇÕES DO CHÃO
    const GROUND_TOP_Y = 500;
    const GROUND_BODY_Y = 520;
    const GROUND_TILE_WIDTH = 32;
    const GROUND_BODY_HEIGHT = 40;

    // BASE VISUAL DO CHÃO
    // Preenche a parte abaixo da textura.
    this.groundBase = this.add.rectangle(
      WORLD_WIDTH / 2,
      GROUND_BODY_Y,
      WORLD_WIDTH,
      GROUND_BODY_HEIGHT,
      0x25262c
    );

    this.groundBase.setDepth(-2);

    // TEXTURA DO CHÃO
    // Repete a imagem original de 32x15 pixels.
    for (let x = 0; x < WORLD_WIDTH; x += GROUND_TILE_WIDTH) {
      const groundTile = this.add.image(
        x,
        GROUND_TOP_Y,
        'ground-tile'
      );

      // Alinha a base da imagem com a superfície física.
      groundTile.setOrigin(0, 0);

      // Mantém a textura atrás da personagem.
      groundTile.setDepth(-1);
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

    // CORPOS FÍSICOS DO CHÃO
    // Continuam responsáveis pelas colisões.
    for (let x = 300; x <= WORLD_WIDTH; x += 600) {
      const groundBody = this.platforms.create(
        x,
        GROUND_BODY_Y,
        'ground-placeholder'
      );

      // Oculta apenas a imagem provisória.
      // O corpo físico continua ativo.
      groundBody.setVisible(false);
    }

    // Posições das plataformas elevadas.
    const platformPositions = [
      [500, 425],
      [785, 350],
      [1350, 400],
      [1850, 425],
      [2130, 322],
      [2410, 425],
      [3460, 245],
      [3710, 330],
      [3960, 415],
      [4500, 415],
      [4750, 330],
      [5110, 330],
      [5485, 330]
    ];

    // CONFIGURAÇÃO VISUAL E FÍSICA DAS PLATAFORMAS
    const PLATFORM_TILE_WIDTH = 48;
    const PLATFORM_TILE_HEIGHT = 15;
    const PLATFORM_TILES_PER_ROW = 4;
    const PLATFORM_WIDTH =
      PLATFORM_TILE_WIDTH * PLATFORM_TILES_PER_ROW;

    // CRIAÇÃO DAS PLATAFORMAS
    for (const [x, y] of platformPositions) {
      const platformY = y - 4.5;
      // CRIAÇÃO DO CORPO FÍSICO
      const platformBody = this.platforms.create(
        x,
        platformY,
        'platform-placeholder'
      );
      // Esconde a imagem provisória.
      // O corpo físico continua funcionando.
      platformBody.setVisible(false);
      // Ajusta a colisão para acompanhar a nova imagem.
      platformBody.body.setSize(
        PLATFORM_WIDTH,
        PLATFORM_TILE_HEIGHT,
        true
      );
      // CRIAÇÃO DA APARÊNCIA DA PLATAFORMA
      for (let i = 0; i < PLATFORM_TILES_PER_ROW; i++) {
        const tileX =
          x -
          PLATFORM_WIDTH / 2 +
          PLATFORM_TILE_WIDTH / 2 +
          i * PLATFORM_TILE_WIDTH;
        const platformTile = this.add.image(
          tileX,
          platformY,
          'platform-tile'
        );
        platformTile.setOrigin(0.5, 0.5);
        platformTile.setDepth(-1);
      }
    }


    // CRIAÇÃO DA TEXTURA DA POÇA DE GOSMA
    // Recorta os pixels do último quadro (5) da animação de morte do slime
    function createSlimePuddleTexture(scene) {
      // A cena é reiniciada a cada tentativa, então só cria uma vez
      if (scene.textures.exists('slime-puddle')) {
        return;
      }

      const source = scene.textures.get('slime-death').getSourceImage();

      // 30 × 6 px: a gosma (30 × 3) fica na parte de baixo, e as 3 linhas
      // transparentes de cima mantêm a hitbox com 12 px de altura no mundo
      const texture = scene.textures.createCanvas('slime-puddle', 30, 6);
      const ctx = texture.getContext();

      // Pixels da gosma no quadro 5: x = 5 * 64 + 17, y = 45, 30 × 3 px
      ctx.drawImage(source, 5 * 64 + 17, 45, 30, 3, 0, 3, 30, 3);

      texture.refresh();
    }

    // CRIAÇÃO DA TEXTURA TEMPORÁRIA DO RESPINGO
    function createBottleDropTexture(scene) {
      const graphics = scene.make.graphics({
        x: 0,
        y: 0,
        add: false
      });
      // Corpo principal do respingo (roxo #AE7AF1).
      graphics.fillStyle(0xae7af1, 1);
      graphics.fillEllipse(6, 8, 10, 14);
      // Região mais clara (tom claro do mesmo roxo).
      graphics.fillStyle(0xddc8fb, 1);
      graphics.fillEllipse(5, 5, 5, 5);
      graphics.generateTexture('bottle-drop', 12, 16);
      graphics.destroy();
    }

    // CRIAÇÃO DA MARIE //
    this.player = this.physics.add.sprite(100, 450, 'marie-idle', 0);

    // Escala 2 (64x64)
    this.player.setScale(2);
    this.player.body.updateFromGameObject();

    // ANIMAÇÕES DA MARIE //
    // Run e idle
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
        end: 5
      }),
      frameRate: 12,
      repeat: -1
    });

    // Jump
    // Quadros da animação do jump: 0 = postura inicial, 1 = agachada, 2 = subindo,
    // 3 = caindo, 4 = impacto no chão
    this.anims.create({
      key: 'marie-jump-up',
      frames: this.anims.generateFrameNumbers('marie-jump', {
        frames: [1, 2]
      }),
      frameRate: 12,
      repeat: 0
    });

    this.anims.create({
      key: 'marie-jump-fall',
      frames: this.anims.generateFrameNumbers('marie-jump', {
        frames: [3]
      }),
      frameRate: 6,
      repeat: 0
    });

    this.anims.create({
      key: 'marie-jump-land',
      frames: this.anims.generateFrameNumbers('marie-jump', {
        frames: [4, 0]
      }),
      frameRate: 8,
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

    // Parry
    this.anims.create({
      key: 'marie-parry',
      frames: this.anims.generateFrameNumbers('marie-parry', {
        start: 0,
        end: 2
      }),
      frameRate: 15,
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
    this.player.body.setSize(12, 24);
    this.player.body.setOffset(10, 8);

    // Configura a movimentação horizontal.
    this.player.body.setMaxVelocityX(PLAYER_MAX_SPEED);
    this.player.body.setDragX(PLAYER_DRAG);

    // SISTEMA DE DOCUMENTOS COLETÁVEIS
    this.createResearchCollectibles();

    // ANIMAÇÕES DOS SLIMES E DO PROJÉTIL //
    if (!this.anims.exists('slime-run')) {
      // Corrida do slime
      this.anims.create({
        key: 'slime-run',
        frames: this.anims.generateFrameNumbers('slime-run', {
          start: 0,
          end: 3
        }),
        frameRate: 8,
        repeat: -1
      });

      // Morte do slime
      this.anims.create({
        key: 'slime-death',
        frames: this.anims.generateFrameNumbers('slime-death', {
          start: 0,
          end: 5
        }),
        frameRate: 10,
        repeat: 0
      });

      // Projétil em movimento (loop)
      this.anims.create({
        key: 'slime-projectile-fly',
        frames: this.anims.generateFrameNumbers('slime-projectile', {
          start: 0,
          end: 9
        }),
        frameRate: 14,
        repeat: -1
      });

      // Quebra do projétil
      this.anims.create({
        key: 'slime-projectile-break',
        frames: this.anims.generateFrameNumbers('slime-projectile', {
          start: 10,
          end: 14
        }),
        frameRate: 20,
        repeat: 0
      });
    }

    // INIMIGOS - SLIMES //
    // Cada slime possui patrulha, ataque e intervalo de poças independentes.
    this.slimes = SLIME_CONFIGURATIONS.map((config) => {

      const slime = this.physics.add.sprite(
        config.x,
        config.y - SLIME_SPAWN_Y_OFFSET,
        'slime-run',
        0
      );

      // Arte de 64 × 64 desenhada em escala 2
      slime.setScale(2);
      // Atualiza a escala conhecida pelo corpo físico antes de ajustar o tamanho
      slime.body.updateFromGameObject();

      // Área de colisão: 24x14px
      slime.body.setSize(24, 14);
      slime.body.setOffset(20, 34);

      slime.setCollideWorldBounds(true);
      slime.setBounce(0);

      // Controla se o slime está tocando a animação de morte
      slime.setData('isDying', false);

      // Animação de corrida
      slime.play('slime-run');

      // Colisão com o chão e as plataformas.
      this.physics.add.collider(slime, this.platforms);

      // Dano por contato com Marie.
      this.physics.add.overlap(
        this.player,
        slime,
        this.handleSlimeContact,
        null,
        this
      );

      // Configurações individuais deste slime.
      const slimeData = {
        sprite: slime,

        patrol: {
          minX: config.minX,
          maxX: config.maxX,
          speed: config.speed,
          direction: 1
        },

        attack: {
          range: 320,
          verticalRange: 80,
          windUp: 600,
          cooldown: 1800,
          isPreparing: false,
          nextAttackTime: 0
        },

        nextPuddleTime: this.time.now + 1500
      };

      // Começa andando para a direita.
      slime.setVelocityX(slimeData.patrol.speed);

      return slimeData;
    });

    // Mantém this.slime como referência ao primeiro slime
    // para preservar compatibilidade com eventuais referências existentes.
    this.slime = this.slimes[0]?.sprite ?? null;

    // INIMIGO 2 - FRASCO //
    // A arte encosta no fundo do quadro (504 px), então o centro do sprite
    // fica meia altura (252 px) acima dos pés
    this.bottle = this.physics.add.staticSprite(
      2900,
      BOTTLE_FEET_Y - 252 * BOTTLE_SCALE,
      'bottle',
      0
    );

    // Aplica a escala e atualiza o corpo estático
    this.bottle.setScale(BOTTLE_SCALE);
    this.bottle.refreshBody();

    // Animação do líquido em loop
    if (!this.anims.exists('bottle-idle')) {
      this.anims.create({
        key: 'bottle-idle',
        frames: this.anims.generateFrameNumbers('bottle', {
          start: 0,
          end: 5
        }),
        frameRate: 6,
        repeat: -1
      });
    }

    this.bottle.play('bottle-idle');

    // CONFIGURAÇÃO DO ATAQUE DO FRASCO
    this.bottleAttack = {
      range: 280,
      isDetecting: false,
      dropsPerSide: 3,
      initialVelocityY: -530,
      minDropDistance: 40,
      cooldown: 1650,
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


    // SISTEMA DE POÇAS DE GOSMA DO SLIME
    // Grupo que armazenará todas as poças criadas.
    this.slimePuddles = this.physics.add.staticGroup();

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

    // Detecta quando um projétil refletido atinge qualquer slime.
    for (const slimeData of this.slimes) {
      this.physics.add.overlap(
        slimeData.sprite,
        this.slimeProjectiles,
        this.handleReflectedProjectileHit,
        null,
        this
      );
    }

    // CONFIGURAÇÃO DOS CONTROLES DO TECLADO//

    this.keys = this.input.keyboard.addKeys({
      left: Phaser.Input.Keyboard.KeyCodes.A,
      right: Phaser.Input.Keyboard.KeyCodes.D,
      jump: Phaser.Input.Keyboard.KeyCodes.SPACE,
      parry: Phaser.Input.Keyboard.KeyCodes.K
    });

    // SISTEMA DE CONTROLE GAMEPAD
    // Referência ao primeiro controle conectado.
    this.gamepad = this.input.gamepad.pad1 ?? null;

    // Estado de conexão.
    this.gamepadWasConnected = !!this.gamepad;

    // Estados dos botões.
    // Servem para detectar somente o momento em que são pressionados.
    this.gamepadAWasDown = !!this.gamepad?.A;
    this.gamepadXWasDown = !!this.gamepad?.X;
    this.gamepadYWasDown = !!this.gamepad?.Y;

    // Estados compartilhados com o sistema da máquina.
    this.gamepadAJustPressed = false;
    this.gamepadYJustPressed = false;

    // Diagnóstico inicial.
    console.log(
      'Gamepad Plugin habilitado:',
      !!this.input.gamepad
    );

    console.log(
      'Controles reconhecidos pelo Phaser:',
      this.input.gamepad.total
    );

    if (this.gamepad) {
      console.log('Controle reconhecido:', this.gamepad.id);
    }

    // CONTROLES AO SAIR DA TELA CHEIA //

    const onLeaveFullscreen = () => {

      // Reseta o estado das teclas
      this.keys.left.reset();
      this.keys.right.reset();
      this.keys.jump.reset();
      this.keys.parry.reset();

      // Interrompe a movimentação horizontal
      this.player.body.setAccelerationX(0);
      this.player.setVelocityX(0);

    };

    this.scale.on('leavefullscreen', onLeaveFullscreen);

    // Remove o listener quando a fase é encerrada, para não acumular a cada reinício
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off('leavefullscreen', onLeaveFullscreen);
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

    // VIDA //
    this.lives = 3;
    this.isInvulnerable = false;

    // Exibe os corações do jogador.
    this.lifeHud = this.add.sprite(20, 100, 'life-hearts', 0);

    this.lifeHud.setOrigin(0, 0);
    this.lifeHud.setScale(3);
    this.lifeHud.setScrollFactor(0);

    this.updateLifeHud();

    this.runSound = this.cache.audio.exists('sfx-run')
      ? this.sound.add('sfx-run', { loop: true, volume: SFX_VOLUMES['sfx-run'] })
      : null;

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      if (this.runSound) {
        this.runSound.stop();
        this.runSound.destroy();
        this.runSound = null;
      }

      if (this.bgMusic) {
        this.bgMusic.stop();
        this.bgMusic.destroy();
        this.bgMusic = null;
      }
    });

    // Música de fundo: criada e tocada uma vez, quando a partida começa
    this.bgMusic = this.cache.audio.exists('bgm-game')
      ? this.sound.add('bgm-game', { loop: true, volume: SFX_VOLUMES['bgm-game'] })
      : null;

    if (this.bgMusic) {
      this.bgMusic.play();
    }

    // SISTEMA DE PARRY
    this.isParrying = false;
    this.nextParryTime = 0;

    // SISTEMA DA MÁQUINA FINAL
    this.machineSystem = new window.MachineSystem(this, {
      x: WORLD_WIDTH - 250,
      y: 444,
      interactionRange: 110,
      interactionVerticalRange: 95
    });

  }

  // ATUALIZAÇÃO DA CENA //
  update(time, delta) {

    //Fase congelada durante a derrota
    if (this.isDefeated) {
      return;
    }

    // Atualiza o paralaxe do plano de fundo.
    this.updateParallax();

    // LEITURA DO CONTROLE GAMEPAD
    // Consulta o primeiro controle disponível.
    const pad = this.input.gamepad?.pad1 ?? null;

    // Detecta conexão e desconexão mesmo sem depender do evento.
    if (pad && !this.gamepadWasConnected) {
      console.log('Controle reconhecido pelo Phaser:', pad.id);
    } else if (!pad && this.gamepadWasConnected) {
      console.log('Controle desconectado.');
    }
    this.gamepadWasConnected = !!pad;
    this.gamepad = pad;

    // BOTÕES DE AÇÃO
    const gamepadAIsDown = !!pad?.A;
    const gamepadXIsDown = !!pad?.X;
    const gamepadYIsDown = !!pad?.Y;
    

    // Detecta somente o primeiro frame do pressionamento.
    const gamepadJumpJustPressed =
      gamepadAIsDown && !this.gamepadAWasDown;
    const gamepadParryJustPressed =
      gamepadXIsDown && !this.gamepadXWasDown;
    const gamepadInteractJustPressed =
      gamepadYIsDown && !this.gamepadYWasDown;

    // Guarda o estado atual para a próxima atualização.
    this.gamepadAWasDown = gamepadAIsDown;
    this.gamepadXWasDown = gamepadXIsDown;
    this.gamepadYWasDown = gamepadYIsDown;

    // Disponibiliza os pressionamentos para a máquina.
    this.gamepadAJustPressed = gamepadJumpJustPressed;
    this.gamepadYJustPressed = gamepadInteractJustPressed;

    // MOVIMENTAÇÃO
    // Analógico esquerdo.
    const stickX = pad?.leftStick?.x ?? 0;
    // Direcional digital.
    const gamepadLeft = !!pad?.left || stickX < -0.2;
    const gamepadRight = !!pad?.right || stickX > 0.2;

    // ATUALIZAÇÃO DA MÁQUINA FINAL
    this.machineSystem.update(delta);
    // Impede a movimentação durante o puzzle.
    // Também pausa a física para congelar os inimigos.
    if (this.machineSystem.blocksPlayerControls) {

      if (!this.physics.world.isPaused) {
        this.physics.world.pause();
      }

      return;
    }

    // MOVIMENTAÇÃO HORIZONTAL - TECLADO E GAMEPAD //
    // Combina os controles do teclado com os do Xbox.
    const moveLeft =
      this.keys.left.isDown || gamepadLeft;
    const moveRight =
      this.keys.right.isDown || gamepadRight;

    // Movimenta somente quando existe uma direção definida.
    if (moveLeft && !moveRight) {
      this.player.body.setAccelerationX(-PLAYER_ACCELERATION);
      this.player.setFlipX(true);
    } else if (moveRight && !moveLeft) {
      this.player.body.setAccelerationX(PLAYER_ACCELERATION);
      this.player.setFlipX(false);
    } else {
      this.player.body.setAccelerationX(0);
    }

    // VERIFICAÇÃO DO CHÃO //
    const isOnGround =
      this.player.body.blocked.down ||
      this.player.body.touching.down;

    // PULO DO JOGADOR - TECLADO E GAMEPAD //
    const jumpJustPressed =
      Phaser.Input.Keyboard.JustDown(this.keys.jump) ||
      gamepadJumpJustPressed;

    if (jumpJustPressed && isOnGround) {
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
    this.updateRunSound(isMoving && !isAirborne && !this.isLanding);

    // O parry só "está ativo" enquanto a animação dele estiver tocando
    const isParryAnimating =
      this.player.anims.isPlaying &&
      this.player.anims.currentAnim?.key === 'marie-parry';

    if (!this.isLanding && !isParryAnimating) {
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

    // MOVIMENTAÇÃO E COMPORTAMENTO DOS SLIMES
    for (const slimeData of this.slimes) {

      const slime = slimeData.sprite;
      const patrol = slimeData.patrol;
      const attack = slimeData.attack;

      // Slimes derrotados ou morrendo não recebem novas atualizações.
      if (!this.isSlimeAlive(slime)) {
        continue;
      }

      // Verifica se atingiu os limites da patrulha.
      if (slime.x >= patrol.maxX) {
        patrol.direction = -1;
      } else if (slime.x <= patrol.minX) {
        patrol.direction = 1;
      }

      // Aplica a velocidade conforme a direção.
      slime.setVelocityX(
        patrol.speed * patrol.direction
      );

      // Vira o slime conforme a direção.
      slime.setFlipX(patrol.direction < 0);

      // CRIAÇÃO PERIÓDICA DE POÇAS
      if (
        this.time.now >= slimeData.nextPuddleTime &&
        slime.body.blocked.down
      ) {
        this.createSlimePuddle(slime);

        // Define quando este slime poderá criar outra poça.
        slimeData.nextPuddleTime = this.time.now + 500;
      }

      // DETECÇÃO DA MARIE PARA INICIAR O ATAQUE
      const distanceX = Math.abs(this.player.x - slime.x);
      const distanceY = Math.abs(this.player.y - slime.y);

      if (
        distanceX <= attack.range &&
        distanceY <= attack.verticalRange &&
        !attack.isPreparing &&
        this.time.now >= attack.nextAttackTime
      ) {
        this.prepareSlimeAttack(slimeData);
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

    // ATIVAÇÃO DO PARRY - TECLADO E GAMEPAD //
    if (Phaser.Input.Keyboard.JustDown(this.keys.parry) || gamepadParryJustPressed) {
      this.activateParry();
    }

  }

  // PLANO DE FUNDO: CRIAÇÃO //
  createBackground() {
    // Fundo de céu parado
    const skyWidth = 272 * BG_SCALE;
    const skyHeight = 160 * BG_SCALE;
    const skyTop = BG_GROUND_Y - skyHeight;

    // Faixa acima do céu, na cor da primeira linha do degradê
    const topColor = this.textures.getPixel(0, 0, 'bg-sky').color;
    this.add
      .rectangle(0, 0, VIEW_WIDTH, skyTop, topColor)
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(-20);

    for (let x = 0; x < VIEW_WIDTH; x += skyWidth) {
      this.add
        .image(x, skyTop, 'bg-sky')
        .setOrigin(0, 0)
        .setScale(BG_SCALE)
        .setScrollFactor(0)
        .setDepth(-20);
    }

    // CAMADAS DE PRÉDIOS: cada uma é repetida o bastante para cobrir a tela
    this.parallaxLayers = [];

    PARALLAX_LAYERS.forEach(({ key, factor }, index) => {
      const images = [];

      const first = this.add
        .image(0, BG_GROUND_Y, key)
        .setOrigin(0, 1)
        .setScale(BG_SCALE)
        .setScrollFactor(0)
        .setDepth(-10 + index);
      images.push(first);

      const tileWidth = first.width * BG_SCALE;
      const copies = Math.ceil(VIEW_WIDTH / tileWidth) + 1;

      for (let i = 1; i < copies; i++) {
        images.push(
          this.add
            .image(i * tileWidth, BG_GROUND_Y, key)
            .setOrigin(0, 1)
            .setScale(BG_SCALE)
            .setScrollFactor(0)
            .setDepth(-10 + index)
        );
      }

      this.parallaxLayers.push({ factor, tileWidth, images });
    });

    this.updateParallax();
  }

  // PLANO DE FUNDO: MOVIMENTO //
  updateParallax() {
    const scrollX = this.cameras.main.scrollX;

    for (const layer of this.parallaxLayers) {
      // Quanto a camada deslocou, voltando ao início a cada repetição
      const offset = -Math.floor((scrollX * layer.factor) % layer.tileWidth);

      layer.images.forEach((image, i) => {
        image.x = offset + i * layer.tileWidth;
      });
    }
  }

  // SISTEMA DE DOCUMENTOS COLETÁVEIS
  createResearchCollectibles() {
    this.researchFragmentsCollected = 0;
    this.researchComplete = false;
    // Grupo que armazenará os documentos.
    this.researchFragments = this.physics.add.staticGroup();
    // Criação dos três fragmentos.
    for (const fragmentConfig of RESEARCH_FRAGMENT_POSITIONS) {
      const fragment = this.researchFragments.create(
        fragmentConfig.x,
        fragmentConfig.y,
        fragmentConfig.key
      );

      // Define o tamanho visual.
      fragment.setDisplaySize(
        RESEARCH_FRAGMENT_DISPLAY_SIZE,
        RESEARCH_FRAGMENT_DISPLAY_SIZE
      );
      fragment.setDepth(3);

      // CONTORNO BRANCO DO DOCUMENTO
      const glow = this.add.image(
        fragment.x,
        fragment.y,
        fragmentConfig.key
      );
      // Apenas 2 pixels maiores que o documento.
      // Isso cria uma borda fina.
      glow.setDisplaySize(
        RESEARCH_FRAGMENT_DISPLAY_SIZE + 3.5,
        RESEARCH_FRAGMENT_DISPLAY_SIZE + 3.5
      );

      // Silhueta branca.
      glow.setTintFill(0xffffff);
      // Branco intenso.
      glow.setAlpha(0.85);
      // Mantém o contorno atrás do documento.
      glow.setDepth(2);
      // Guarda a referência para remover na coleta.
      fragment.setData('glow', glow);
      // Guarda a identificação do fragmento.
      fragment.setData('fragmentIndex', fragmentConfig.index);
      // Atualiza a área de colisão depois de redimensionar a imagem.
      fragment.refreshBody();


      // ROTAÇÃO HORIZONTAL DO DOCUMENTO
      // Guarda a escala original.
      const fragmentScaleX = fragment.scaleX;
      const glowScaleX = glow.scaleX;
      // Faz o documento virar de lado.
      this.tweens.add({
        targets: fragment,
        scaleX: -fragmentScaleX,
        duration: 1000,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });
      // O contorno acompanha o movimento.
      this.tweens.add({
        targets: glow,
        scaleX: -glowScaleX,
        duration: 1000,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });

      // PULSAÇÃO DISCRETA DO CONTORNO
      this.tweens.add({
        targets: glow,
        alpha: 1,
        duration: 1200,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });
    }

    // Detecta quando Marie coleta um documento.
    this.physics.add.overlap(
      this.player,
      this.researchFragments,
      this.collectResearchFragment,
      null,
      this
    );

    // CONTADOR FIXO NA TELA
    this.researchTitleHud = this.add.text(
      43,
      35,
      'PESQUISA',
      {
        fontFamily: RESEARCH_HUD_FONT,
        fontSize: '16px',
        color: '#f6edda',
        fontStyle: 'bold'
      }
    );

    this.researchTitleHud
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(300)
      .setResolution(2);

    // O contador fica imediatamente à direita da palavra PESQUISA.
    // A posição usa a largura real do texto para evitar sobreposição.
    this.researchCountHud = this.add.text(
      this.researchTitleHud.x + this.researchTitleHud.width + 12,
      35,
      '0/3',
      {
        fontFamily: RESEARCH_HUD_FONT,
        fontSize: '16px',
        color: '#f6edda'
      }
    );

    this.researchCountHud
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(300)
      .setResolution(2);

    // Ornamento horizontal abaixo do título e do contador.
    this.researchHudDivider = this.add.image(
      15,
      55,
      'research-hud-divider'
    );

    this.researchHudDivider
      .setOrigin(0, 0)
      .setDisplaySize(210, 48)
      .setScrollFactor(0)
      .setDepth(300);


    // DOCUMENTO COMPLETO
    // Permanece oculto até a coleta dos três fragmentos.
    this.researchCompleteIcon = this.add.image(
      VIEW_WIDTH - 25,
      72,
      'research-document-complete'
    );

    this.researchCompleteIcon
      .setOrigin(1, 0)
      .setDisplaySize(34, 44)
      .setScrollFactor(0)
      .setDepth(300)
      .setAlpha(0)
      .setVisible(false);
  }

  // COLETA DE UM FRAGMENTO
  collectResearchFragment(player, fragment) {
    if (!fragment.active) {
      return;
    }
    const fragmentIndex = fragment.getData('fragmentIndex');

    // Interrompe as animações do documento.
    this.tweens.killTweensOf(fragment);
    // Recupera o brilho associado ao documento.
    const glow = fragment.getData('glow');

    // Interrompe e remove o brilho.
    if (glow) {
      this.tweens.killTweensOf(glow);
      glow.destroy();
    }

    // Desativa o documento e sua área de contato.
    fragment.disableBody(true, true);

    this.researchFragmentsCollected++;
    // Atualiza o contador.
    this.researchCountHud.setText(
      `${this.researchFragmentsCollected}/3`
    );
    console.log(
      `Fragmento ${fragmentIndex} coletado: ${this.researchFragmentsCollected}/3`
    );
    // Verifica se os três documentos foram encontrados.
    if (
      !this.researchComplete &&
      this.researchFragmentsCollected === RESEARCH_FRAGMENT_POSITIONS.length
    ) {
      this.researchComplete = true;
      this.researchTitleHud.setColor('#e2b95b');
      this.researchCountHud
        .setText('3/3')
        .setColor('#e2b95b');
      // Exibe o documento reconstruído.
      this.researchCompleteIcon.setVisible(true);
      this.tweens.add({
        targets: this.researchCompleteIcon,
        alpha: 1,
        duration: 350,
        ease: 'Linear'
      });

      playSfx(this, 'sfx-collect-complete');
      console.log('Todos os fragmentos da pesquisa foram recuperados!');
    } else {
      // Coleta comum
      playSfx(this, 'sfx-collect');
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

    // VERIFICAÇÃO DE DERROTA //
    if (this.lives === 0) {
      this.registry.set('tentativas', (this.registry.get('tentativas') ?? 0) + 1);
      this.startDefeat();
    }
  }

  // FIM DA FASE: calcula a nota e abre a tela de resultado //
  finishLevel() {
    // Evita chamar duas vezes
    if (this.levelFinished) {
      return;
    }
    this.levelFinished = true;

    const tempoSegundos = (this.time.now - this.levelStartTime) / 1000;

    const resultado = Avaliacao.calcularAvaliacao({
      fragmentos: this.researchFragmentsCollected,
      vidas: this.lives,
      slimes: this.slimesDefeated,
      tempoSegundos: tempoSegundos
    });

    // Guarda o tempo junto do resultado para o ranking usar
    resultado.tempoSegundos = tempoSegundos;

    console.log('RESULTADO DA FASE:', resultado);

    this.cameras.main.fadeOut(600, 0, 0, 0);

    this.cameras.main.once(
      Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE,
      () => {
        this.scene.start('ResultScene', { resultado });
      }
    );
  }

  // DERROTA: CONGELA A FASE E ESCURECE A TELA //
  updateRunSound(shouldPlay) {
    if (!this.runSound) {
      return;
    }
    if (shouldPlay && !this.runSound.isPlaying) {
      this.runSound.play();
    } else if (!shouldPlay && this.runSound.isPlaying) {
      this.runSound.stop();
    }
  }

  startDefeat() {
    if (this.isDefeated) {
      return;
    }
    this.isDefeated = true;
    this.updateRunSound(false);
    if (this.bgMusic) {
      this.bgMusic.stop();
    }

    // Para a física (personagem, inimigos, projéteis e respingos)
    this.physics.pause();

    // Aguarda a animação do último coração e escurece a tela
    this.time.delayedCall(DEFEAT_FADE_DELAY_MS, () => {
      this.cameras.main.fadeOut(DEFEAT_FADE_MS, 0, 0, 0);

      this.cameras.main.once(
        Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE,
        () => {
          this.scene.start('GameOverScene');
        }
      );
    });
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
  createSlimePuddle(slime) {
    // Cria a poça com a base na altura dos pés do slime que a produziu.
    const puddle = this.slimePuddles.create(
      slime.x,
      slime.body.bottom,
      'slime-puddle'
    );

    // Escala 2, como o slime, com a origem na base da gosma
    puddle.setOrigin(0.5, 1);
    puddle.setScale(2);
    // Atualiza o corpo estático para o novo tamanho e posição
    puddle.refreshBody();

    // Remove a poça depois de 1,5 segundos.
    this.time.delayedCall(1500, () => {
      if (puddle.active) {
        puddle.destroy();
      }
    });
  }

  shootSlimeProjectile(slime) {
    // Verifica se o slime responsável pelo disparo está vivo.
    if (!this.isSlimeAlive(slime)) {
      return;
    }
    playSfx(this, 'sfx-slime-shot');

    // Descobre em qual direção Marie está.
    const direction = this.player.x < slime.x ? -1 : 1;

    // Cria o projétil no grupo compartilhado.
    const projectile = this.slimeProjectiles.create(
      slime.x + direction * 30,
      slime.body.center.y - 3,
      'slime-projectile',
      0
    );

    // Arte de 32 × 32 desenhada em escala 2
    projectile.setScale(2);
    projectile.body.updateFromGameObject();

    // Área de colisão: 12 × 12 px de pixel art e 24x24 no game
    projectile.body.setSize(12, 12);
    projectile.body.setOffset(10, 10);

    // Desativa a gravidade do projétil
    projectile.body.setAllowGravity(false);

    // Define sua velocidade e direção.
    projectile.setVelocity(direction * 350, 0);
    projectile.setFlipX(direction < 0);
    projectile.setDepth(slime.depth + 1);

    // Animação de movimento em loop
    projectile.play('slime-projectile-fly');

    // Remove o projétil após 2 segundos, se ele não atingir nada.
    this.time.delayedCall(2000, () => {
      if (projectile.active && !projectile.getData('isBreaking')) {
        projectile.destroy();
      }
    });
  }

  // PREPARAÇÃO DO ATAQUE DE UM SLIME ESPECÍFICO
  prepareSlimeAttack(slimeData) {
    const slime = slimeData.sprite;
    const attack = slimeData.attack;

    // Impede preparações duplicadas para este slime.
    if (!this.isSlimeAlive(slime) || attack.isPreparing) {
      return;
    }

    // Ativa o estado de preparação individual.
    attack.isPreparing = true;

    // Clareia o slime para avisar sobre o ataque.
    slime.setTint(0xb7ff77);

    // Aguarda o tempo de preparação.
    this.time.delayedCall(attack.windUp, () => {

      // Verifica se este slime ainda existe e não está morrendo.
      if (!this.isSlimeAlive(slime)) {
        attack.isPreparing = false;
        return;
      }

      // Retira o efeito visual.
      slime.clearTint();

      // Finaliza a preparação.
      attack.isPreparing = false;

      // Define o tempo para o próximo ataque deste slime.
      attack.nextAttackTime =
        this.time.now + attack.cooldown;

      // Dispara o projétil deste slime.
      this.shootSlimeProjectile(slime);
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
    // Ignora projéteis que já estão quebrando.
    if (projectile.getData('isBreaking')) {
      return;
    }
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
      projectile.setFlipX(projectile.body.velocity.x < 0);
      playSfx(this, 'sfx-parry');
      console.log('Projétil refletido!');
      return;
    }
    // Se não houve parry, o projétil quebra.
    this.breakSlimeProjectile(projectile);
    // Marie recebe dano.
    this.takeDamage();
  }

  destroySlimeProjectile(projectile) {
    projectile.destroy();
  }

  // O slime existe e não está tocando a animação de morte?
  isSlimeAlive(slime) {
    return !!slime && slime.active && !slime.getData('isDying');
  }

  // QUEBRA DO PROJÉTIL //
  breakSlimeProjectile(projectile) {
    // Impede executar a quebra mais de uma vez.
    if (!projectile.active || projectile.getData('isBreaking')) {

      return;
    }
    projectile.setData('isBreaking', true);

    // Para o projétil e desliga sua colisão.
    projectile.setVelocity(0, 0);
    projectile.body.enable = false;

    // Interrompe o loop de movimento e toca a quebra uma única vez.
    projectile.play('slime-projectile-break');

    // Remove o projétil do jogo quando a animação termina.
    projectile.once(Phaser.Animations.Events.ANIMATION_COMPLETE, () => {
      projectile.destroy();
    });
  }

  // MORTE DO SLIME //
  // MORTE DO SLIME //
  killSlime(slime) {
    // Impede executar a morte mais de uma vez.
    if (!this.isSlimeAlive(slime)) {
      return;
    }
    slime.setData('isDying', true);

    // Conta para a avaliação (só chega aqui uma vez por slime)
    this.slimesDefeated++;

    // Cancela o aviso de ataque, para o slime e desliga sua colisão.
    slime.clearTint();
    slime.setVelocity(0, 0);
    slime.body.enable = false;

    // Toca a morte uma única vez.
    slime.play('slime-death');

    // Remove o slime quando a animação termina.
    slime.once(Phaser.Animations.Events.ANIMATION_COMPLETE, () => {
      slime.destroy();
      console.log('Slime derrotado!');
    });
  }

  // SISTEMA DE PARRY - PT2 //
  activateParry() {
    // Impede reativar o parry enquanto ele estiver ativo ou em Cooldown.
    if (this.isParrying || this.time.now < this.nextParryTime) {
      return;
    }
    // Define quando o próximo parry poderá ser ativado.
    this.nextParryTime = this.time.now + PARRY_COOLDOWN_MS;

    // Ativa a janela de defesa.
    this.isParrying = true;
    console.log('Parry ativado!');

    // Toca a animação de parry.
    // Cancela uma aterrissagem em andamento: se o parry interrompesse essa animação,
    // o evento de fim do pouso nunca dispararia e isLanding ficaria preso em true.
    this.isLanding = false;
    this.player.play('marie-parry');
    playSfx(this, 'sfx-parry');

    // Desativa a defesa depois de 100 milissegundos.
    this.time.delayedCall(230, () => {
      this.isParrying = false;
    });
  }

  // DANO CAUSADO PELO PROJÉTIL REFLETIDO
  handleReflectedProjectileHit(slime, projectile) {

    // Impede processar um projétil ou slime que já foi removido,
    // além de projéteis que já estão quebrando e slimes que estão morrendo.
    if (
      !this.isSlimeAlive(slime) ||
      !projectile.active ||
      projectile.getData('isBreaking')
    ) {
      return;
    }

    // Só permite derrotar slimes com projéteis refletidos.
    if (!projectile.getData('isReflected')) {
      return;
    }

    // O projétil quebra no impacto.
    this.breakSlimeProjectile(projectile);

    // O slime atingido morre.
    this.killSlime(slime);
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
    playSfx(this, 'sfx-bottle-shot');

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


// CENA DE DERROTA //

class GameOverScene extends Phaser.Scene {

  constructor() {
    super('GameOverScene');
  }

  preload() {
    this.load.spritesheet('go-cauldron', 'assets/cauldron-green_48px_scroller_outline_lit.png', {
      frameWidth: 48,
      frameHeight: 48
    });

    this.load.spritesheet('go-cauldron-shadow', 'assets/cauldron-green_48px_scroller_shadow.png', {
      frameWidth: 48,
      frameHeight: 48
    });

    this.load.spritesheet('go-marie', 'assets/character_cauldron_spritesheet.png', {
      frameWidth: 32,
      frameHeight: 32
    });

    this.load.image('go-death-text', 'assets/tela-de-morte_definitiva.png');

    this.load.spritesheet('go-retry-button', 'assets/tentar-novamente_spritesheet-02.png', {
      frameWidth: 463,
      frameHeight: 100
    });

    this.load.spritesheet('go-menu-button', 'assets/menu-principal_spritesheet.png', {
      frameWidth: 401,
      frameHeight: 100
    });

    this.load.audio('sfx-ui-click', 'sfx/click_botao.wav');
    this.load.audio('sfx-game-over', 'sfx/game_over.wav');

  }

  create() {
    window.installLBRestart(this);

    // Tela completamente escura
    this.cameras.main.setBackgroundColor('#000000');
    // A cena é reaproveitada a cada derrota, então o estado precisa ser zerado
    this.isLeaving = false;

    // ANIMAÇÕES
    if (!this.anims.exists('go-cauldron-bubble')) {
      // Gosma borbulhando: 6 frames a 12fps
      this.anims.create({
        key: 'go-cauldron-bubble',
        frames: this.anims.generateFrameNumbers('go-cauldron', {
          start: 0,
          end: 5
        }),
        frameRate: 12,
        repeat: -1
      });

      // Personagem afundando
      this.anims.create({
        key: 'go-marie-sink',
        frames: this.anims.generateFrameNumbers('go-marie', {
          start: 0,
          end: 5
        }),
        frameRate: 10,
        repeat: 0
      });

      // Alternância da cabeça da personagem (head)
      this.anims.create({
        key: 'go-marie-bob',
        frames: this.anims.generateFrameNumbers('go-marie', {
          frames: [6, 7, 8, 7]
        }),
        frameRate: 4,
        repeat: -1
      });

      // Hover dos botões
      this.anims.create({
        key: 'go-retry-hover',
        frames: this.anims.generateFrameNumbers('go-retry-button', { start: 0, end: 5 }),
        frameRate: 18,
        repeat: 0
      });

      this.anims.create({
        key: 'go-menu-hover',
        frames: this.anims.generateFrameNumbers('go-menu-button', { start: 0, end: 5 }),
        frameRate: 18,
        repeat: 0
      });
    }

    // CALDEIRÃO: aparece com transição de opacidade
    // O ponto de apoio da pixel art é o pixel (24, 42): a base do caldeirão
    const originX = 24 / 48;
    const originY = CAULDRON_BASE_ROW / 48;

    const shadow = this.add
      .image(GAMEOVER_CAULDRON_X, GAMEOVER_CAULDRON_Y, 'go-cauldron-shadow', 0)
      .setOrigin(originX, originY)
      .setScale(GAMEOVER_SCALE)
      .setAlpha(0)
      .setDepth(0);

    const cauldron = this.add
      .sprite(GAMEOVER_CAULDRON_X, GAMEOVER_CAULDRON_Y, 'go-cauldron', 0)
      .setOrigin(originX, originY)
      .setScale(GAMEOVER_SCALE)
      .setAlpha(0)
      .setDepth(1);

    cauldron.play('go-cauldron-bubble');

    this.tweens.add({
      targets: [shadow, cauldron],
      alpha: 1,
      delay: GAMEOVER_CAULDRON_DELAY_MS,
      duration: GAMEOVER_CAULDRON_FADE_MS,
      ease: 'Linear',

      onComplete: () => {
        // Pequena pausa e a personagem entra por cima
        this.time.delayedCall(300, () => {
          this.dropMarie();
        });
      }
    });
  }

  // MARIE ENTRA POR CIMA, CAI, AFUNDA E ALTERNA A CABEÇA //
  dropMarie() {
    // Altura da superfície do líquido
    const surfaceY =
      GAMEOVER_CAULDRON_Y -
      (CAULDRON_BASE_ROW - CAULDRON_SURFACE_ROW) * GAMEOVER_SCALE;

    // Começa acima da tela, de corpo inteiro (frame 0)
    const marie = this.add.sprite(GAMEOVER_CAULDRON_X, -10, 'go-marie', 0);
    marie.setScale(GAMEOVER_SCALE);
    marie.setDepth(2);
    this.setFrameOrigin(marie, 0);

    // A cada frame, a base do desenho fica ancorada na superfície
    const onFrame = (animation, frame) => {
      this.setFrameOrigin(marie, Number(frame.textureFrame));
    };
    marie.on(Phaser.Animations.Events.ANIMATION_START, onFrame);
    marie.on(Phaser.Animations.Events.ANIMATION_UPDATE, onFrame);

    // Personagem cai até a superfície do líquido
    this.tweens.add({
      targets: marie,
      y: surfaceY,
      duration: GAMEOVER_FALL_MS,
      ease: 'Quad.easeIn',

      onComplete: () => {
        // Afunda e depois somente a cabeça alterna
        marie.play('go-marie-sink');

        marie.once(Phaser.Animations.Events.ANIMATION_COMPLETE, () => {
          marie.play('go-marie-bob');

          this.time.delayedCall(GAMEOVER_IMAGE_DELAY_MS, () => {
            this.showDeathImage();
          });
        });
      }
    });
  }

  // TEXTO "VOCÊ PERDEU" COM TRANSIÇÃO DE OPACIDADE //
  showDeathImage() {
    playSfx(this, 'sfx-game-over');
    const image = this.add
      .image(VIEW_WIDTH / 2, GAMEOVER_IMAGE_Y, 'go-death-text')
      .setOrigin(481 / 959, 280 / 540)
      .setDepth(5)
      .setAlpha(0);

    // Transição de opacidade
    this.tweens.add({
      targets: image,
      alpha: 1,
      duration: GAMEOVER_IMAGE_FADE_MS,
      ease: 'Linear',

      onComplete: () => {
        // Pausa, o texto diminui e sobe, e então surgem os botões
        this.time.delayedCall(GAMEOVER_IMAGE_SHRINK_DELAY_MS, () => {
          this.tweens.add({
            targets: image,
            scale: GAMEOVER_IMAGE_FINAL_SCALE,
            y: GAMEOVER_IMAGE_FINAL_Y,
            duration: GAMEOVER_IMAGE_SHRINK_MS,
            ease: 'Cubic.easeInOut',

            onComplete: () => {
              this.showButtons();
            }
          });
        });
      }
    });
  }

  // BOTÕES "TENTAR NOVAMENTE" E "MENU PRINCIPAL" //
  showButtons() {
    // Texto de "Tentar novamente": x 41–420, y 30–60 dentro do frame de 463 × 100
    this.createMenuButton({
      texture: 'go-retry-button',
      hoverAnim: 'go-retry-hover',
      y: GAMEOVER_RETRY_Y,
      glowWidth: GAMEOVER_RETRY_GLOW_WIDTH,
      glowHeight: GAMEOVER_BUTTON_GLOW_HEIGHT,
      hitArea: new Phaser.Geom.Rectangle(31, 20, 399, 50),
      onClick: () => this.leaveTo('PrototypeScene')
    });

    // Texto de "Menu principal": x 41–359, y 28–69 dentro do frame de 401 × 100
    this.createMenuButton({
      texture: 'go-menu-button',
      hoverAnim: 'go-menu-hover',
      y: GAMEOVER_MENU_Y,
      glowWidth: GAMEOVER_MENU_GLOW_WIDTH,
      glowHeight: GAMEOVER_BUTTON_GLOW_HEIGHT,
      hitArea: new Phaser.Geom.Rectangle(31, 18, 339, 61),
      onClick: () => this.leaveTo('IntroScene', { skipToMenu: true })
    });
  }

  // SAÍDA DA TELA DE DERROTA //
  leaveTo(sceneKey, data) {
    if (this.isLeaving) {
      return;
    }
    this.isLeaving = true;

    this.cameras.main.fadeOut(GAMEOVER_LEAVE_FADE_MS, 0, 0, 0);

    this.cameras.main.once(
      Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE,
      () => {
        this.scene.start(sceneKey, data);
      }
    );
  }

  // TEXTURA DO BRILHO (mesma da introdução) //
  createGlowTexture() {
    if (this.textures.exists('play-glow')) {
      return;
    }

    const size = 256;
    const texture = this.textures.createCanvas('play-glow', size, size);
    const ctx = texture.getContext();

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

    texture.setFilter(Phaser.Textures.FilterMode.LINEAR);
  }

  // BOTÃO DE MENU (mesmo comportamento da introdução) //
  createMenuButton({ texture, hoverAnim, y, glowWidth, glowHeight, hitArea, onClick }) {
    this.createGlowTexture();

    const glow = this.add.image(VIEW_WIDTH / 2, y, 'play-glow');
    glow.setDisplaySize(glowWidth, glowHeight);
    glow.setAlpha(0);
    glow.setDepth(6);

    const button = this.add.sprite(VIEW_WIDTH / 2, y, texture, 0);
    button.setScale(GAMEOVER_BUTTON_SCALE);
    button.setAlpha(0);
    button.setDepth(7);

    // Transição de opacidade
    this.tweens.add({
      targets: button,
      alpha: 1,
      duration: GAMEOVER_BUTTONS_FADE_MS,
      ease: 'Linear',

      onComplete: () => {
        // Só reage ao mouse depois de estar visível
        button.setInteractive({
          hitArea: hitArea,
          hitAreaCallback: Phaser.Geom.Rectangle.Contains,
          useHandCursor: true
        });
      }
    });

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
        button.play(hoverAnim);
      }
    });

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
        button.playReverse(hoverAnim);
      }
    });

    button.on('pointerdown', () => {
      if (!this.isLeaving) {
        playSfx(this, 'sfx-ui-click');
      }
      onClick(button);
    });

    return button;
  }

  // Ancora o frame pela última linha com pixels
  setFrameOrigin(sprite, frameIndex) {
    sprite.setOrigin(15 / 32, (CAULDRON_FALL_BOTTOMS[frameIndex] + 1) / 32);
  }

}

// CENA DE RESULTADO //

class ResultScene extends Phaser.Scene {

  constructor() {
    super('ResultScene');
  }

  init(data) {
    this.resultado = data.resultado;
    this.isLeaving = false;
    this.nextClicked = false;
    this.saved = false;
    this.nome = '';
    this.onKey = null;
  }

  create() {
    this.cameras.main.setBackgroundColor('#000000');
    this.cameras.main.fadeIn(500, 0, 0, 0);

    const fonte = PRESS_KEY_FONT;
    const { pontos, nota, detalhes } = this.resultado;

    // Título
    this.add.text(VIEW_WIDTH / 2, 45, 'FASE CONCLUÍDA', {
      fontFamily: fonte,
      fontSize: '36px',
      color: '#ffffff'
    }).setOrigin(0.5);

    // Lista de critérios (aparecem um por um)
    const colunaEsquerda = 110;
    const colunaDireita = 560;
    const primeiraLinhaY = 120;
    const alturaLinha = 38;
    const intervalo = 350;

    detalhes.forEach((item, i) => {
      const y = primeiraLinhaY + i * alturaLinha;
      const negativo = item.pontos < 0;
      const cor = negativo ? '#ff9999' : '#ffffff';
      const sinal = item.pontos > 0 ? '+' : '';

      const rotulo = this.add.text(colunaEsquerda, y, item.rotulo, {
        fontFamily: fonte,
        fontSize: '22px',
        color: cor
      }).setOrigin(0, 0.5).setAlpha(0);

      const valor = this.add.text(colunaDireita, y, `${sinal}${item.pontos}`, {
        fontFamily: fonte,
        fontSize: '22px',
        color: cor
      }).setOrigin(1, 0.5).setAlpha(0);

      this.tweens.add({
        targets: [rotulo, valor],
        alpha: 1,
        delay: 600 + i * intervalo,
        duration: 300
      });
    });

    // Momento em que a lista termina
    const fimLista = 600 + detalhes.length * intervalo + 300;

    // Linha separadora e total
    const totalY = primeiraLinhaY + detalhes.length * alturaLinha + 15;

    const linha = this.add.rectangle(
      (colunaEsquerda + colunaDireita) / 2, totalY - 22,
      colunaDireita - colunaEsquerda, 2, 0xffffff
    ).setAlpha(0);

    const rotuloTotal = this.add.text(colunaEsquerda, totalY, 'TOTAL', {
      fontFamily: fonte,
      fontSize: '26px',
      color: '#f1c65c'
    }).setOrigin(0, 0.5).setAlpha(0);

    const valorTotal = this.add.text(colunaDireita, totalY, '0', {
      fontFamily: fonte,
      fontSize: '26px',
      color: '#f1c65c'
    }).setOrigin(1, 0.5).setAlpha(0);

    this.tweens.add({
      targets: [linha, rotuloTotal, valorTotal],
      alpha: 1,
      delay: fimLista,
      duration: 300,
      onComplete: () => {
        // Contagem subindo até o total
        const contador = { valor: 0 };
        this.tweens.add({
          targets: contador,
          valor: pontos,
          duration: 900,
          ease: 'Cubic.easeOut',
          onUpdate: () => valorTotal.setText(String(Math.round(contador.valor)))
        });
      }
    });

    // Nota grande (lado direito)
    const coresNota = {
      S: '#f1c65c',
      A: '#8ff0ae',
      B: '#7ec8ff',
      C: '#c0c0c0'
    };

    const textoNota = this.add.text(790, 230, nota, {
      fontFamily: fonte,
      fontSize: '180px',
      color: coresNota[nota] ?? '#ffffff'
    }).setOrigin(0.5).setAlpha(0).setScale(2);

    const legendaNota = this.add.text(790, 340, 'NOTA', {
      fontFamily: fonte,
      fontSize: '24px',
      color: '#ffffff'
    }).setOrigin(0.5).setAlpha(0);

    this.tweens.add({
      targets: textoNota,
      alpha: 1,
      scale: 1,
      delay: fimLista + 1000,
      duration: 500,
      ease: 'Back.easeOut'
    });

    this.tweens.add({
      targets: legendaNota,
      alpha: 1,
      delay: fimLista + 1000,
      duration: 500
    });

    // Botão PRÓXIMO
    const botoesDelay = fimLista + 1700;

    this.createTextButton(
      VIEW_WIDTH / 2, 490, 'PRÓXIMO', botoesDelay,
      () => this.goToNext()
    );

    // Remove o listener de teclado se a cena for encerrada
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      if (this.onKey) {
        this.input.keyboard.off('keydown', this.onKey);
      }
    });
  }

  // PRÓXIMO: escurece a tela e abre a digitação do nome (ou o ranking) //
  goToNext() {
    if (this.nextClicked) {
      return;
    }
    this.nextClicked = true;

    const { pontos, tempoSegundos } = this.resultado;

    // Camada preta que cobre a tela de resultado
    const overlay = this.add.rectangle(
      VIEW_WIDTH / 2, VIEW_HEIGHT / 2, VIEW_WIDTH, VIEW_HEIGHT, 0x000000
    ).setDepth(50).setAlpha(0);

    // Container onde ficam os elementos das próximas telas
    this.panel = this.add.container(0, 0).setDepth(51);

    this.tweens.add({
      targets: overlay,
      alpha: 1,
      duration: 400,
      onComplete: () => {
        if (Ranking.qualifica(pontos, tempoSegundos)) {
          this.showNameEntry();
        } else {
          this.showRanking(null);
        }
      }
    });
  }

  // Cria um texto dentro do painel
  addPanelText(x, y, texto, tamanho, cor, origemX = 0.5) {
    const t = this.add.text(x, y, texto, {
      fontFamily: PRESS_KEY_FONT,
      fontSize: `${tamanho}px`,
      color: cor
    }).setOrigin(origemX, 0.5);

    this.panel.add(t);
    return t;
  }

  // Faz o conteúdo do painel aparecer suavemente
  fadeInPanel() {
    this.panel.setAlpha(0);
    this.tweens.add({ targets: this.panel, alpha: 1, duration: 400 });
  }

  // DIGITAR O NOME (estilo arcade) //
  showNameEntry() {
    const { pontos, nota, tempoSegundos } = this.resultado;
    const max = Ranking.CONFIG.tamanhoMaxNome;

    this.panel.removeAll(true);
    this.nome = '';

    this.addPanelText(VIEW_WIDTH / 2, 90, 'NOVO RECORDE!', 44, '#f1c65c');

    this.addPanelText(
      VIEW_WIDTH / 2, 155,
      `NOTA ${nota}   |   ${pontos} PONTOS   |   ${Ranking.formatarTempo(tempoSegundos)}`,
      22, '#ffffff'
    );

    this.addPanelText(VIEW_WIDTH / 2, 235, 'DIGITE SEU NOME', 28, '#ffffff');

    const nomeTexto = this.addPanelText(VIEW_WIDTH / 2, 305, '', 52, '#8ff0ae');

    this.addPanelText(
      VIEW_WIDTH / 2, 400,
      `Letras e números, até ${max} caracteres`, 18, '#8ea0aa'
    );
    this.addPanelText(
      VIEW_WIDTH / 2, 435,
      'BACKSPACE apaga     ENTER confirma', 20, '#ffffff'
    );

    // Mostra o nome em casas, ex.: P E D R O _ _ _ _ _
    const atualizarNome = () => {
      const casas = [];
      for (let i = 0; i < max; i++) {
        casas.push(this.nome[i] ?? '_');
      }
      nomeTexto.setText(casas.join(' '));
    };
    atualizarNome();

    this.onKey = (event) => {
      if (this.saved) {
        return;
      }

      if (event.key === 'Enter') {
        this.saved = true;
        this.input.keyboard.off('keydown', this.onKey);

        const resultadoRanking = Ranking.adicionar(
          this.nome, pontos, nota, tempoSegundos
        );

        this.showRanking(resultadoRanking);
        return;
      }

      if (event.key === 'Backspace') {
        this.nome = this.nome.slice(0, -1);
      } else if (/^[a-zA-Z0-9]$/.test(event.key) && this.nome.length < max) {
        this.nome += event.key.toUpperCase();
      }

      atualizarNome();
    };

    this.input.keyboard.on('keydown', this.onKey);

    this.fadeInPanel();
  }

  // TOP 5 //
  // resultadoRanking: { posicao, lista } ou null (quando não entrou no Top 5)
  showRanking(resultadoRanking) {
    this.panel.removeAll(true);

    const lista = resultadoRanking ? resultadoRanking.lista : Ranking.carregar();
    const posicao = resultadoRanking ? resultadoRanking.posicao : null;

    this.addPanelText(VIEW_WIDTH / 2, 50, 'TOP 5', 44, '#f1c65c');

    // Colunas
    const col = { pos: 130, nome: 200, nota: 520, pontos: 690, tempo: 840 };

    // Cabeçalho
    const cinza = '#8ea0aa';
    this.addPanelText(col.pos, 112, 'POS', 18, cinza, 0);
    this.addPanelText(col.nome, 112, 'NOME', 18, cinza, 0);
    this.addPanelText(col.nota, 112, 'NOTA', 18, cinza, 0.5);
    this.addPanelText(col.pontos, 112, 'PONTOS', 18, cinza, 1);
    this.addPanelText(col.tempo, 112, 'TEMPO', 18, cinza, 1);

    for (let i = 0; i < Ranking.CONFIG.maxEntradas; i++) {
      const y = 165 + i * 52;
      const e = lista[i];
      const destaque = posicao === i + 1;
      const cor = destaque ? '#f1c65c' : '#ffffff';

      if (destaque) {
        const faixa = this.add.rectangle(
          VIEW_WIDTH / 2, y, 760, 44, 0xf1c65c, 0.15
        ).setStrokeStyle(2, 0xf1c65c);
        this.panel.add(faixa);
      }

      this.addPanelText(col.pos, y, `${i + 1}º`, 26, cor, 0);

      if (e) {
        this.addPanelText(col.nome, y, e.nome, 26, cor, 0);
        this.addPanelText(col.nota, y, e.nota, 26, cor, 0.5);
        this.addPanelText(col.pontos, y, String(e.pontos), 26, cor, 1);
        this.addPanelText(col.tempo, y, Ranking.formatarTempo(e.tempo), 26, cor, 1);
      } else {
        this.addPanelText(col.nome, y, '---', 26, '#555555', 0);
      }
    }

    // Mensagem final
    const mensagem = posicao
      ? `VOCÊ FICOU EM ${posicao}º LUGAR!`
      : 'Você não entrou no Top 5 desta vez.';

    this.addPanelText(
      VIEW_WIDTH / 2, 440, mensagem, 24, posicao ? '#8ff0ae' : '#ff9999'
    );

    // Botões finais (são colocados dentro do painel)
    const b1 = this.createTextButton(
      VIEW_WIDTH / 2 - 150, 495, 'JOGAR NOVAMENTE', 400,
      () => this.leaveTo('PrototypeScene')
    );
    const b2 = this.createTextButton(
      VIEW_WIDTH / 2 + 150, 495, 'MENU PRINCIPAL', 400,
      () => this.leaveTo('IntroScene', { skipToMenu: true })
    );
    this.panel.add([b1, b2]);

    this.fadeInPanel();
  }

  // Botão de texto simples com hover
  createTextButton(x, y, texto, delay, onClick) {
    const botao = this.add.text(x, y, texto, {
      fontFamily: PRESS_KEY_FONT,
      fontSize: '24px',
      color: '#ffffff'
    }).setOrigin(0.5).setAlpha(0);

    this.tweens.add({
      targets: botao,
      alpha: 1,
      delay: delay,
      duration: 500,
      onComplete: () => {
        botao.setInteractive({ useHandCursor: true });
      }
    });

    botao.on('pointerover', () => botao.setColor('#f1c65c'));
    botao.on('pointerout', () => botao.setColor('#ffffff'));
    botao.on('pointerdown', onClick);

    return botao;
  }

  // Saída da tela de resultado
  leaveTo(sceneKey, data) {
    if (this.isLeaving) {
      return;
    }
    this.isLeaving = true;

    // Nova partida: zera as derrotas acumuladas
    this.registry.set('tentativas', 0);

    this.cameras.main.fadeOut(600, 0, 0, 0);

    this.cameras.main.once(
      Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE,
      () => {
        this.scene.start(sceneKey, data);
      }
    );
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

  input: {
    gamepad: true
  },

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

  scene: [IntroScene, PrototypeScene, GameOverScene, ResultScene]
};


// Inicialização do jogo.
const game = new Phaser.Game(gameConfig);

// Tela Cheia
const fullscreenButton = document.getElementById('fullscreen-button');

fullscreenButton.addEventListener('click', () => {
  game.scale.toggleFullscreen();
});