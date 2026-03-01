export const STORAGE_KEYS = {
    GENERATED_GAMES: 'lotofacil_generated_games',
    RECOMMENDED_GAMES: 'lotofacil_recommended_games',
    LATEST_RECOMMENDED_DATE: 'lotofacil_latest_recommended_date'
};

// --- Storage Utilities ---

export const saveGamesToStorage = (key, games) => {
    localStorage.setItem(key, JSON.stringify(games));
};

export const loadGamesFromStorage = (key) => {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : [];
};

export const clearGamesFromStorage = (key) => {
    localStorage.removeItem(key);
};


// --- Conferência de Acertos ---

/**
 * Compara um jogo (array de 15 números) com o sorteio oficial e retorna os acertos.
 * @param {Array<string>} game - Ex: ['01', '02', ...]
 * @param {Array<string>} result - Ex: ['01', '02', ...] do sorteio oficial
 * @returns {number} quantidade de acertos
 */
export const checkHits = (game, result) => {
    if (!game || !result) return 0;
    const resultSet = new Set(result);
    let hits = 0;
    game.forEach(num => {
        if (resultSet.has(num)) hits++;
    });
    return hits;
};

// --- Geração Inteligente para Palpites Recomendados ---

import { analyzeGame } from './analysis';

/**
 * Analisa as tendências estatísticas dos últimos sorteios.
 * @param {Array} pastDraws - Array dos últimos resultados (ex: 10 últimos)
 */
export const analyzeTrends = (pastDraws) => {
    const stats = {};
    for (let i = 1; i <= 25; i++) {
        const num = i.toString().padStart(2, '0');
        stats[num] = { frequency: 0, currentStreak: 0 };
    }

    if (!pastDraws || pastDraws.length === 0) return stats;

    // Calcula a Frequência
    pastDraws.forEach(draw => {
        if (!draw.dezenas) return;
        draw.dezenas.forEach(num => {
            if (stats[num]) stats[num].frequency++;
        });
    });

    // Calcula as Sequências (Streak)
    for (let i = 1; i <= 25; i++) {
        const num = i.toString().padStart(2, '0');
        let streak = 0;
        const isPresentInLatest = pastDraws[0].dezenas && pastDraws[0].dezenas.includes(num);

        for (let j = 0; j < pastDraws.length; j++) {
            const draw = pastDraws[j];
            if (!draw.dezenas) continue;
            const hasNum = draw.dezenas.includes(num);

            if (isPresentInLatest) {
                if (hasNum) streak++; else break;
            } else {
                if (!hasNum) streak--; else break; // Sequência negativa (ausências)
            }
        }
        stats[num].currentStreak = streak;
    }

    return stats;
};

/**
 * Gera os jogos recomendados da plataforma, com base no histórico de sorteios.
 * Realiza análise criteriosa de tendências (falhas e repetições em série).
 */
export const generatePremiumGames = (pastDraws, count = 10) => {
    const games = [];
    if (!pastDraws || pastDraws.length === 0) return games;

    const latestResultNumbers = pastDraws[0].dezenas || [];
    const trends = analyzeTrends(pastDraws);

    // Classifica as dezenas
    const sortedByFreq = Object.keys(trends).sort((a, b) => trends[b].frequency - trends[a].frequency);
    const hotNumbers = sortedByFreq.slice(0, 10);
    const mediumNumbers = sortedByFreq.slice(10, 18);
    const coldNumbers = sortedByFreq.slice(18, 25);

    const pool = Array.from({ length: 25 }, (_, i) => (i + 1).toString().padStart(2, '0'));

    let id = 1;
    let attempts = 0;
    while (games.length < count && attempts < 20000) {
        attempts++;
        const shuffled = [...pool].sort(() => 0.5 - Math.random());
        const currentGame = shuffled.slice(0, 15).sort((a, b) => parseInt(a) - parseInt(b));

        const stats = analyzeGame(currentGame);

        // Criterioso: Repetidas do concurso anterior
        const repetidas = checkHits(currentGame, latestResultNumbers);

        let hotCount = 0;
        let mediumCount = 0;
        let coldCount = 0;
        let highFailureRiskCount = 0; // Sequência >= 4 (tendência a falhar)
        let highHitChanceCount = 0;   // Sequência <= -4 (tendência a sair)

        currentGame.forEach(num => {
            if (hotNumbers.includes(num)) hotCount++;
            if (mediumNumbers.includes(num)) mediumCount++;
            if (coldNumbers.includes(num)) coldCount++;

            if (trends[num].currentStreak >= 4) highFailureRiskCount++;
            if (trends[num].currentStreak <= -4) highHitChanceCount++;
        });

        // Regras Premium Rigidas e Estatísticas (Comportamento de dezenas)
        if (
            stats.sum >= 180 && stats.sum <= 220 &&
            stats.odd >= 6 && stats.odd <= 9 &&
            stats.primes >= 4 && stats.primes <= 6 &&
            stats.fibonacci >= 3 && stats.fibonacci <= 5 &&
            stats.frame >= 8 && stats.frame <= 11 &&
            repetidas >= 8 && repetidas <= 10 &&
            hotCount >= 5 && hotCount <= 8 &&         // Mistura das quentes
            coldCount >= 2 && coldCount <= 4 &&       // Traz de volta as atrasadas/frias
            highFailureRiskCount <= 2                 // Limita fortemente as dezenas que já saíram muito em sequência e logo vão falhar
        ) {
            games.push({
                id: id++,
                numeros: currentGame,
                soma: stats.sum,
                impares: stats.odd,
                pares: stats.even,
                primos: stats.primes,
                fibonacci: stats.fibonacci,
                moldura: stats.frame,
                centro: stats.center,
                repetidos_3618: repetidas, // Nome antigo mantido por compatibilidade de exibição
                validacao: `🔥 ${hotCount} Quentes | ❄️ ${coldCount} Frias | Evitou falhas repetitivas.`
            });
        }
    }

    return games;
};
