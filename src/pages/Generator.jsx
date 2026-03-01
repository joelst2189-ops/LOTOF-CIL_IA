import React, { useState, useEffect } from 'react';
import { analyzeGame } from '../utils/analysis';
import { analyzeTrends, STORAGE_KEYS, saveGamesToStorage, loadGamesFromStorage, checkHits } from '../utils/gameUtils';
import { getAllResults } from '../services/api';
import Ball from '../components/Ball';
import './Generator.css';

const Generator = () => {
    const [fixedNumbers, setFixedNumbers] = useState([]);
    const [excludedNumbers, setExcludedNumbers] = useState([]);
    const [generatedGames, setGeneratedGames] = useState([]);
    const [gameCount, setGameCount] = useState(1);
    const [message, setMessage] = useState(null); // { text: '', type: 'success' | 'error' | 'warning' | 'info' }
    const [resultadoAtual, setResultadoAtual] = useState(null);
    const [pastDraws, setPastDraws] = useState([]);

    useEffect(() => {
        const loadInitialData = async () => {
            const all = await getAllResults();
            const top10 = all.slice(0, 10);
            setPastDraws(top10);
            if (top10.length > 0) setResultadoAtual(top10[0]);

            const savedGames = loadGamesFromStorage(STORAGE_KEYS.GENERATED_GAMES);
            if (savedGames && savedGames.length > 0) {
                setGeneratedGames(savedGames);
            }
        };

        loadInitialData();
    }, []);

    const showMessage = (text, type = 'info') => {
        setMessage({ text, type });
        setTimeout(() => setMessage(null), 3000);
    };

    const toggleNumber = (num, type) => {
        const numStr = num.toString().padStart(2, '0');
        if (type === 'fixed') {
            if (excludedNumbers.includes(numStr)) return; // Can't fix if excluded
            if (fixedNumbers.includes(numStr)) {
                setFixedNumbers(fixedNumbers.filter(n => n !== numStr));
            } else if (fixedNumbers.length < 15) {
                setFixedNumbers([...fixedNumbers, numStr]);
            } else {
                showMessage("Máximo de 15 números fixos atingido!", "error");
            }
        } else if (type === 'excluded') {
            if (fixedNumbers.includes(numStr)) return; // Can't exclude if fixed
            if (excludedNumbers.includes(numStr)) {
                setExcludedNumbers(excludedNumbers.filter(n => n !== numStr));
            } else {
                setExcludedNumbers([...excludedNumbers, numStr]);
            }
        }
    };

    const generateGames = () => {
        const games = [];
        const pool = Array.from({ length: 25 }, (_, i) => (i + 1).toString().padStart(2, '0'))
            .filter(n => !excludedNumbers.includes(n) && !fixedNumbers.includes(n));

        for (let i = 0; i < gameCount; i++) {
            let currentGame = [...fixedNumbers];
            const needed = 15 - currentGame.length;

            if (needed > pool.length) {
                showMessage("Não é possível gerar jogos com essas restrições.", "error");
                return;
            }

            // Shuffle pool
            const shuffled = [...pool].sort(() => 0.5 - Math.random());
            currentGame = [...currentGame, ...shuffled.slice(0, needed)];

            games.push(currentGame.sort((a, b) => parseInt(a) - parseInt(b)));
        }

        const newGamesList = [...generatedGames, ...games];
        setGeneratedGames(newGamesList);
        saveGamesToStorage(STORAGE_KEYS.GENERATED_GAMES, newGamesList);
        showMessage(`${games.length} jogos gerados com sucesso!`, "success");
    };

    const generateSmartGames = () => {
        const games = [];
        const pool = Array.from({ length: 25 }, (_, i) => (i + 1).toString().padStart(2, '0'))
            .filter(n => !excludedNumbers.includes(n) && !fixedNumbers.includes(n));

        const trends = analyzeTrends(pastDraws);
        const sortedByFreq = Object.keys(trends).sort((a, b) => trends[b].frequency - trends[a].frequency);
        const hotNumbers = sortedByFreq.slice(0, 10);
        const coldNumbers = sortedByFreq.slice(18, 25);

        let attempts = 0;
        // Try to generate up to requested count or until timeout (attempts)
        while (games.length < gameCount && attempts < 20000) {
            attempts++;
            let currentGame = [...fixedNumbers];
            const needed = 15 - currentGame.length;

            if (needed > pool.length) {
                showMessage("Restrições impossíveis ou pool insuficiente.", "error");
                return;
            }

            const shuffled = [...pool].sort(() => 0.5 - Math.random());
            currentGame = [...currentGame, ...shuffled.slice(0, needed)];
            currentGame.sort((a, b) => parseInt(a) - parseInt(b));

            // Validate patterns
            const stats = analyzeGame(currentGame);

            let hotCount = 0;
            let coldCount = 0;
            let highFailureRiskCount = 0; // Sequência >= 4 (tendência a falhar)

            currentGame.forEach(num => {
                if (hotNumbers.includes(num)) hotCount++;
                if (coldNumbers.includes(num)) coldCount++;
                if (trends[num] && trends[num].currentStreak >= 4) highFailureRiskCount++;
            });

            // Criteria based on deep statistical trends + common averages
            // Sum: 180-220, Odd: 6-9, Primes: 4-6, Frame: 8-11
            if (
                stats.sum >= 175 && stats.sum <= 225 &&
                stats.odd >= 6 && stats.odd <= 9 &&
                stats.primes >= 4 && stats.primes <= 6 &&
                stats.frame >= 8 && stats.frame <= 11 &&
                highFailureRiskCount <= 3 && // Limita apostar em números com grande chance de falha
                (fixedNumbers.length > 0 || (hotCount >= 4 && coldCount >= 1)) // Força uma estatística boa se não houver fixos
            ) {
                games.push(currentGame);
            }
        }

        if (games.length === 0) {
            showMessage(`Não foi possível gerar jogos equilibrados com essas restrições. Tente relaxar as regras.`, "error");
        } else if (games.length < gameCount) {
            showMessage(`Gerados apenas ${games.length} jogos equilibrados após muitas tentativas.`, "warning");
        } else {
            showMessage(`${games.length} jogos inteligentes gerados!`, "success");
        }

        const newGamesList = [...generatedGames, ...games];
        setGeneratedGames(newGamesList);
        saveGamesToStorage(STORAGE_KEYS.GENERATED_GAMES, newGamesList);
    };

    const clearGames = () => {
        const confirm = window.confirm("Certeza que deseja limpar todos os seus jogos gerados?");
        if (confirm) {
            setGeneratedGames([]);
            localStorage.removeItem(STORAGE_KEYS.GENERATED_GAMES);
            showMessage("Lista de jogos limpa.", "info");
        }
    };

    const deleteGame = (indexToRemove) => {
        const confirm = window.confirm("Excluir este jogo?");
        if (confirm) {
            const newGamesList = generatedGames.filter((_, idx) => idx !== indexToRemove);
            setGeneratedGames(newGamesList);
            saveGamesToStorage(STORAGE_KEYS.GENERATED_GAMES, newGamesList);
        }
    };

    return (
        <div className="generator-page">
            {message && (
                <div className={`message-toast ${message.type}`}>
                    {message.text}
                </div>
            )}
            <header className="page-header">
                <h1>Gerador de Jogos</h1>
                <p>Crie seus palpites com inteligência.</p>
            </header>

            <div className="generator-container">
                <section className="selection-area">
                    <div className="legend">
                        <span className="legend-item fixed">Fixo (Clique)</span>
                        <span className="legend-item excluded">Excluído (Ctrl + Clique)</span>
                    </div>

                    <div className="number-grid">
                        {Array.from({ length: 25 }, (_, i) => i + 1).map(n => {
                            const numStr = n.toString().padStart(2, '0');
                            let status = '';
                            if (fixedNumbers.includes(numStr)) status = 'fixed';
                            if (excludedNumbers.includes(numStr)) status = 'excluded';

                            return (
                                <div
                                    key={n}
                                    className={`selector-ball ${status}`}
                                    onClick={(e) => toggleNumber(n, e.ctrlKey ? 'excluded' : 'fixed')}
                                >
                                    {numStr}
                                </div>
                            );
                        })}
                    </div>
                </section>

                <section className="controls-area">
                    <div className="control-group">
                        <label>Quantidade de Jogos:</label>
                        <input
                            type="number"
                            min="1"
                            max="50"
                            value={gameCount}
                            onChange={(e) => setGameCount(parseInt(e.target.value))}
                        />
                    </div>
                    <button className="btn-generate" onClick={generateGames}>
                        GERAR JOGOS
                    </button>
                    <button className="btn-generate smart" onClick={generateSmartGames}>
                        GERAR COM PADRÕES
                    </button>
                    {generatedGames.length > 0 && (
                        <button className="btn-generate clear" onClick={clearGames} style={{ marginTop: '10px', backgroundColor: '#e74c3c' }}>
                            LIMPAR LISTA
                        </button>
                    )}
                </section>

                {generatedGames.length > 0 && (
                    <section className="results-area">
                        <h2>Jogos Gerados</h2>
                        <div className="games-list">
                            {generatedGames.map((game, index) => (
                                <div key={index} className="game-row">
                                    <span className="game-index">#{index + 1}</span>
                                    <div className="game-balls">
                                        {game.map(num => (
                                            <Ball key={num} number={num} isActive={fixedNumbers.includes(num)} />
                                        ))}
                                    </div>
                                    <div className="game-actions-row">
                                        {resultadoAtual && resultadoAtual.dezenas && (
                                            <span className={`badge-acertos hits-${checkHits(game, resultadoAtual.dezenas)}`}>
                                                {checkHits(game, resultadoAtual.dezenas)} pontos (Ref. #{resultadoAtual.numero})
                                            </span>
                                        )}
                                        <button className="btn-excluir-mini" onClick={() => deleteGame(index)} title="Excluir Jogada">
                                            🗑️
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>
                )}
            </div>
        </div>
    );
};

export default Generator;
