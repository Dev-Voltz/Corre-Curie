
'use strict';

// Sistema independente da máquina final e do puzzle de Quick Time Event.
// Carregue este arquivo depois do Phaser e antes de game.js.

(function () {
  class MachineSystem {
    constructor(scene, options = {}) {
      this.scene = scene;

      // Configurações da máquina no cenário.
      this.config = {
        x: options.x ?? 3750,
        y: options.y ?? 434,
        interactionRange: options.interactionRange ?? 110,
        interactionVerticalRange: options.interactionVerticalRange ?? 95
      };

      // Estados principais.
      this.isPuzzleOpen = false;
      this.isCompleted = false;
      this.isFeedback = false;
      this.stageIndex = 0;

      // Configurações do medidor do QTE.
      this.barLeft = -250;
      this.barRight = 250;
      this.barY = 28;
      this.markerX = this.barLeft;
      this.markerDirection = 1;
      this.markerSpeed = 0;
      this.targetCenter = 0;
      this.targetWidth = 0;

    // Três etapas com dificuldade crescente.
    this.stages = [
    {
        name: 'CALIBRAR O EQUIPAMENTO',
        description: 'Ajuste o medidor para iniciar a análise.',
        speed: 400,
        targetWidth: 100
    },
    {
        name: 'ESTABILIZAR A AMOSTRA',
        description: 'Mantenha o processo dentro da faixa ideal.',
        speed: 480,
        targetWidth: 70
    },
    {
        name: 'CONCLUIR A ANÁLISE',
        description: 'Faça o último ajuste para finalizar a operação.',
        speed: 560,
        targetWidth: 50
    }
    ];

      // A tecla Espaço é compartilhada com o pulo da cena principal.
      // game.js suspenderá a leitura dos controles do jogador enquanto o puzzle estiver aberto.
      this.interactKey = this.scene.input.keyboard.addKey(
        Phaser.Input.Keyboard.KeyCodes.E
      );

      this.confirmKey = this.scene.input.keyboard.addKey(
        Phaser.Input.Keyboard.KeyCodes.SPACE
      );

      this.createMachineTexture();
      this.createMachineObjects();
    }

    // Permite que game.js saiba quando deve suspender os controles de Marie.
    get blocksPlayerControls() {
      return this.isPuzzleOpen || this.isCompleted;
    }

    // CRIAÇÃO DA TEXTURA PROVISÓRIA DA MÁQUINA.
    createMachineTexture() {
      const textureKey = 'machine-placeholder';

      // Evita registrar novamente a textura caso a cena seja reiniciada.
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

    // CRIAÇÃO DOS OBJETOS DA MÁQUINA.
    createMachineObjects() {
      // Imagem decorativa: a máquina não precisa de corpo físico.
      this.machine = this.scene.add.image(
        this.config.x,
        this.config.y,
        'machine-placeholder'
      );

      this.machine.setDepth(2);

      // Indicação exibida quando Marie pode interagir.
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

    // ATUALIZAÇÃO DO SISTEMA.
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

    // ABRIR O PUZZLE.
    openPuzzle() {
      if (this.isPuzzleOpen || this.isCompleted) {
        return;
      }

      this.isPuzzleOpen = true;
      this.interactionPrompt.setVisible(false);

      // Para Marie enquanto o jogador utiliza o painel.
      const body = this.scene.player.body;

      body.stop();
      body.setAllowGravity(false);

      this.createPuzzleInterface();
      this.startStage();
    }

    // CRIAÇÃO DA INTERFACE DO PUZZLE.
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
        0,
        0,
        width,
        height,
        0x06131d,
        0.84
      );

      // Painel principal.
      const panel = this.scene.add.rectangle(
        0,
        0,
        720,
        390,
        0x142b3b,
        1
      );

      panel.setStrokeStyle(4, 0x67c993, 1);

      // Título.
      const titleText = this.scene.add.text(
        0,
        -158,
        'OPERAÇÃO: ANÁLISE DO RÁDIO',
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
        0,
        -119,
        'Estabilize o equipamento para concluir a análise da amostra.',
        {
          fontFamily: 'Arial, Helvetica, sans-serif',
          fontSize: '16px',
          color: '#d5e1e8',
          align: 'center'
        }
      ).setOrigin(0.5);

      // Identificação da etapa.
      const stageText = this.scene.add.text(
        0,
        -68,
        '',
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
        0,
        -35,
        '',
        {
          fontFamily: 'Arial, Helvetica, sans-serif',
          fontSize: '15px',
          color: '#ffffff',
          align: 'center'
        }
      ).setOrigin(0.5);

      // Barra do medidor.
      const barBackground = this.scene.add.rectangle(
        0,
        this.barY,
        520,
        30,
        0x07131d,
        1
      );

      barBackground.setStrokeStyle(2, 0x78909c, 1);

      // Zona de acerto.
      const targetZone = this.scene.add.rectangle(
        0,
        this.barY,
        120,
        24,
        0x26a65b,
        1
      );

      targetZone.setStrokeStyle(2, 0x9bffc0, 1);

      // Marcador móvel.
      const marker = this.scene.add.rectangle(
        this.barLeft,
        this.barY,
        8,
        42,
        0xffffff,
        1
      );

      // Mensagem de estado.
      const statusText = this.scene.add.text(
        0,
        91,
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
        0,
        145,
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
        statusText,
        instructionText
      ]);
    }

    // INICIAR UMA ETAPA DO PUZZLE.
    startStage() {
      const stage = this.stages[this.stageIndex];

      this.markerX = this.barLeft;
      this.markerDirection = 1;
      this.markerSpeed = stage.speed;
      this.targetWidth = stage.targetWidth;

      // A zona de acerto muda de posição em cada etapa.
      this.targetCenter = Phaser.Math.Between(-155, 155);

      this.ui.stageText.setText(
        `ETAPA ${this.stageIndex + 1} DE ${this.stages.length}`
      );

      this.ui.taskText.setText(stage.name);
      this.ui.descriptionText.setText(stage.description);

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

      this.ui.marker.setVisible(true);
      this.ui.barBackground.setVisible(true);
      this.ui.targetZone.setVisible(true);

      this.ui.statusText
        .setColor('#ffffff')
        .setText('Aguarde o marcador entrar na zona verde.');

      this.ui.instructionText.setText(
        'PRESSIONE ESPAÇO NO MOMENTO CERTO'
      );

      this.isFeedback = false;
    }

    // ATUALIZAÇÃO DO PUZZLE.
    updatePuzzle(delta) {
      if (this.isFeedback || this.isCompleted) {
        return;
      }

      // Movimento de ida e volta do marcador.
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
        this.evaluateAttempt();
      }
    }

    // AVALIAR A TENTATIVA DO JOGADOR.
    evaluateAttempt() {
      const distanceFromTarget = Math.abs(
        this.markerX - this.targetCenter
      );

      const isSuccessful =
        distanceFromTarget <= this.targetWidth / 2;

      this.isFeedback = true;

      if (isSuccessful) {
        this.ui.statusText
          .setColor('#8ff0ae')
          .setText('ACERTO! Etapa concluída.');

        this.ui.instructionText.setText(
          'PREPARANDO A PRÓXIMA ETAPA...'
        );

        this.scene.time.delayedCall(750, () => {
          this.stageIndex++;

          if (this.stageIndex >= this.stages.length) {
            this.showVictory();
          } else {
            this.startStage();
          }
        });

        return;
      }

      // O erro não causa dano: o jogador tenta novamente a mesma etapa.
      this.ui.statusText
        .setColor('#ffb4a8')
        .setText('FORA DA ZONA! Tente novamente.');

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
          'PRESSIONE ESPAÇO NO MOMENTO CERTO'
        );
      });
    }

    // CONCLUSÃO DA FASE.
    showVictory() {
      this.isCompleted = true;
      this.scene.machinePuzzleCompleted = true;

      this.ui.titleText.setText('FASE CONCLUÍDA!');

      this.ui.descriptionText.setText(
        'A simulação da análise da amostra de rádio foi concluída.'
      );

      this.ui.stageText.setText('OPERAÇÃO CONCLUÍDA');

      this.ui.taskText.setText(
        'Marie Curie concluiu o desafio científico!'
      );

      this.ui.barBackground.setVisible(false);
      this.ui.targetZone.setVisible(false);
      this.ui.marker.setVisible(false);

      this.ui.statusText
        .setColor('#9bffc0')
        .setText('PARABÉNS! Você concluiu a fase.');

      this.ui.instructionText.setText('');

      console.log(
        'Fase concluída: puzzle da máquina resolvido.'
      );
    }
  }

  // Exposição explícita para que game.js possa instanciar o sistema.
  window.MachineSystem = MachineSystem;

})();
