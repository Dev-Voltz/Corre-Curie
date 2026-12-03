'use strict';

// Sistema de avaliação da fase (máximo: 1000 pontos).

(function () {

    const AVALIACAO_CONFIG = {
        tempoMaximoPontos: 250,
        tempoIdealSegundos: 90,
        tempoLimiteSegundos: 360,

        pontosPorVida: 250 / 3,
        vidasMaximas: 3,

        pontosPorSlime: 125,
        totalSlimes: 2,

        pontosPorFragmento: 250 / 3,
        totalFragmentos: 3,

        notas: [
            { nota: 'S', minimo: 850 },
            { nota: 'A', minimo: 650 },
            { nota: 'B', minimo: 470 },
            { nota: 'C', minimo: 310 },
            { nota: 'D', minimo: 170 },
            { nota: 'E', minimo: 0 }
        ]
    };

    function limitar(valor, minimo, maximo) {
        return Math.max(minimo, Math.min(maximo, valor));
    }

    function calcularAvaliacao(dados, config = AVALIACAO_CONFIG) {
        const c = config;

        const fragmentos = limitar(dados.fragmentos ?? 0, 0, c.totalFragmentos);
        const vidas = limitar(dados.vidas ?? 0, 0, c.vidasMaximas);
        const slimes = limitar(dados.slimes ?? 0, 0, c.totalSlimes);
        const tempo = Math.max(0, dados.tempoSegundos ?? 0);

        const faixaTempo = c.tempoLimiteSegundos - c.tempoIdealSegundos;
        const fracaoTempo = limitar(
            (c.tempoLimiteSegundos - tempo) / faixaTempo,
            0,
            1
        );

        const detalhes = [
            { id: 'tempo', rotulo: 'Tempo', pontos: Math.round(c.tempoMaximoPontos * fracaoTempo) },
            { id: 'vidas', rotulo: 'Corações restantes', pontos: Math.round(vidas * c.pontosPorVida) },
            { id: 'slimes', rotulo: 'Slimes derrotados', pontos: Math.round(slimes * c.pontosPorSlime) },
            { id: 'pesquisa', rotulo: 'Fragmentos da pesquisa', pontos: Math.round(fragmentos * c.pontosPorFragmento) }
        ];

        const total = detalhes.reduce((soma, item) => soma + item.pontos, 0);
        const nota = c.notas.find((faixa) => total >= faixa.minimo).nota;

        return { pontos: total, nota, detalhes };
    }

    window.Avaliacao = { CONFIG: AVALIACAO_CONFIG, calcularAvaliacao };

})();