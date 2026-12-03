'use strict';

/* ============================================================
   CORRE CURIE! — SISTEMA DE PONTUAÇÃO E RANKING
   Compatível com Phaser 3.90.0

   Responsabilidades deste arquivo:
   1. Receber e normalizar os dados da partida.
   2. Calcular a pontuação e a classificação.
   3. Exibir a tela de resultado.
   4. Solicitar o nome do jogador.
   5. Salvar e exibir o Top 5 usando localStorage.

   Este arquivo não inicia o jogo e não altera PrototypeScene.
   A integração com game.js é feita separadamente.
   ============================================================ */

// ------------------------------------------------------------
// CONFIGURAÇÕES DO RANKING
// ------------------------------------------------------------

const RANKING_CONFIG = Object.freeze({
  // Pontuação máxima de cada critério.
  ENEMIES_POINTS: 350,
  COLLECTIBLES_POINTS: 350,
  LIVES_POINTS: 150,
  TIME_POINTS: 150,

  // Valores atuais do jogo.
  MAX_LIVES: 3,
  TOTAL_ENEMIES: 2,
  TOTAL_COLLECTIBLES: 3,

  // Tempo ideal para a condição especial S.
  IDEAL_TIME_MS: 120000,

  // VALOR TEMPORÁRIO DO TEMPO.
  // Enquanto o cronômetro não estiver integrado, o ranking usa 2 minutos.
  // Depois, basta enviar stats.timeMs ao abrir RankingScene.
  // O valor enviado pelo cronômetro terá prioridade sobre este padrão.
  FIXED_TIME_MS: 120000,

  // A cada minuto, são retirados 15 pontos do critério de tempo.
  TIME_POINTS_LOST_PER_MINUTE: 15,

  // Quantidade máxima de jogadores armazenados.
  TOP_LIMIT: 5,

  // Chave usada no localStorage do navegador.
  STORAGE_KEY: 'corre-curie-ranking-v1',

  // Limite do nome digitado.
  MAX_NAME_LENGTH: 16
});


// ------------------------------------------------------------
// ETAPAS 1 E 2 — NORMALIZAÇÃO E CÁLCULO DA PARTIDA
// ------------------------------------------------------------

const RankingSystem = (() => {

  // Garante que uma quantidade fique dentro dos limites permitidos.
  function normalizeCount(value, maximum) {
    const number = Number(value);

    if (!Number.isFinite(number)) {
      return 0;
    }

    return Math.max(0, Math.min(maximum, Math.floor(number)));
  }

  // Lê os dados recebidos da gameplay e aplica valores padrão.
  function normalizeStats(stats = {}) {
    const totalEnemies = Math.max(
      0,
      Math.floor(Number(stats.totalEnemies ?? RANKING_CONFIG.TOTAL_ENEMIES))
    );

    const totalCollectibles = Math.max(
      0,
      Math.floor(Number(stats.totalCollectibles ?? RANKING_CONFIG.TOTAL_COLLECTIBLES))
    );

    const maxLives = Math.max(
      0,
      Math.floor(Number(stats.maxLives ?? RANKING_CONFIG.MAX_LIVES))
    );

    const receivedTime = Number(stats.timeMs);
    const timeMs = Number.isFinite(receivedTime) && receivedTime >= 0
      ? receivedTime
      : RANKING_CONFIG.FIXED_TIME_MS;

    return {
      livesRemaining: normalizeCount(stats.livesRemaining, maxLives),
      maxLives,
      enemiesDefeated: normalizeCount(stats.enemiesDefeated, totalEnemies),
      totalEnemies,
      collectiblesCollected: normalizeCount(
        stats.collectiblesCollected,
        totalCollectibles
      ),
      totalCollectibles,
      timeMs
    };
  }

  // Calcula os pontos de cada um dos quatro critérios.
  function calculatePoints(stats) {
    const enemiesPoints = stats.totalEnemies === 0
      ? 0
      : Math.round(
          RANKING_CONFIG.ENEMIES_POINTS *
          (stats.enemiesDefeated / stats.totalEnemies)
        );

    const collectiblesPoints = stats.totalCollectibles === 0
      ? 0
      : Math.round(
          RANKING_CONFIG.COLLECTIBLES_POINTS *
          (stats.collectiblesCollected / stats.totalCollectibles)
        );

    const livesPoints = stats.maxLives === 0
      ? 0
      : Math.round(
          RANKING_CONFIG.LIVES_POINTS *
          (stats.livesRemaining / stats.maxLives)
        );

    const elapsedMinutes = stats.timeMs / 60000;
    const timePoints = Math.max(
      0,
      Math.min(
        RANKING_CONFIG.TIME_POINTS,
        Math.round(
          RANKING_CONFIG.TIME_POINTS -
          elapsedMinutes * RANKING_CONFIG.TIME_POINTS_LOST_PER_MINUTE
        )
      )
    );

    const total = Math.min(
      1000,
      enemiesPoints + collectiblesPoints + livesPoints + timePoints
    );

    return {
      enemiesPoints,
      collectiblesPoints,
      livesPoints,
      timePoints,
      total
    };
  }

  // S é uma classificação especial: exige todos os objetivos.
  function hasSpecialSGrade(stats) {
    return (
      stats.livesRemaining === stats.maxLives &&
      stats.enemiesDefeated === stats.totalEnemies &&
      stats.collectiblesCollected === stats.totalCollectibles &&
      stats.timeMs <= RANKING_CONFIG.IDEAL_TIME_MS
    );
  }

  // Classificação normal, usada quando a condição especial S não é cumprida.
  function calculateGrade(score) {
    if (score >= 800) return 'A';
    if (score >= 650) return 'B';
    if (score >= 500) return 'C';
    if (score >= 350) return 'D';
    return 'E';
  }

  // Função pública: recebe os dados da partida e devolve o resultado completo.
  function calculateResult(rawStats = {}) {
    const stats = normalizeStats(rawStats);
    const points = calculatePoints(stats);
    const grade = hasSpecialSGrade(stats)
      ? 'S'
      : calculateGrade(points.total);

    return {
      ...stats,
      ...points,
      grade
    };
  }


  // ----------------------------------------------------------
  // ETAPA 5 — LEITURA, ORDENAÇÃO E SALVAMENTO DO TOP 5
  // ----------------------------------------------------------

  // Confere se um registro salvo possui os campos esperados.
  function isValidRecord(record) {
    return (
      record &&
      typeof record.name === 'string' &&
      Number.isFinite(Number(record.score)) &&
      Number.isFinite(Number(record.timeMs)) &&
      typeof record.grade === 'string'
    );
  }

  // Lê o ranking salvo. Se o conteúdo estiver inválido, começa com lista vazia.
  function getTopScores() {
    try {
      const savedData = window.localStorage.getItem(RANKING_CONFIG.STORAGE_KEY);

      if (!savedData) {
        return [];
      }

      const parsedData = JSON.parse(savedData);

      if (!Array.isArray(parsedData)) {
        return [];
      }

      return parsedData
        .filter(isValidRecord)
        .map((record) => ({
          name: record.name.slice(0, RANKING_CONFIG.MAX_NAME_LENGTH),
          score: Math.max(0, Math.min(1000, Math.floor(Number(record.score)))),
          timeMs: Math.max(0, Number(record.timeMs)),
          grade: record.grade,
          submittedAt: Number(record.submittedAt) || 0
        }))
        .sort(compareRecords)
        .slice(0, RANKING_CONFIG.TOP_LIMIT);

    } catch (error) {
      console.warn('Não foi possível ler o ranking salvo:', error);
      return [];
    }
  }

  // Maior pontuação primeiro; em empate, menor tempo primeiro.
  function compareRecords(a, b) {
    if (b.score !== a.score) {
      return b.score - a.score;
    }

    return a.timeMs - b.timeMs;
  }

  // Insere o novo resultado somente se ele ficar entre os cinco primeiros.
  function insertScore(record) {
    const currentScores = getTopScores();

    const newRecord = {
      name: String(record.name).trim().slice(0, RANKING_CONFIG.MAX_NAME_LENGTH),
      score: Math.max(0, Math.min(1000, Math.floor(Number(record.score) || 0))),
      timeMs: Math.max(0, Number(record.timeMs) || 0),
      grade: String(record.grade || 'E'),
      submittedAt: Date.now()
    };

    const combinedScores = [...currentScores, newRecord];
    combinedScores.sort(compareRecords);

    const positionIndex = combinedScores.indexOf(newRecord);
    const qualified = positionIndex < RANKING_CONFIG.TOP_LIMIT;

    if (!qualified) {
      return {
        qualified: false,
        position: null,
        topScores: currentScores
      };
    }

    const updatedScores = combinedScores.slice(0, RANKING_CONFIG.TOP_LIMIT);

    try {
      window.localStorage.setItem(
        RANKING_CONFIG.STORAGE_KEY,
        JSON.stringify(updatedScores)
      );
    } catch (error) {
      console.error('Não foi possível salvar o ranking:', error);

      return {
        qualified: false,
        position: null,
        topScores: currentScores,
        storageError: true
      };
    }

    return {
      qualified: true,
      position: positionIndex + 1,
      topScores: updatedScores
    };
  }

  // Formata milissegundos como minutos e segundos: 02:05.
  function formatTime(timeMs) {
    const totalSeconds = Math.floor(Math.max(0, timeMs) / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;

    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  }

  return Object.freeze({
    calculateResult,
    getTopScores,
    insertScore,
    formatTime
  });

})();


// ------------------------------------------------------------
// ETAPAS 3, 4 E 6 — TELAS DE RESULTADO, NOME E TOP 5
// ------------------------------------------------------------

class RankingScene extends Phaser.Scene {

  constructor() {
    super('RankingScene');
  }

  init(data = {}) {
    this.rawStats = data.stats ?? {};
    this.result = RankingSystem.calculateResult(this.rawStats);
    this.playerName = '';
    this.nameInputHandler = null;
    this.saveResult = null;
  }

  preload() {
    // Fundo ilustrado da tela de resultado (arte-base em 960 x 540).
    if (!this.textures.exists('ranking-results-bg')) {
      this.load.image('ranking-results-bg', 'assets/ranking-results-bg.png');
    }
  }

  create() {
    this.renderResultsScreen();
    // Transição em tom quente para combinar com o pergaminho.
    this.cameras.main.fadeIn(250, 42, 25, 14);
  }

  // ----------------------------------------------------------
  // BASE VISUAL — PAINEL DE LABORATÓRIO RETRÔ
  // Todas as medidas usam a resolução lógica de 960 x 540 do jogo.
  // Os elementos são desenhados no próprio canvas do Phaser para
  // acompanhar automaticamente o Scale.FIT do projeto.
  // ----------------------------------------------------------

  clearScreen() {
    if (this.nameInputHandler && this.input.keyboard) {
      this.input.keyboard.off('keydown', this.nameInputHandler);
      this.nameInputHandler = null;
    }

    this.children.removeAll(true);
  }

  addText(x, y, content, options = {}) {
    const text = this.add.text(x, y, content, {
      fontFamily: options.fontFamily ?? '"Pixelify Sans", monospace',
      fontSize: options.fontSize ?? '18px',
      color: options.color ?? '#e7f0ed',
      fontStyle: options.fontStyle ?? 'normal',
      align: options.align ?? 'left',
      letterSpacing: options.letterSpacing ?? 0,
      stroke: options.stroke,
      strokeThickness: options.strokeThickness ?? 0,
      wordWrap: options.wordWrap
    });

    if (options.origin !== undefined) {
      text.setOrigin(options.origin);
    } else if (options.originX !== undefined || options.originY !== undefined) {
      text.setOrigin(options.originX ?? 0, options.originY ?? 0);
    }

    if (options.depth !== undefined) {
      text.setDepth(options.depth);
    }

    return text;
  }

  addPanel(x, y, width, height, fill = 0x132b39, stroke = 0x456475) {
    const panel = this.add.rectangle(x, y, width, height, fill);
    panel.setStrokeStyle(2, stroke, 1);
    return panel;
  }

  addCenteredText(x, y, content, options = {}) {
    return this.addText(x, y, content, {
      ...options,
      origin: 0.5,
      align: options.align ?? 'center'
    });
  }

  createScreenFrame(title, subtitle) {
    // Fundo externo.
    this.add.rectangle(480, 270, 960, 540, 0x07131e);

    // Grade técnica discreta no fundo.
    const grid = this.add.graphics();
    grid.lineStyle(1, 0x173044, 0.30);

    for (let x = 24; x < 960; x += 32) {
      grid.lineBetween(x, 0, x, 540);
    }
    for (let y = 20; y < 540; y += 32) {
      grid.lineBetween(0, y, 960, y);
    }

    // Molduras externas e internas.
    this.add.rectangle(480, 270, 928, 520, 0x0b1b27)
      .setStrokeStyle(2, 0x587181, 1);
    this.add.rectangle(480, 270, 910, 502, 0x102330)
      .setStrokeStyle(1, 0x29495a, 1);

    // Faixas laterais, lembrando o acabamento de um equipamento antigo.
    this.add.rectangle(43, 270, 5, 426, 0x367e83);
    this.add.rectangle(917, 270, 5, 426, 0x367e83);
    this.add.rectangle(43, 270, 2, 426, 0x9bc4b4).setAlpha(0.35);
    this.add.rectangle(917, 270, 2, 426, 0x9bc4b4).setAlpha(0.35);

    // Placa do cabeçalho.
    this.addPanel(480, 69, 864, 76, 0x0b1a25, 0x476777);
    this.add.rectangle(480, 108, 850, 2, 0xc28a50);

    // Símbolo geométrico CC.
    this.add.rectangle(91, 68, 48, 48, 0x153644)
      .setStrokeStyle(2, 0x55c5c7, 1);
    this.addCenteredText(91, 68, 'CC', {
      fontFamily: '"Silkscreen", monospace',
      fontSize: '19px',
      color: '#e5f0df',
      fontStyle: 'bold'
    });

    this.addText(132, 38, 'CORRE CURIE!  /  LABORATÓRIO DE PESQUISA', {
      fontFamily: '"Silkscreen", monospace',
      fontSize: '9px',
      color: '#82a6ad'
    });

    this.addCenteredText(510, 67, title, {
      fontSize: '29px',
      color: '#f2dfbd',
      fontStyle: 'bold'
    });

    this.addCenteredText(510, 91, subtitle, {
      fontFamily: '"Silkscreen", monospace',
      fontSize: '9px',
      color: '#8db1b6'
    });

    // Indicador decorativo de sistema ativo.
    this.add.circle(847, 65, 5, 0x8fe0a6);
    this.addText(860, 65, 'SISTEMA LOCAL', {
      fontFamily: '"Silkscreen", monospace',
      fontSize: '8px',
      color: '#a8c4b9',
      originY: 0.5
    });
    this.addText(860, 83, 'REGISTRO ATIVO', {
      fontFamily: '"Silkscreen", monospace',
      fontSize: '7px',
      color: '#66858e',
      originY: 0.5
    });

    // Pequenos parafusos nos cantos do painel.
    for (const [x, y] of [[25, 25], [935, 25], [25, 515], [935, 515]]) {
      this.add.circle(x, y, 4, 0x263d4b).setStrokeStyle(1, 0x77919a);
      this.add.rectangle(x, y, 5, 1, 0x9aadb0);
    }

    // Rodapé técnico.
    this.add.rectangle(480, 501, 850, 1, 0x355363);
    this.addText(70, 512, 'CC // TERMINAL DE DESEMPENHO', {
      fontFamily: '"Silkscreen", monospace',
      fontSize: '7px',
      color: '#63838d'
    });
    this.addText(890, 512, 'DADOS SALVOS LOCALMENTE', {
      fontFamily: '"Silkscreen", monospace',
      fontSize: '7px',
      color: '#63838d',
      originX: 1
    });
  }

  // Botão com placa, borda dupla e resposta visual ao passar o mouse.
  createButton(label, x, y, onClick, width = 240) {
    const background = this.add.rectangle(x, y, width, 44, 0x17404c)
      .setStrokeStyle(2, 0x64c9c6, 1);
    const topLine = this.add.rectangle(x, y - 19, width - 12, 2, 0xa1ded0);
    const labelText = this.addCenteredText(x, y, label, {
      fontFamily: '"Silkscreen", monospace',
      fontSize: '12px',
      color: '#eff8ed',
      fontStyle: 'bold'
    });

    background.setInteractive({ useHandCursor: true });
    background.on('pointerover', () => {
      background.setFillStyle(0x24606a);
      background.setStrokeStyle(2, 0xe0c18a, 1);
      labelText.setColor('#fff0cf');
      topLine.setFillStyle(0xf0c889);
    });
    background.on('pointerout', () => {
      background.setFillStyle(0x17404c);
      background.setStrokeStyle(2, 0x64c9c6, 1);
      labelText.setColor('#eff8ed');
      topLine.setFillStyle(0xa1ded0);
    });
    background.on('pointerdown', () => onClick());

    return { background, topLine, labelText };
  }

  addMetricCard(x, label, value, points, index) {
    const colors = [0x55c5c7, 0xc28a50, 0x8fb6a4, 0x9baccb];
    const accent = colors[index] ?? 0x55c5c7;

    this.addPanel(x, 388, 196, 88, 0x102431, 0x355665);
    this.add.rectangle(x, 346, 184, 3, accent);

    this.addCenteredText(x, 365, label, {
      fontFamily: '"Silkscreen", monospace',
      fontSize: '8px',
      color: '#8eabb2'
    });
    this.addCenteredText(x, 389, value, {
      fontSize: '21px',
      color: '#f0e4cb',
      fontStyle: 'bold'
    });
    this.addCenteredText(x, 414, `+${points} PONTOS`, {
      fontFamily: '"Silkscreen", monospace',
      fontSize: '8px',
      color: '#a6c5bd'
    });
  }

  addRankEmblem(x, y, grade) {
    const isSpecial = grade === 'S';
    const mainColor = isSpecial ? 0xe0b66f : 0x55c5c7;
    const textColor = isSpecial ? '#ffe2a6' : '#bdf0e7';

    this.add.circle(x, y, 82, 0x0c1c27).setStrokeStyle(3, 0x4c6874, 1);
    this.add.circle(x, y, 72, 0x132e3a).setStrokeStyle(2, mainColor, 1);
    this.add.circle(x, y, 62, 0x10232f).setStrokeStyle(1, 0x77929a, 0.8);

    // Marcas ao redor do emblema.
    const marks = this.add.graphics();
    marks.lineStyle(3, mainColor, 1);
    for (let i = 0; i < 8; i++) {
      const angle = (Math.PI * 2 * i) / 8;
      const inner = 68;
      const outer = 76;
      marks.lineBetween(
        x + Math.cos(angle) * inner,
        y + Math.sin(angle) * inner,
        x + Math.cos(angle) * outer,
        y + Math.sin(angle) * outer
      );
    }

    this.addCenteredText(x, y - 5, grade, {
      fontSize: '66px',
      color: textColor,
      fontStyle: 'bold',
      stroke: '#07131e',
      strokeThickness: 4
    });
    this.addCenteredText(x, y + 48, 'RANK', {
      fontFamily: '"Silkscreen", monospace',
      fontSize: '8px',
      color: '#8eabb2'
    });
  }

  getGradeDescription(grade) {
    const descriptions = {
      S: 'EXCELÊNCIA CIENTÍFICA',
      A: 'DESEMPENHO EXCEPCIONAL',
      B: 'ÓTIMO DESEMPENHO',
      C: 'BOM DESEMPENHO',
      D: 'PESQUISA INCOMPLETA',
      E: 'CONTINUE EXPERIMENTANDO'
    };
    return descriptions[grade] ?? 'RESULTADO REGISTRADO';
  }

  // ----------------------------------------------------------
  // TELA 1 — RESULTADO DA PARTIDA
  // ----------------------------------------------------------

  renderResultsScreen() {
    this.clearScreen();

    // A arte faz o papel de cenário e moldura. Os dados variáveis continuam
    // sendo textos reais do Phaser, posicionados nos espaços reservados.
    this.add.image(480, 270, 'ranking-results-bg')
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(-10);

    // Classificação dentro da medalha.
    this.addCenteredText(332, 161, this.result.grade, {
      fontFamily: '"Pixelify Sans", monospace',
      fontSize: '46px',
      color: '#ffe6ad',
      fontStyle: 'bold',
      stroke: '#4b2814',
      strokeThickness: 3
    });

    // Pontuação total. O limite de 1000 pontos cabe no quadro ilustrado.
    this.addCenteredText(592, 160, `${this.result.total} PONTOS`, {
      fontFamily: '"Pixelify Sans", monospace',
      fontSize: '27px',
      color: '#562c18',
      fontStyle: 'bold',
      stroke: '#f7d69d',
      strokeThickness: 1
    });

    // Valores dinâmicos dos quatro critérios, alinhados com os rótulos da arte.
    const metrics = [
      {
        x: 260,
        value: `${this.result.livesRemaining} / ${this.result.maxLives}`
      },
      {
        x: 409,
        value: `${this.result.enemiesDefeated} / ${this.result.totalEnemies}`
      },
      {
        x: 555,
        value: `${this.result.collectiblesCollected} / ${this.result.totalCollectibles}`
      },
      {
        x: 704,
        value: RankingSystem.formatTime(this.result.timeMs)
      }
    ];

    for (const metric of metrics) {
      this.addCenteredText(metric.x, 376, metric.value, {
        fontFamily: '"Pixelify Sans", monospace',
        fontSize: '17px',
        color: '#542b18',
        fontStyle: 'bold',
        stroke: '#f4d29a',
        strokeThickness: 1
      });
    }

    // Área de clique sobre o botão ilustrado CONTINUAR.
    const continueHitArea = this.add.rectangle(
      480, 456, 274, 54, 0xffe8bb, 0
    );
    continueHitArea.setInteractive({ useHandCursor: true });

    continueHitArea.on('pointerover', () => {
      continueHitArea.setFillStyle(0xffe8bb, 0.16);
    });

    continueHitArea.on('pointerout', () => {
      continueHitArea.setFillStyle(0xffe8bb, 0);
    });

    continueHitArea.on('pointerdown', () => {
      this.renderNameScreen();
    });
  }

  // ----------------------------------------------------------
  // TELA 2 — IDENTIFICAÇÃO DO JOGADOR
  // ----------------------------------------------------------

  renderNameScreen() {
    this.clearScreen();
    this.createScreenFrame(
      'IDENTIFICAÇÃO DO PESQUISADOR',
      'REGISTRO DE AUTORIA  //  NOVO RESULTADO'
    );

    this.addPanel(480, 282, 650, 270, 0x122b39, 0x587786);
    this.add.rectangle(480, 150, 634, 3, 0xc28a50);

    // Pequeno símbolo de laboratório à esquerda do campo.
    this.add.circle(238, 277, 58, 0x0c1e29).setStrokeStyle(2, 0x4f7880);
    this.add.circle(238, 277, 46, 0x153846).setStrokeStyle(2, 0x55c5c7);
    this.add.circle(238, 277, 8, 0xd4b477);
    const atom = this.add.graphics();
    atom.lineStyle(2, 0x9bcac0, 0.9);
    atom.strokeEllipse(238, 277, 70, 26);
    atom.strokeEllipse(238, 277, 26, 70);
    atom.strokeEllipse(238, 277, 58, 45);

    this.addCenteredText(565, 190, 'DIGITE SEU NOME PARA REGISTRAR A PONTUAÇÃO', {
      fontFamily: '"Silkscreen", monospace',
      fontSize: '9px',
      color: '#a8c4c3'
    });

    this.addPanel(565, 278, 480, 74, 0x091923, 0x55aeb0);
    this.add.rectangle(565, 242, 464, 2, 0x6b8b8f);

    this.nameDisplay = this.addCenteredText(565, 276, 'SEU NOME', {
      fontSize: '30px',
      color: '#f1d39a',
      fontStyle: 'bold'
    });

    this.nameCounter = this.addCenteredText(
      565,
      329,
      `0/${RANKING_CONFIG.MAX_NAME_LENGTH}`,
      {
        fontFamily: '"Silkscreen", monospace',
        fontSize: '8px',
        color: '#7698a0'
      }
    );

    this.nameMessage = this.addCenteredText(565, 374, 'USE O TECLADO PARA DIGITAR', {
      fontFamily: '"Silkscreen", monospace',
      fontSize: '8px',
      color: '#91b5b5'
    });

    this.addCenteredText(565, 405, 'ENTER PARA ENVIAR  //  BACKSPACE PARA APAGAR', {
      fontFamily: '"Silkscreen", monospace',
      fontSize: '7px',
      color: '#668690'
    });

    this.createButton('REGISTRAR RESULTADO', 565, 457, () => {
      this.submitPlayerName();
    }, 300);

    this.nameInputHandler = (event) => {
      this.handleNameInput(event);
    };

    this.input.keyboard.on('keydown', this.nameInputHandler);

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      if (this.nameInputHandler && this.input.keyboard) {
        this.input.keyboard.off('keydown', this.nameInputHandler);
        this.nameInputHandler = null;
      }
    });
  }

  // Trata letras, números, espaço, hífen, sublinhado e backspace.
  handleNameInput(event) {
    if (event.key === 'Enter') {
      event.preventDefault();
      this.submitPlayerName();
      return;
    }

    if (event.key === 'Backspace') {
      event.preventDefault();
      this.playerName = this.playerName.slice(0, -1);
      this.updateNameDisplay();
      return;
    }

    // Ignora teclas de controle e caracteres que não sejam letras/números.
    if (
      event.key.length === 1 &&
      /^[\p{L}\p{N} _-]$/u.test(event.key) &&
      this.playerName.length < RANKING_CONFIG.MAX_NAME_LENGTH
    ) {
      this.playerName += event.key;
      this.updateNameDisplay();
    }
  }

  updateNameDisplay() {
    this.nameDisplay.setText(this.playerName || 'SEU NOME');
    this.nameCounter.setText(
      `${this.playerName.length}/${RANKING_CONFIG.MAX_NAME_LENGTH}`
    );
  }

  // ----------------------------------------------------------
  // SALVAMENTO DO RESULTADO
  // ----------------------------------------------------------

  submitPlayerName() {
    const cleanName = this.playerName.trim().replace(/\s+/g, ' ');

    if (!cleanName) {
      this.nameMessage.setText('DIGITE UM NOME ANTES DE ENVIAR');
      this.nameMessage.setColor('#ff9b83');
      return;
    }

    this.saveResult = RankingSystem.insertScore({
      name: cleanName,
      score: this.result.total,
      timeMs: this.result.timeMs,
      grade: this.result.grade
    });

    this.renderLeaderboardScreen();
  }

  // ----------------------------------------------------------
  // TELA 3 — CLASSIFICAÇÃO TOP 5
  // ----------------------------------------------------------

  renderLeaderboardScreen() {
    this.clearScreen();
    this.createScreenFrame(
      'QUADRO DE HONRA',
      'TOP 5  //  MELHORES RESULTADOS DESTE COMPUTADOR'
    );

    const topScores = this.saveResult?.topScores ?? RankingSystem.getTopScores();

    // Faixa de retorno após o envio do nome.
    let statusText;
    let statusColor;

    if (this.saveResult?.storageError) {
      statusText = 'ERRO: NAO FOI POSSIVEL SALVAR NO NAVEGADOR';
      statusColor = '#ff9b83';
    } else if (this.saveResult?.qualified) {
      statusText = `RESULTADO REGISTRADO  //  VOCE ALCANCOU A POSICAO ${this.saveResult.position}º`;
      statusColor = '#f1d39a';
    } else {
      statusText = 'RESULTADO FORA DO TOP 5  //  CONTINUE PESQUISANDO';
      statusColor = '#a9c5c4';
    }

    this.addPanel(480, 143, 790, 42, 0x172f3b, 0x526f79);
    this.addCenteredText(480, 143, statusText, {
      fontFamily: '"Silkscreen", monospace',
      fontSize: '8px',
      color: statusColor
    });

    // Moldura da tabela.
    this.addPanel(480, 317, 820, 278, 0x0d202c, 0x496674);
    this.add.rectangle(480, 188, 804, 2, 0xc28a50);

    const columns = {
      position: 105,
      player: 185,
      grade: 585,
      score: 705,
      time: 825
    };

    const headingStyle = {
      fontFamily: '"Silkscreen", monospace',
      fontSize: '8px',
      color: '#77bfc0'
    };

    this.addText(columns.position, 207, 'POS.', headingStyle);
    this.addText(columns.player, 207, 'PESQUISADOR', headingStyle);
    this.addCenteredText(columns.grade, 207, 'CLASSE', headingStyle);
    this.addCenteredText(columns.score, 207, 'PONTOS', headingStyle);
    this.addCenteredText(columns.time, 207, 'TEMPO', headingStyle);

    const podiumColors = [0xe0b66f, 0xb4c5c9, 0xc58c68];

    for (let i = 0; i < RANKING_CONFIG.TOP_LIMIT; i++) {
      const record = topScores[i];
      const y = 244 + i * 43;
      const isCurrentPlayer = !!(
        record &&
        this.saveResult?.qualified &&
        this.saveResult.position === i + 1
      );
      const rowFill = isCurrentPlayer
        ? 0x25444a
        : (i % 2 === 0 ? 0x142d39 : 0x102632);
      const rowStroke = isCurrentPlayer ? 0xd0b174 : 0x294957;

      this.add.rectangle(480, y, 790, 36, rowFill)
        .setStrokeStyle(isCurrentPlayer ? 2 : 1, rowStroke, 1);

      if (i < 3) {
        this.add.circle(columns.position + 10, y, 12, podiumColors[i])
          .setStrokeStyle(1, 0xf0dfbd, 0.9);
        this.addCenteredText(columns.position + 10, y, String(i + 1), {
          fontFamily: '"Silkscreen", monospace',
          fontSize: '8px',
          color: '#14232b',
          fontStyle: 'bold'
        });
      } else {
        this.addCenteredText(columns.position + 10, y, String(i + 1), {
          fontFamily: '"Silkscreen", monospace',
          fontSize: '10px',
          color: '#a7c0c1'
        });
      }

      this.addText(columns.player, y, record ? record.name : 'AGUARDANDO REGISTRO', {
        fontSize: '16px',
        color: record ? '#f0e5d0' : '#647f88',
        originY: 0.5
      });

      this.addCenteredText(columns.grade, y, record ? record.grade : '—', {
        fontSize: '16px',
        color: record
          ? (record.grade === 'S' ? '#f1d39a' : '#9edbd0')
          : '#647f88',
        fontStyle: 'bold'
      });

      this.addCenteredText(columns.score, y, record ? String(record.score) : '—', {
        fontFamily: '"Silkscreen", monospace',
        fontSize: '10px',
        color: record ? '#e4d6bb' : '#647f88'
      });

      this.addCenteredText(
        columns.time,
        y,
        record ? RankingSystem.formatTime(record.timeMs) : '—',
        {
          fontFamily: '"Silkscreen", monospace',
          fontSize: '9px',
          color: record ? '#a9c4c1' : '#647f88'
        }
      );
    }

    this.createButton('VOLTAR AO MENU', 480, 479, () => {
      this.scene.start('IntroScene');
    }, 270);
  }

}

// Disponibiliza o sistema e a cena para game.js.
window.RankingSystem = RankingSystem;
window.RankingScene = RankingScene;