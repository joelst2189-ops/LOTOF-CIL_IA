import React, { useState, useEffect } from 'react';
import Ball from '../components/Ball';
import { getLatestResult, getAllResults } from '../services/api';
import { generatePremiumGames, STORAGE_KEYS, saveGamesToStorage, loadGamesFromStorage, checkHits } from '../utils/gameUtils';
import { generatePalpitesPDF } from '../utils/pdfGenerator';
import './Palpites.css';

const Palpites = () => {
    const [palpites, setPalpites] = useState([]);
    const [resultadoAtual, setResultadoAtual] = useState(null);
    const [filtroConfianca, setFiltroConfianca] = useState('todos');
    const [palpiteSelecionado, setPalpiteSelecionado] = useState(null);
    const [isGenerating, setIsGenerating] = useState(false);
    const [lastGenerationDate, setLastGenerationDate] = useState('');

    useEffect(() => {
        const loadInitialData = async () => {
            const data = await getLatestResult();
            setResultadoAtual(data);

            const savedPalpites = loadGamesFromStorage(STORAGE_KEYS.RECOMMENDED_GAMES);
            const savedDate = localStorage.getItem(STORAGE_KEYS.LATEST_RECOMMENDED_DATE);

            if (savedPalpites && savedPalpites.length > 0) {
                setPalpites(savedPalpites);
                setLastGenerationDate(savedDate || data.data);
            } else {
                // If it's empty, generate new ones right away using the latest available
                if (data && data.dezenas) {
                    handleGenerateNews(data);
                }
            }
        };

        loadInitialData();
    }, []);

    const handleGenerateNews = async (overrideResult = null) => {
        setIsGenerating(true);
        try {
            const allResults = await getAllResults();
            const past10Draws = overrideResult ? [overrideResult, ...allResults.filter(r => r.numero !== overrideResult.numero)].slice(0, 10) : allResults.slice(0, 10);
            const resultContext = past10Draws[0];

            if (resultContext && resultContext.dezenas) {
                const games = generatePremiumGames(past10Draws, 10);
                setPalpites(games);
                saveGamesToStorage(STORAGE_KEYS.RECOMMENDED_GAMES, games);
                setLastGenerationDate(resultContext.data);
                localStorage.setItem(STORAGE_KEYS.LATEST_RECOMMENDED_DATE, resultContext.data);

                if (!overrideResult) alert("Novos Palpites Premium gerados baseados na alta estatística dos últimos 10 concursos!");
            } else {
                alert("Não foi possível carregar os dados dos sorteios para gerar palpites.");
            }
        } catch (e) {
            console.error("Erro ao gerar palpites:", e);
            alert("Erro ao tentar gerar jogos. Tente novamente.");
        } finally {
            setIsGenerating(false);
        }
    };

    const handleDelete = (idToRemove) => {
        const confirmDelete = window.confirm("Deseja realmente excluir este palpite?");
        if (confirmDelete) {
            const updatedPalpites = palpites.filter(p => p.id !== idToRemove);
            setPalpites(updatedPalpites);
            saveGamesToStorage(STORAGE_KEYS.RECOMMENDED_GAMES, updatedPalpites);
        }
    };

    const handleClearAll = () => {
        const confirmClear = window.confirm("Você tem certeza que deseja excluir TODOS os seus palpites?");
        if (confirmClear) {
            setPalpites([]);
            localStorage.removeItem(STORAGE_KEYS.RECOMMENDED_GAMES);
            localStorage.removeItem(STORAGE_KEYS.LATEST_RECOMMENDED_DATE);
        }
    };

    const palpitesFiltered = filtroConfianca === 'alta'
        ? palpites.filter(p => p.repetidos_3618 >= 10)
        : palpites;

    const handleCopiarPalpite = (numeros) => {
        const texto = numeros.join('-');
        navigator.clipboard.writeText(texto);
        alert('Palpite copiado para a área de transferência!');
    };

    const handleDownloadPDF = async () => {
        try {
            await generatePalpitesPDF(palpites, filtroConfianca);
            alert('PDF gerado com sucesso!');
        } catch (error) {
            console.error('Erro ao gerar PDF:', error);
            alert('Erro ao gerar o PDF. Tente novamente.');
        }
    };

    const getClasseConfianca = (repetidos) => {
        if (repetidos === 10) return 'confianca-alta';
        if (repetidos >= 9) return 'confianca-media';
        return 'confianca-normal';
    };

    return (
        <div className="palpites-page">
            <header className="page-header">
                <h1>Palpites Recomendados 🎯</h1>
                <p>Combinações geradas com análise estatística baseadas no sorteio oficial</p>
                <div className="info-meta">
                    {resultadoAtual && (
                        <span>Último sorteio: <strong>{resultadoAtual.numero} ({resultadoAtual.data})</strong></span>
                    )}
                    <span>Base de Análise: <strong>Comportamento, Frequências e Falhas (Últimos 10 Sorteios)</strong></span>
                    <span>Gerado referente ao Sorteio em: <strong>{lastGenerationDate || 'N/A'}</strong></span>
                </div>
            </header>

            <div className="palpites-container">
                <section className="filtros-section">
                    <div className="filtros-top">
                        <div className="botoes-acao-geral">
                            <button className="btn-gerar-novos" onClick={() => handleGenerateNews()} disabled={isGenerating}>
                                {isGenerating ? '⏳ Gerando...' : '🔄 Gerar Novos Palpites'}
                            </button>
                            <button className="btn-limpar-todos" onClick={handleClearAll} disabled={palpites.length === 0}>
                                🗑️ Limpar Todos
                            </button>
                        </div>
                        <div className="filtro-group">
                            <h3>Filtrar por Confiança</h3>
                            <div className="filtro-buttons">
                                <button
                                    className={filtroConfianca === 'todos' ? 'active' : ''}
                                    onClick={() => setFiltroConfianca('todos')}
                                >
                                    Todos ({palpites.length})
                                </button>
                                <button
                                    className={filtroConfianca === 'alta' ? 'active' : ''}
                                    onClick={() => setFiltroConfianca('alta')}
                                >
                                    Alta Confiança ({palpites.filter(p => p.repetidos_3618 >= 10).length})
                                </button>
                            </div>
                        </div>
                        <button className="btn-download-pdf" onClick={handleDownloadPDF} disabled={palpites.length === 0}>
                            📥 Baixar em PDF
                        </button>
                    </div>
                </section>

                <section className="palpites-list-section">
                    <h3>Palpites ({palpitesFiltered.length})</h3>
                    <div className="palpites-list">
                        {palpitesFiltered.map((palpite) => (
                            <div
                                key={palpite.id}
                                className={`palpite-card ${getClasseConfianca(palpite.repetidos_3618)}`}
                            >
                                <div className="palpite-header">
                                    <div className="palpite-numero">
                                        <h4>JOGO {palpite.id}</h4>
                                        {palpite.repetidos_3618 === 10 && (
                                            <span className="badge-confianca">⭐ ALTA CONFIANÇA</span>
                                        )}
                                    </div>
                                    <div className="palpite-actions">
                                        <button
                                            className="btn-copiar"
                                            onClick={() => handleCopiarPalpite(palpite.numeros)}
                                            title="Copiar Números"
                                        >
                                            📋
                                        </button>
                                        <button
                                            className="btn-excluir"
                                            onClick={() => handleDelete(palpite.id)}
                                            title="Excluir Palpite"
                                        >
                                            🗑️
                                        </button>
                                    </div>
                                </div>

                                {resultadoAtual && resultadoAtual.dezenas && (
                                    <div className="conferencia-resultado">
                                        <strong>Acertos (Ref. #{resultadoAtual.numero}): </strong>
                                        <span className={`badge-acertos hits-${checkHits(palpite.numeros, resultadoAtual.dezenas)}`}>
                                            {checkHits(palpite.numeros, resultadoAtual.dezenas)} pontos
                                        </span>
                                    </div>
                                )}

                                <div className="palpite-balls">
                                    {palpite.numeros.map((num) => (
                                        <Ball key={num} number={num} />
                                    ))}
                                </div>

                                <div className="palpite-stats">
                                    <div className="stat-mini">
                                        <span className="label">Soma</span>
                                        <span className="value">{palpite.soma}</span>
                                    </div>
                                    <div className="stat-mini">
                                        <span className="label">Ímpares/Pares</span>
                                        <span className="value">{palpite.impares}/{palpite.pares}</span>
                                    </div>
                                    <div className="stat-mini">
                                        <span className="label">Primos</span>
                                        <span className="value">{palpite.primos}</span>
                                    </div>
                                    <div className="stat-mini">
                                        <span className="label">Fibonacci</span>
                                        <span className="value">{palpite.fibonacci}</span>
                                    </div>
                                    <div className="stat-mini">
                                        <span className="label">Múltiplos de 3</span>
                                        <span className="value">{palpite.multiplos_3}</span>
                                    </div>
                                    <div className="stat-mini">
                                        <span className="label">Moldura/Centro</span>
                                        <span className="value">{palpite.moldura}/{palpite.centro}</span>
                                    </div>
                                    <div className="stat-mini">
                                        <span className="label">Máx. Seq.</span>
                                        <span className="value">{palpite.max_sequencia}</span>
                                    </div>
                                    <div className="stat-mini destaque">
                                        <span className="label">Repetidos</span>
                                        <span className="value">{palpite.repetidos_3618}</span>
                                    </div>
                                </div>

                                <div className="palpite-validacao">
                                    <p className="validacao-text">{palpite.validacao}</p>
                                </div>

                                <button
                                    className="btn-detalhes"
                                    onClick={() => setPalpiteSelecionado(
                                        palpiteSelecionado === palpite.id ? null : palpite.id
                                    )}
                                >
                                    {palpiteSelecionado === palpite.id ? '▼ Menos Detalhes' : '▶ Mais Detalhes'}
                                </button>

                                {palpiteSelecionado === palpite.id && (
                                    <div className="palpite-detalhes">
                                        <h5>Análise Completa</h5>
                                        <table className="detalhes-table">
                                            <tbody>
                                                <tr>
                                                    <td>Números</td>
                                                    <td className="numeros-completo">{palpite.numeros.join(' - ')}</td>
                                                </tr>
                                                <tr>
                                                    <td>Balanceamento</td>
                                                    <td>{palpite.impares} Ímpares + {palpite.pares} Pares = ✓ Equilibrado</td>
                                                </tr>
                                                <tr>
                                                    <td>Soma Total</td>
                                                    <td>{palpite.soma} (intervalo recomendado: 180-220) ✓</td>
                                                </tr>
                                                <tr>
                                                    <td>Números Primos</td>
                                                    <td>{palpite.primos} (intervalo: 4-6) ✓</td>
                                                </tr>
                                                <tr>
                                                    <td>Fibonacci</td>
                                                    <td>{palpite.fibonacci} (intervalo: 3-5) ✓</td>
                                                </tr>
                                                <tr>
                                                    <td>Múltiplos de 3</td>
                                                    <td>{palpite.multiplos_3} (intervalo: 4-6) ✓</td>
                                                </tr>
                                                <tr>
                                                    <td>Moldura</td>
                                                    <td>{palpite.moldura} na borda + {palpite.centro} no centro (9-11 na moldura) ✓</td>
                                                </tr>
                                                <tr>
                                                    <td>Sequências</td>
                                                    <td>Máximo de {palpite.max_sequencia} números seguidos (máx permitido: 4) ✓</td>
                                                </tr>
                                                <tr>
                                                    <td>Continuidade</td>
                                                    <td>{palpite.repetidos_3618} números do sorteio anterior (8-10 ideal) ✓</td>
                                                </tr>
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </section>
            </div>
        </div>
    );
};

export default Palpites;
