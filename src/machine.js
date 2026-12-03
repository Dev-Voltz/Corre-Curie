
'use strict';

// Sistema independente da máquina final e dos dois puzzles QTE.
// Carregue este arquivo depois do Phaser e antes de game.js.

(function () {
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
      this.circleStartRadius = 56;
      this.circleTargetRadius = 22;
      this.circleTolerance = 6;
      this.circleDuration = 1200;
      this.circleElapsed = 0;

      // ÁREA INVISÍVEL ONDE OS CÍRCULOS PODEM APARECER
      this.circleSpawnArea = {
        minX: -180,
        maxX: 180,
        minY: 20,
        maxY: 43
      };

      // PUZZLE 1: REGULAGEM DA PRESSÃO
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
          speed: 650,
          targetWidth: 50
        },
        {
          name: 'REGULAR A PRESSÃO FINAL',
          description: 'Faça o último ajuste antes de estabilizar a máquina.',
          speed: 750,
          targetWidth: 40
        }
      ];

      // PUZZLE 2: ESTABILIZAÇÃO DA MÁQUINA
      // Cada círculo possui um tempo próprio para aumentar a dificuldade.
      this.circleStages = [
        { duration: 1200 },
        { duration: 1050 },
        { duration: 900 }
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

      graphics.fillStyle(0x8bd5b4, 1);
      graphics.fillRect(33, 39, 54, 3);

      // Câmara central de vidro.
      graphics.fillStyle(0x0c4a45, 1);
      graphics.fillRect(39, 52, 42, 43);

      graphics.fillStyle(0x5ee58b, 0.9);
      graphics.fillEllipse(60, 73, 31, 31);

      graphics.fillStyle(0xcaff96, 1);
      graphics.fillCircle(54, 66, 6);

      graphics.fillStyle(0x2ba85c, 1);
      graphics.fillEllipse(65, 78, 14, 8);

      // Pequenos medidores laterais.
      graphics.fillStyle(0x0d1c29, 1);
      graphics.fillRect(27, 55, 8, 32);
      graphics.fillRect(85, 55, 8, 32);

      graphics.fillStyle(0x7ddf9b, 1);
      graphics.fillRect(29, 68, 4, 15);
      graphics.fillRect(87, 61, 4, 22);

      // Controles inferiores.
      graphics.fillStyle(0x101c2a, 1);
      graphics.fillRect(28, 98, 64, 7);

      graphics.fillStyle(0x57d68d, 1);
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
      this.machine = this.scene.add.image(
        this.config.x,
        this.config.y,
        'machine-placeholder'
      );

      this.machine.setDepth(2);

      // Indicação de interação.
      this.interactionPrompt = this.scene.add.text(
        this.config.x,
        this.config.y - 82,
        'E  —  INTERAGIR',
        {
          fontFamily: 'Arial, Helvetica, sans-serif',
          fontSize: '17px',
          color: '#ffffff',
          backgroundColor: '#142b3b',
          padding: { x: 10, y: 7 },
          align: 'center'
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

      if (
        canInteract &&
        Phaser.Input.Keyboard.JustDown(this.interactKey)
      ) {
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

      // Fundo escurecido.
      const overlay = this.scene.add.rectangle(
        0, 0, width, height, 0x06131d, 0.84
      );

      // Painel principal.
      const panel = this.scene.add.rectangle(
        0, 0, 720, 390, 0x142b3b, 1
      );

      panel.setStrokeStyle(4, 0x67c993, 1);

      // Título.
      const titleText = this.scene.add.text(
        0, -158, 'CONTROLE DA MÁQUINA',
        {
          fontFamily: 'Arial, Helvetica, sans-serif',
          fontSize: '27px',
          color: '#d7ffe6',
          fontStyle: 'bold',
          align: 'center'
        }
      ).setOrigin(0.5);

      // Descrição.
      const descriptionText = this.scene.add.text(
        0, -119,
        'Prepare o equipamento para a análise da amostra.',
        {
          fontFamily: 'Arial, Helvetica, sans-serif',
          fontSize: '16px',
          color: '#d5e1e8',
          align: 'center'
        }
      ).setOrigin(0.5);

      // Identificação da etapa.
      const stageText = this.scene.add.text(
        0, -78, '',
        {
          fontFamily: 'Arial, Helvetica, sans-serif',
          fontSize: '19px',
          color: '#9be7b1',
          fontStyle: 'bold',
          align: 'center'
        }
      ).setOrigin(0.5);

      // Nome da tarefa.
      const taskText = this.scene.add.text(
        0, -48, '',
        {
          fontFamily: 'Arial, Helvetica, sans-serif',
          fontSize: '15px',
          color: '#ffffff',
          align: 'center'
        }
      ).setOrigin(0.5);

      // ELEMENTOS DO PRIMEIRO PUZZLE

      const barBackground = this.scene.add.rectangle(
        0, this.barY, 520, 30, 0x07131d, 1
      );

      barBackground.setStrokeStyle(2, 0x78909c, 1);

      const targetZone = this.scene.add.rectangle(
        0, this.barY, 100, 24, 0x26a65b, 1
      );

      targetZone.setStrokeStyle(2, 0x9bffc0, 1);

      const marker = this.scene.add.rectangle(
        this.barLeft, this.barY, 8, 42, 0xffffff, 1
      );

      // ELEMENTOS DO SEGUNDO PUZZLE

      // Círculo interno que representa a área de acerto.
      const circleTarget = this.scene.add.circle(
        0,
        30,
        this.circleTargetRadius,
        0x22c55e,
        0.18
      );

      circleTarget.setStrokeStyle(4, 0x5ce08c, 1);
      circleTarget.setVisible(false);

      // Anel externo que diminuirá de tamanho.
      const circleRing = this.scene.add.circle(
        0,
        30,
        this.circleStartRadius,
        0xffffff,
        0
      );

      circleRing.setStrokeStyle(5, 0xf1c65c, 1);
      circleRing.setVisible(false);

      // Mensagem de estado.
      const statusText = this.scene.add.text(
        0, 112,
        'Aguarde o marcador entrar na zona verde.',
        {
          fontFamily: 'Arial, Helvetica, sans-serif',
          fontSize: '17px',
          color: '#ffffff',
          align: 'center'
        }
      ).setOrigin(0.5);

      // Instrução.
      const instructionText = this.scene.add.text(
        0, 151,
        'PRESSIONE ESPAÇO NO MOMENTO CERTO',
        {
          fontFamily: 'Arial, Helvetica, sans-serif',
          fontSize: '16px',
          color: '#f2d58a',
          fontStyle: 'bold',
          align: 'center'
        }
      ).setOrigin(0.5);

      this.ui = {
        titleText,
        descriptionText,
        stageText,
        taskText,
        barBackground,
        targetZone,
        marker,
        circleTarget,
        circleRing,
        statusText,
        instructionText
      };

      this.uiContainer.add([
        overlay,
        panel,
        titleText,
        descriptionText,
        stageText,
        taskText,
        barBackground,
        targetZone,
        marker,
        circleTarget,
        circleRing,
        statusText,
        instructionText
      ]);
    }

    // ==========================================
    // PUZZLE 1 — REGULAR A PRESSÃO DA MÁQUINA
    // ==========================================

    startPressureStage() {
      this.puzzlePhase = 'pressure';

      const stage = this.pressureStages[this.stageIndex];

      this.markerX = this.barLeft;
      this.markerDirection = 1;
      this.markerSpeed = stage.speed;

      this.targetWidth = stage.targetWidth;
      this.targetCenter = Phaser.Math.Between(-155, 155);

      this.ui.titleText.setText('REGULAR A PRESSÃO DA MÁQUINA');

      this.ui.descriptionText.setText(
        'Ajuste a pressão para preparar o equipamento para a análise.'
      );

      this.ui.stageText.setText(
        `PRESSÃO — ETAPA ${this.stageIndex + 1} DE ${this.pressureStages.length}`
      );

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
        .setText('Aguarde o marcador entrar na zona verde.');

      this.ui.instructionText.setText(
        'PRESSIONE ESPAÇO QUANDO A PRESSÃO ESTIVER NA FAIXA VERDE'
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

      if (Phaser.Input.Keyboard.JustDown(this.confirmKey)) {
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
        this.ui.statusText
          .setColor('#8ff0ae')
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

        this.isFeedback = false;

        this.ui.statusText
          .setColor('#ffffff')
          .setText('Aguarde o marcador entrar na zona verde.');

        this.ui.instructionText.setText(
          'PRESSIONE ESPAÇO QUANDO A PRESSÃO ESTIVER NA FAIXA VERDE'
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
        .setFillStyle(0x22c55e, 0.18)
        .setStrokeStyle(4, 0x5ce08c, 1);

      this.ui.circleTarget.setVisible(true);
      this.ui.circleRing.setVisible(true);

      this.ui.stageText.setText(
        `ESTABILIZAÇÃO — ETAPA ${this.circleStageIndex + 1} DE ${this.circleStages.length}`
      );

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
      if (Phaser.Input.Keyboard.JustDown(this.confirmKey)) {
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

      // O anel desaparece e o alvo destaca o acerto.
      this.ui.circleRing.setVisible(false);

      this.ui.circleTarget
        .setFillStyle(0x22c55e, 0.42)
        .setStrokeStyle(4, 0x9bffc0, 1);

      this.ui.statusText
        .setColor('#8ff0ae')
        .setText('ESTABILIDADE AUMENTADA!');

      this.ui.instructionText.setText(
        'PREPARANDO O PRÓXIMO AJUSTE...'
      );

      // Pausa de 400 ms antes do próximo círculo.
      this.scene.time.delayedCall(400, () => {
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

      this.puzzleMisses++;

      this.ui.circleRing.setVisible(false);

      this.ui.circleTarget
        .setFillStyle(0xd94b4b, 0.20)
        .setStrokeStyle(4, 0xff9999, 1);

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

      this.scene.machinePuzzleCompleted = true;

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
        .setColor('#9bffc0')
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
