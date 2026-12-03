'use strict';

// Sistema independente da máquina final e dos dois puzzles QTE.
// Carregue este arquivo depois do Phaser e antes de game.js.

(function () {
  // Fonte centralizada para todos os textos da interface dos puzzles.
  const MACHINE_UI_FONT = '"Silkscreen", monospace';

  // SPRITESHEET DA MÁQUINA
  const MACHINE_SHEET_KEY = 'machine-sheet';
  const MACHINE_SHEET_PATH = 'assets/maquina_spritesheet.png';
  const MACHINE_FRAME_SIZE = 256;
  const MACHINE_FRAME_COUNT = 12;
  const MACHINE_ANIM_KEY = 'machine-malfunction';
  const MACHINE_ANIM_FPS = 12;

  const MACHINE_CONTENT_CENTER_X = 125.5;
  const MACHINE_CONTENT_CENTER_Y = 126.5;
  const MACHINE_CONTENT_HEIGHT = 241;
  const MACHINE_DISPLAY_HEIGHT = 132;

  class MachineSystem {
    constructor(scene, options = {}) {
      this.scene = scene;

      // CONFIGURAÇÕES DA MÁQUINA
      this.config = {
        x: options.x ?? 5900,
        y: options.y ?? 434,
        interactionRange: options.interactionRange ?? 110,
        interactionVerticalRange: options.interactionVerticalRange ?? 95
      };

      // ESTADOS PRINCIPAIS
      this.isPuzzleOpen = false;
      this.isCompleted = false;
      this.isFeedback = false;
      this.puzzleMisses = 0;
      this.puzzlePhase = 'pressure';
      this.stageIndex = 0;
      this.circleStageIndex = 0;

      // CONFIGURAÇÕES DO MEDIDOR HORIZONTAL
      this.barLeft = -250;
      this.barRight = 250;
      this.barY = 28;
      this.markerX = this.barLeft;
      this.markerDirection = 1;
      this.markerSpeed = 0;
      this.targetCenter = 0;
      this.targetWidth = 0;

      // CONFIGURAÇÕES DO QTE CIRCULAR
      // O anel externo fica maior, mas o tamanho visual do alvo permanece igual.
      this.circleStartRadius = 68;
      this.circleTargetRadius = 22;
      // Tolerância radial: o acerto ocorre entre 19 px e 25 px.
      // Diminuir este valor exige um clique mais preciso sem encolher o alvo visual.
      this.circleTolerance = 3;
      this.circleDuration = 1050;
      this.circleElapsed = 0;

      // ÁREA INVISÍVEL ONDE OS CÍRCULOS PODEM APARECER
      this.circleSpawnArea = {
        minX: -180,
        maxX: 180,
        minY: 20,
        maxY: 43
      };

      // PUZZLE 1: REGULAGEM DA PRESSÃO
      // São necessários cinco acertos para concluir esta etapa.
      // A velocidade aumenta e a faixa de acerto diminui gradualmente.
      this.pressureStages = [
        {
          name: 'AJUSTAR A PRESSÃO INICIAL',
          description: 'Ajuste o medidor para colocar a pressão na faixa ideal.',
          speed: 575,
          targetWidth: 60
        },
        {
          name: 'AUMENTAR A PRESSÃO',
          description: 'Mantenha a pressão dentro da faixa recomendada.',
          speed: 625,
          targetWidth: 55
        },
        {
          name: 'MANTER A PRESSÃO ESTÁVEL',
          description: 'Compense as oscilações sem sair da faixa segura.',
          speed: 675,
          targetWidth: 50
        },
        {
          name: 'COMPENSAR A PRESSÃO',
          description: 'Faça um ajuste preciso para evitar uma nova oscilação.',
          speed: 725,
          targetWidth: 45
        },
        {
          name: 'REGULAR A PRESSÃO FINAL',
          description: 'Faça o último ajuste antes de estabilizar a máquina.',
          speed: 775,
          targetWidth: 40
        }
      ];

      // PUZZLE 2: ESTABILIZAÇÃO DA MÁQUINA
      // São necessários cinco acertos. Cada anel desaparece mais rapidamente.
      this.circleStages = [
        { duration: 900 },
        { duration: 825 },
        { duration: 750 },
        { duration: 675 },
        { duration: 600 }
      ];

      // TECLAS UTILIZADAS PELA MÁQUINA
      this.interactKey = this.scene.input.keyboard.addKey(
        Phaser.Input.Keyboard.KeyCodes.E
      );

      this.confirmKey = this.scene.input.keyboard.addKey(
        Phaser.Input.Keyboard.KeyCodes.SPACE
      );

      this.createMachineTexture();
      this.createMachineObjects();
    }

    // CARREGAMENTO DA SPRITESHEET
    static preload(scene, path = MACHINE_SHEET_PATH) {
      scene.load.spritesheet(MACHINE_SHEET_KEY, path, {
        frameWidth: MACHINE_FRAME_SIZE,
        frameHeight: MACHINE_FRAME_SIZE
      });
    }

    // ANIMAÇÃO DE MAU FUNCIONAMENTO (em loop)
    createMachineAnimation() {
      if (this.scene.anims.exists(MACHINE_ANIM_KEY)) {
        return;
      }

      this.scene.anims.create({
        key: MACHINE_ANIM_KEY,
        frames: this.scene.anims.generateFrameNumbers(MACHINE_SHEET_KEY, {
          start: 0,
          end: MACHINE_FRAME_COUNT - 1
        }),
        frameRate: MACHINE_ANIM_FPS,
        repeat: -1
      });
    }

    // BLOQUEIO DOS CONTROLES DE MARIE
    get blocksPlayerControls() {
      return this.isPuzzleOpen || this.isCompleted;
    }

    // CRIAÇÃO DA TEXTURA PROVISÓRIA DA MÁQUINA
    createMachineTexture() {
      const textureKey = 'machine-placeholder';

      if (this.scene.textures.exists(textureKey)) {
        return;
      }

      const graphics = this.scene.make.graphics({
        x: 0,
        y: 0,
        add: false
      });

      // Base da máquina.
      graphics.fillStyle(0x101c2a, 1);
      graphics.fillRect(5, 112, 110, 16);

      graphics.fillStyle(0x536779, 1);
      graphics.fillRect(10, 116, 100, 7);

      // Estrutura externa.
      graphics.fillStyle(0x172b3b, 1);
      graphics.fillRect(12, 18, 96, 98);

      graphics.fillStyle(0x60798a, 1);
      graphics.fillRect(17, 23, 86, 88);

      graphics.fillStyle(0x263d4e, 1);
      graphics.fillRect(22, 29, 76, 78);

      // Painel superior.
      graphics.fillStyle(0x101c2a, 1);
      graphics.fillRect(27, 34, 66, 13);

      graphics.fillStyle(0x8fcbd0, 1);
      graphics.fillRect(33, 39, 54, 3);

      // Câmara central de vidro.
      graphics.fillStyle(0x143e48, 1);
      graphics.fillRect(39, 52, 42, 43);

      graphics.fillStyle(0x5bbbc8, 0.9);
      graphics.fillEllipse(60, 73, 31, 31);

      graphics.fillStyle(0xd5eee8, 1);
      graphics.fillCircle(54, 66, 6);

      graphics.fillStyle(0x327f87, 1);
      graphics.fillEllipse(65, 78, 14, 8);

      // Pequenos medidores laterais.
      graphics.fillStyle(0x0d1c29, 1);
      graphics.fillRect(27, 55, 8, 32);
      graphics.fillRect(85, 55, 8, 32);

      graphics.fillStyle(0x83c9cf, 1);
      graphics.fillRect(29, 68, 4, 15);
      graphics.fillRect(87, 61, 4, 22);

      // Controles inferiores.
      graphics.fillStyle(0x101c2a, 1);
      graphics.fillRect(28, 98, 64, 7);

      graphics.fillStyle(0x6dc2ca, 1);
      graphics.fillCircle(39, 101, 2);

      graphics.fillStyle(0xe2b95b, 1);
      graphics.fillCircle(50, 101, 2);

      graphics.fillStyle(0xd76a6a, 1);
      graphics.fillCircle(61, 101, 2);

      graphics.generateTexture(textureKey, 120, 132);
      graphics.destroy();
    }

    // CRIAÇÃO DOS OBJETOS DA MÁQUINA
    createMachineObjects() {

      if (this.scene.textures.exists(MACHINE_SHEET_KEY)) {
        this.createMachineAnimation();

        this.machine = this.scene.add.sprite(
          this.config.x,
          this.config.y,
          MACHINE_SHEET_KEY,
          0
        );

        // A origem fica no centro da máquina (não do frame) e a escala
        // mantém a altura visual da textura provisória.
        this.machine.setOrigin(
          MACHINE_CONTENT_CENTER_X / MACHINE_FRAME_SIZE,
          MACHINE_CONTENT_CENTER_Y / MACHINE_FRAME_SIZE
        );
        this.machine.setScale(MACHINE_DISPLAY_HEIGHT / MACHINE_CONTENT_HEIGHT);
        this.machine.play(MACHINE_ANIM_KEY);
      } else {
        // Fallback: spritesheet não carregada, usa a textura provisória.
        this.machine = this.scene.add.image(
          this.config.x,
          this.config.y,
          'machine-placeholder'
        );
      }

      this.machine.setDepth(2);

      // Indicação de interação.
      this.interactionPrompt = this.scene.add.text(
        this.config.x,
        this.config.y - 82,
        'E  —  INTERAGIR',
        {
          fontFamily: '"Silkscreen", monospace',
          fontSize: '16px',
          color: '#f6edda',
          fontStyle: 'bold',
        }
      );

      this.interactionPrompt.setOrigin(0.5, 1);
      this.interactionPrompt.setDepth(5);
      this.interactionPrompt.setVisible(false);
    }

    // ATUALIZAÇÃO DO SISTEMA
    update(delta) {
      if (this.isCompleted) {
        return;
      }

      if (this.isPuzzleOpen) {
        this.updatePuzzle(delta);
        return;
      }

      const player = this.scene.player;

      if (!player || !player.active || !player.body) {
        this.interactionPrompt.setVisible(false);
        return;
      }

      const distanceX = Math.abs(player.x - this.machine.x);
      const distanceY = Math.abs(player.y - this.machine.y);

      const isGrounded =
        player.body.blocked.down || player.body.touching.down;

      const canInteract =
        distanceX <= this.config.interactionRange &&
        distanceY <= this.config.interactionVerticalRange &&
        isGrounded;

      this.interactionPrompt.setVisible(canInteract);

      if (canInteract && (Phaser.Input.Keyboard.JustDown(this.interactKey) || this.scene.gamepadYJustPressed)) {
        this.openPuzzle();
      }
    }

    // ABRIR O PUZZLE
    openPuzzle() {
      if (this.isPuzzleOpen || this.isCompleted) {
        return;
      }

      this.isPuzzleOpen = true;
      this.interactionPrompt.setVisible(false);

      // Paralisa Marie durante os desafios.
      const body = this.scene.player.body;

      body.stop();
      body.setAllowGravity(false);

      this.createPuzzleInterface();
      this.startPressureStage();
    }

    // CRIAÇÃO DA INTERFACE DOS PUZZLES
    createPuzzleInterface() {
      const width = this.scene.cameras.main.width;
      const height = this.scene.cameras.main.height;

      this.uiContainer = this.scene.add.container(
        width / 2,
        height / 2
      );

      this.uiContainer.setScrollFactor(0, 0, true);
      this.uiContainer.setDepth(1000);

      // Fundo escurecido para destacar o painel da máquina.
      const overlay = this.scene.add.rectangle(
        0, 0, width, height, 0x061018, 0.88
      );

      // Painel em camadas: sombra, estrutura metálica e moldura interna.
      const panelShadow = this.scene.add.rectangle(
        7, 9, 760, 430, 0x000000, 0.42
      );

      const panel = this.scene.add.rectangle(
        0, 0, 760, 430, 0x142630, 1
      );
      panel.setStrokeStyle(4, 0x9a7047, 1);

      const innerFrame = this.scene.add.rectangle(
        0, 0, 742, 412, 0x182b34, 0
      );
      innerFrame.setStrokeStyle(2, 0x607f8a, 1);

      // Cabeçalho escuro com acabamento em cobre.
      const header = this.scene.add.rectangle(
        0, -174, 728, 56, 0x0a1921, 1
      );
      header.setStrokeStyle(1, 0x765839, 1);

      const headerAccent = this.scene.add.rectangle(
        0, -202, 728, 4, 0xc18a4c, 1
      );

      // Pequenos rebites nos cantos e luzes de funcionamento.
      const rivets = [
        [-365, -205], [365, -205],
        [-365, 205], [365, 205]
      ].map(([x, y]) => {
        const rivet = this.scene.add.circle(x, y, 4, 0xb88a55, 1);
        rivet.setStrokeStyle(1, 0xe2bd7b, 1);
        return rivet;
      });

      const indicatorLights = [
        this.scene.add.circle(-330, -174, 5, 0x83c8d0, 1),
        this.scene.add.circle(-313, -174, 5, 0xd6a44e, 1),
        this.scene.add.circle(-296, -174, 5, 0x597b83, 1)
      ];

      indicatorLights.forEach((light) => {
        light.setStrokeStyle(1, 0xd3e2df, 0.9);
      });

      // Separadores do painel.
      const upperDivider = this.scene.add.rectangle(
        0, -117, 690, 2, 0x607d87, 0.8
      );

      const lowerDivider = this.scene.add.rectangle(
        0, 167, 650, 2, 0x607d87, 0.65
      );

      // Título.
      const titleText = this.scene.add.text(
        -20, -175, 'CONTROLE DA MÁQUINA',
        {
          fontFamily: MACHINE_UI_FONT,
          // Tamanho menor e alinhamento à esquerda do centro para liberar
          // espaço entre o título e os cinco indicadores de progresso.
          fontSize: '18px',
          color: '#e7d2ad',
          fontStyle: 'bold',
          align: 'center'
        }
      ).setOrigin(0.5).setResolution(2);

      // Descrição.
      const descriptionText = this.scene.add.text(
        0, -135,
        'Prepare o equipamento para a análise da amostra.',
        {
          fontFamily: MACHINE_UI_FONT,
          fontSize: '15px',
          color: '#c7d6d3',
          align: 'center'
        }
      ).setOrigin(0.5).setResolution(2);

      // Identificação da etapa.
      const stageText = this.scene.add.text(
        0, -99, '',
        {
          fontFamily: MACHINE_UI_FONT,
          fontSize: '18px',
          color: '#e3bd7d',
          fontStyle: 'bold',
          align: 'center'
        }
      ).setOrigin(0.5).setResolution(2);

      // Nome da tarefa.
      const taskText = this.scene.add.text(
        0, -69, '',
        {
          fontFamily: MACHINE_UI_FONT,
          fontSize: '14px',
          color: '#ffffff',
          align: 'center'
        }
      ).setOrigin(0.5).setResolution(2);

      // Cinco indicadores visuais de progresso, compartilhados pelos puzzles.
      const progressLights = [];
      for (let i = 0; i < 5; i++) {
        const light = this.scene.add.circle(
          265 + i * 17,
          -174,
          5,
          0x263b40,
          1
        );
        light.setStrokeStyle(2, 0x728994, 1);
        progressLights.push(light);
      }

      // ELEMENTOS DO PRIMEIRO PUZZLE

      const barBackground = this.scene.add.rectangle(
        0, this.barY, 520, 34, 0x07131b, 1
      );
      barBackground.setStrokeStyle(2, 0x9b7047, 1);

      const targetZone = this.scene.add.rectangle(
        0, this.barY, 100, 24, 0x3b8496, 0.88
      );
      targetZone.setStrokeStyle(2, 0xb9e6eb, 1);

      const marker = this.scene.add.rectangle(
        this.barLeft, this.barY, 8, 46, 0xffe2a0, 1
      );
      marker.setStrokeStyle(1, 0xffffff, 1);

      // ELEMENTOS DO SEGUNDO PUZZLE

      // Círculo interno: o tamanho e a tolerância continuam sendo a área de acerto.
      const circleTarget = this.scene.add.circle(
        0,
        30,
        this.circleTargetRadius,
        0x3caab8,
        0.16
      );
      circleTarget.setStrokeStyle(3, 0x91dce3, 1);
      circleTarget.setVisible(false);

      // Anel externo maior e mais espesso, que diminui até alcançar o alvo.
      const circleRing = this.scene.add.circle(
        0,
        30,
        this.circleStartRadius,
        0xffffff,
        0
      );
      circleRing.setStrokeStyle(4, 0xe5b85d, 1);
      circleRing.setVisible(false);

      // Área discreta para apresentar o feedback de acerto ou erro.
      const statusPanel = this.scene.add.rectangle(
        0, 138, 650, 38, 0x0a1a22, 1
      );
      statusPanel.setStrokeStyle(1, 0x607d87, 1);

      const statusText = this.scene.add.text(
        0, 138,
        'Aguarde o marcador entrar na faixa iluminada.',
        {
          fontFamily: MACHINE_UI_FONT,
          fontSize: '16px',
          color: '#ffffff',
          align: 'center'
        }
      ).setOrigin(0.5).setResolution(2);

      // Instrução.
      const instructionText = this.scene.add.text(
        0, 188,
        'PRESSIONE ESPAÇO NO MOMENTO CERTO',
        {
          fontFamily: MACHINE_UI_FONT,
          fontSize: '14px',
          color: '#f2d58a',
          fontStyle: 'bold',
          align: 'center'
        }
      ).setOrigin(0.5).setResolution(2);

      this.ui = {
        titleText,
        descriptionText,
        stageText,
        taskText,
        progressLights,
        barBackground,
        targetZone,
        marker,
        circleTarget,
        circleRing,
        statusPanel,
        statusText,
        instructionText
      };

      this.uiContainer.add([
        overlay,
        panelShadow,
        panel,
        innerFrame,
        header,
        headerAccent,
        ...rivets,
        ...indicatorLights,
        upperDivider,
        lowerDivider,
        statusPanel,
        titleText,
        descriptionText,
        stageText,
        taskText,
        ...progressLights,
        barBackground,
        targetZone,
        marker,
        circleTarget,
        circleRing,
        statusText,
        instructionText
      ]);
    }

    // ATUALIZA AS CINCO LUZES DE PROGRESSO DO PUZZLE ATUAL
    updateProgressLights(currentStageIndex) {
      if (!this.ui || !this.ui.progressLights) {
        return;
      }

      this.ui.progressLights.forEach((light, index) => {
        if (index < currentStageIndex) {
          // Etapa já concluída.
          light.setFillStyle(0x75bdc7, 1);
          light.setStrokeStyle(2, 0xd2f0ed, 1);
        } else if (index === currentStageIndex) {
          // Etapa atual.
          light.setFillStyle(0xe1ad4f, 1);
          light.setStrokeStyle(2, 0xffe5a6, 1);
        } else {
          // Etapas que ainda faltam.
          light.setFillStyle(0x263b40, 1);
          light.setStrokeStyle(2, 0x728994, 1);
        }
      });
    }

    // REPRODUZ OS EFEITOS SONOROS DOS PUZZLES
    playMachineSound(key) {
      // Evita erros caso os arquivos ainda não tenham sido carregados.
      if (
        !this.scene.sound ||
        !this.scene.cache.audio.exists(key)
      ) {
        return;
      }

      this.scene.sound.play(key, { volume: 0.35 });
    }

    // ==========================================
    // PUZZLE 1 — REGULAR A PRESSÃO DA MÁQUINA
    // ==========================================

    // SORTEIA UMA NOVA POSIÇÃO PARA A ÁREA DE ACERTO
    randomizePressureTarget() {
      const halfTargetWidth = Math.ceil(this.targetWidth / 2);
      const minCenter = Math.ceil(this.barLeft + halfTargetWidth);
      const maxCenter = Math.floor(this.barRight - halfTargetWidth);

      let nextCenter = Phaser.Math.Between(minCenter, maxCenter);

      // Evita repetir exatamente a posição da tentativa anterior.
      if (minCenter < maxCenter && nextCenter === this.targetCenter) {
        nextCenter = nextCenter === maxCenter
          ? nextCenter - 1
          : nextCenter + 1;
      }

      this.targetCenter = nextCenter;
    }

    startPressureStage() {
      this.puzzlePhase = 'pressure';

      const stage = this.pressureStages[this.stageIndex];

      this.markerX = this.barLeft;
      this.markerDirection = 1;
      this.markerSpeed = stage.speed;

      this.targetWidth = stage.targetWidth;
      this.randomizePressureTarget();

      this.ui.titleText.setText('REGULAR A PRESSÃO DA MÁQUINA');

      this.ui.descriptionText.setText(
        'Ajuste a pressão para preparar o equipamento para a análise.'
      );

      this.ui.stageText.setText(
        `PRESSÃO — ETAPA ${this.stageIndex + 1} DE ${this.pressureStages.length}`
      );
      this.updateProgressLights(this.stageIndex);

      this.ui.taskText.setText(stage.name);

      // Mostra os elementos do medidor horizontal.
      this.ui.barBackground.setVisible(true);
      this.ui.targetZone.setVisible(true);
      this.ui.marker.setVisible(true);

      // Esconde os elementos circulares.
      this.ui.circleTarget.setVisible(false);
      this.ui.circleRing.setVisible(false);

      this.ui.targetZone.setPosition(
        this.targetCenter,
        this.barY
      );

      this.ui.targetZone.setSize(
        this.targetWidth,
        24
      );

      this.ui.marker.setPosition(
        this.markerX,
        this.barY
      );

      this.ui.statusText
        .setColor('#ffffff')
        .setText('Aguarde o marcador entrar na faixa iluminada.');

      this.ui.instructionText.setText(
        'PRESSIONE ESPAÇO QUANDO A PRESSÃO ESTIVER NA FAIXA ILUMINADA'
      );

      this.isFeedback = false;
    }

    // MOVIMENTAÇÃO DO INDICADOR HORIZONTAL
    updatePressurePuzzle(delta) {
      this.markerX +=
        this.markerDirection *
        this.markerSpeed *
        (delta / 1000);

      if (this.markerX >= this.barRight) {
        this.markerX = this.barRight;
        this.markerDirection = -1;

      } else if (this.markerX <= this.barLeft) {
        this.markerX = this.barLeft;
        this.markerDirection = 1;
      }

      this.ui.marker.setX(this.markerX);

      if (Phaser.Input.Keyboard.JustDown(this.confirmKey) || this.scene.gamepadAJustPressed) {
        this.evaluatePressureAttempt();
      }
    }

    // AVALIAÇÃO DO PRIMEIRO PUZZLE
    evaluatePressureAttempt() {
      const distanceFromTarget = Math.abs(
        this.markerX - this.targetCenter
      );

      const isSuccessful =
        distanceFromTarget <= this.targetWidth / 2;

      this.isFeedback = true;

      if (isSuccessful) {
        this.playMachineSound('machine-success');

        this.ui.statusText
          .setColor('#b8e4e8')
          .setText('PRESSÃO AJUSTADA!');

        this.ui.instructionText.setText(
          'PREPARANDO A PRÓXIMA ETAPA...'
        );

        this.scene.time.delayedCall(400, () => {
          this.stageIndex++;

          if (this.stageIndex >= this.pressureStages.length) {
            this.startStabilizationPuzzle();
          } else {
            this.startPressureStage();
          }
        });

        return;
      }

      this.puzzleMisses++;

      // Erro: permanece na mesma etapa e permite nova tentativa.
      this.playMachineSound('machine-error');

      this.ui.statusText
        .setColor('#ffb4a8')
        .setText('PRESSÃO FORA DA FAIXA! Tente novamente.');

      this.ui.instructionText.setText(
        'AGUARDE O MARCADOR E TENTE OUTRA VEZ'
      );

      this.scene.time.delayedCall(650, () => {
        this.markerX = this.barLeft;
        this.markerDirection = 1;

        this.ui.marker.setX(this.markerX);

        // A área de acerto muda de lugar a cada nova tentativa.
        this.randomizePressureTarget();
        this.ui.targetZone.setPosition(this.targetCenter, this.barY);

        this.isFeedback = false;

        this.ui.statusText
          .setColor('#ffffff')
          .setText('Aguarde o marcador entrar na faixa iluminada.');

        this.ui.instructionText.setText(
          'PRESSIONE ESPAÇO QUANDO A PRESSÃO ESTIVER NA FAIXA ILUMINADA'
        );
      });
    }

    // ==========================================
    // PUZZLE 2 — ESTABILIZAR A MÁQUINA
    // ==========================================

    startStabilizationPuzzle() {
      this.puzzlePhase = 'stabilization';
      this.circleStageIndex = 0;

      this.ui.titleText.setText('ESTABILIZAR A MÁQUINA');

      this.ui.descriptionText.setText(
        'Acerte o momento em que o anel externo alcança o círculo verde.'
      );

      this.ui.taskText.setText(
        'MANTENHA A AMOSTRA ESTÁVEL'
      );

      // Esconde o primeiro puzzle.
      this.ui.barBackground.setVisible(false);
      this.ui.targetZone.setVisible(false);
      this.ui.marker.setVisible(false);

      // Mostra os elementos do segundo puzzle.
      this.ui.circleTarget.setVisible(true);
      this.ui.circleRing.setVisible(true);

      this.startCircleStage();
    }

    // PREPARAÇÃO DE UM NOVO QTE CIRCULAR
    startCircleStage() {
      const stage = this.circleStages[this.circleStageIndex];

      this.circleElapsed = 0;
      this.circleDuration = stage.duration;

      // Sorteia uma posição dentro da área lógica invisível.
      const x = Phaser.Math.Between(
        this.circleSpawnArea.minX,
        this.circleSpawnArea.maxX
      );

      const y = Phaser.Math.Between(
        this.circleSpawnArea.minY,
        this.circleSpawnArea.maxY
      );

      this.ui.circleTarget.setPosition(x, y);
      this.ui.circleRing.setPosition(x, y);

      // Reinicia o anel no tamanho inicial.
      this.ui.circleRing.setRadius(
        this.circleStartRadius
      );

      // Restaura a aparência de alvo.
      this.ui.circleTarget
        .setFillStyle(0x3caab8, 0.16)
        .setStrokeStyle(3, 0x91dce3, 1);

      this.ui.circleTarget.setVisible(true);
      this.ui.circleRing.setVisible(true);

      this.ui.stageText.setText(
        `ESTABILIZAÇÃO — ETAPA ${this.circleStageIndex + 1} DE ${this.circleStages.length}`
      );
      this.updateProgressLights(this.circleStageIndex);

      this.ui.statusText
        .setColor('#ffffff')
        .setText('Observe o anel e aguarde o momento certo.');

      this.ui.instructionText.setText(
        'PRESSIONE ESPAÇO QUANDO OS CÍRCULOS SE ALINHAREM'
      );

      this.isFeedback = false;
    }

    // ATUALIZAÇÃO GERAL DOS DOIS PUZZLES
    updatePuzzle(delta) {
      if (this.isFeedback || this.isCompleted) {
        return;
      }

      if (this.puzzlePhase === 'pressure') {
        this.updatePressurePuzzle(delta);

      } else if (this.puzzlePhase === 'stabilization') {
        this.updateCirclePuzzle(delta);
      }
    }

    // MOVIMENTAÇÃO DO ANEL EXTERNO
    updateCirclePuzzle(delta) {
      this.circleElapsed += delta;

      const progress = Math.min(
        this.circleElapsed / this.circleDuration,
        1
      );

      // O anel externo diminui gradualmente.
      const currentRadius =
        this.circleStartRadius * (1 - progress);

      this.ui.circleRing.setRadius(
        Math.max(currentRadius, 0)
      );

      // Verifica primeiro o pressionamento da tecla.
      if (Phaser.Input.Keyboard.JustDown(this.confirmKey) || this.scene.gamepadAJustPressed) {
        this.evaluateCircleAttempt(currentRadius);
        return;
      }

      // Se o anel ultrapassar a área de acerto, registra uma falha.
      if (
        currentRadius <
        this.circleTargetRadius - this.circleTolerance
      ) {
        this.registerCircleMiss();
      }
    }

    // AVALIAÇÃO DO QTE CIRCULAR
    evaluateCircleAttempt(currentRadius) {
      const difference = Math.abs(
        currentRadius - this.circleTargetRadius
      );

      const isSuccessful =
        difference <= this.circleTolerance;

      if (isSuccessful) {
        this.registerCircleSuccess();
      } else {
        this.registerCircleMiss();
      }
    }

    // ACERTO DO CÍRCULO
    registerCircleSuccess() {
      this.isFeedback = true;
      this.playMachineSound('machine-success');

      // O anel desaparece e o alvo destaca o acerto.
      this.ui.circleRing.setVisible(false);

      this.ui.circleTarget
        .setFillStyle(0x3caab8, 0.38)
        .setStrokeStyle(3, 0xc5f0ed, 1);

      this.ui.statusText
        .setColor('#b8e4e8')
        .setText('ESTABILIDADE AUMENTADA!');

      this.ui.instructionText.setText(
        'PREPARANDO O PRÓXIMO AJUSTE...'
      );

      // Pausa de 650 ms antes do próximo círculo.
      this.scene.time.delayedCall(650, () => {
        this.circleStageIndex++;

        if (
          this.circleStageIndex >= this.circleStages.length
        ) {
          this.showVictory();

        } else {
          this.startCircleStage();
        }
      });
    }

    // ERRO NO QTE CIRCULAR
    registerCircleMiss() {
      if (this.isFeedback) {
        return;
      }

      this.isFeedback = true;
      this.playMachineSound('machine-error');

      this.puzzleMisses++;

      this.ui.circleRing.setVisible(false);

      this.ui.circleTarget
        .setFillStyle(0xd94b4b, 0.20)
        .setStrokeStyle(3, 0xff9999, 1);

      this.ui.statusText
        .setColor('#ffb4a8')
        .setText('MOMENTO PERDIDO! Tente novamente.');

      this.ui.instructionText.setText(
        'AGUARDE O PRÓXIMO ANEL E TENTE NOVAMENTE'
      );

      // Mantém a mesma etapa, mas sorteia outra posição na tentativa seguinte.
      this.scene.time.delayedCall(650, () => {
        this.startCircleStage();
      });
    }

    // CONCLUSÃO DA FASE
    showVictory() {
      this.isCompleted = true;
      this.updateProgressLights(5);

      this.scene.machinePuzzleCompleted = true;

      if (this.machine.anims) {
        this.machine.anims.stop();
        this.machine.setFrame(0);
      }

      this.ui.titleText.setText('FASE CONCLUÍDA!');

      this.ui.descriptionText.setText(
        'A pressão foi regulada e a máquina está estabilizada.'
      );

      this.ui.stageText.setText(
        'OPERAÇÃO CONCLUÍDA'
      );

      this.ui.taskText.setText(
        'A simulação da análise da amostra de rádio foi concluída.'
      );

      // Esconde os elementos dos dois puzzles.
      this.ui.barBackground.setVisible(false);
      this.ui.targetZone.setVisible(false);
      this.ui.marker.setVisible(false);
      this.ui.circleTarget.setVisible(false);
      this.ui.circleRing.setVisible(false);

      this.ui.statusText
        .setColor('#d9c08f')
        .setText('PARABÉNS! Você concluiu a fase.');

      this.ui.instructionText.setText('');

      console.log(
        'Fase concluída: pressão regulada e máquina estabilizada.'
      );

      this.scene.time.delayedCall(2000, () => {
        this.scene.finishLevel();
      });
    }
  }

  // DISPONIBILIZA A CLASSE PARA O GAME.JS
  window.MachineSystem = MachineSystem;

})();