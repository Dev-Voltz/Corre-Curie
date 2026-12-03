'use strict';

// Sistema de ranking local (salvo no localStorage do navegador).
// Carregue este arquivo depois do avaliacao.js e antes do game.js.

(function () {

    const RANKING_CONFIG = {
        chave: 'marie_ranking_v1',   // nome em que o ranking fica guardado
        maxEntradas: 5,               // tamanho do Top
        tamanhoMaxNome: 10,
        nomePadrao: 'MARIE'
    };

    // Limpa o nome digitado: maiúsculas, sem espaços nas pontas, até 10 letras
    function limparNome(nome) {
        const limpo = String(nome ?? '')
            .trim()
            .toUpperCase()
            .slice(0, RANKING_CONFIG.tamanhoMaxNome);

        return limpo || RANKING_CONFIG.nomePadrao;
    }

    // Lê o ranking salvo. Se não existir ou estiver corrompido, devolve lista vazia.
    function carregar() {
        try {
            const texto = localStorage.getItem(RANKING_CONFIG.chave);
            if (!texto) {
                return [];
            }

            const lista = JSON.parse(texto);
            if (!Array.isArray(lista)) {
                return [];
            }

            return lista.filter((e) =>
                e && typeof e.nome === 'string' && typeof e.pontos === 'number'
            );
        } catch (erro) {
            console.warn('Ranking: não foi possível ler os dados.', erro);
            return [];
        }
    }

    function salvar(lista) {
        try {
            localStorage.setItem(RANKING_CONFIG.chave, JSON.stringify(lista));
            return true;
        } catch (erro) {
            console.warn('Ranking: não foi possível salvar.', erro);
            return false;
        }
    }

    // Ordena: mais pontos primeiro; empate = menor tempo; depois quem chegou antes
    function ordenar(lista) {
        return lista
            .slice()
            .sort((a, b) =>
                b.pontos - a.pontos ||
                (a.tempo ?? Infinity) - (b.tempo ?? Infinity) ||
                a.data - b.data
            );
    }

    // Esta pontuação entraria no Top 5?
    function qualifica(pontos, tempo) {
        const teste = { pontos: Math.round(pontos), tempo: tempo, data: Date.now() };
        const lista = ordenar([...carregar(), teste])
            .slice(0, RANKING_CONFIG.maxEntradas);

        return lista.includes(teste);
    }

    // Adiciona uma entrada e devolve { posicao, lista }
    function adicionar(nome, pontos, nota, tempo) {
        const entrada = {
            nome: limparNome(nome),
            pontos: Math.round(pontos),
            nota: nota,
            tempo: Math.round(tempo),   // segundos
            data: Date.now()
        };

        const lista = ordenar([...carregar(), entrada])
            .slice(0, RANKING_CONFIG.maxEntradas);

        salvar(lista);

        const indice = lista.indexOf(entrada);

        return {
            posicao: indice >= 0 ? indice + 1 : null,
            lista: lista
        };
    }

    // 102 segundos -> "01:42"
    function formatarTempo(segundos) {
        const total = Math.max(0, Math.round(segundos ?? 0));
        const min = String(Math.floor(total / 60)).padStart(2, '0');
        const seg = String(total % 60).padStart(2, '0');
        return `${min}:${seg}`;
    }

    function limpar() {
        try {
            localStorage.removeItem(RANKING_CONFIG.chave);
        } catch (erro) {
            console.warn('Ranking: não foi possível limpar.', erro);
        }
    }

    window.Ranking = {
        CONFIG: RANKING_CONFIG,
        carregar,
        qualifica,
        adicionar,
        limparNome,
        formatarTempo,
        limpar
    };

})();