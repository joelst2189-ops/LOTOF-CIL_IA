import React, { useEffect, useState } from 'react';
import { getAllResults } from '../services/api';
import { calculateFrequency, calculateDelays, analyzeGame, getMissingNumbersInPeriod } from '../utils/analysis';
import Ball from '../components/Ball';
import StatCard from '../components/StatCard';
import './Analysis.css';

const Analysis = () => {
    const [frequency, setFrequency] = useState({});
    const [delays, setDelays] = useState({});
    const [missingPeriod, setMissingPeriod] = useState([]);
    const [statsAverage, setStatsAverage] = useState({});
    const [timeRange, setTimeRange] = useState(10); // 5, 10, or 'all'
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                let allResults = await getAllResults();

                // Filter by time range
                let slicedResults = allResults;
                if (typeof timeRange === 'number') {
                    slicedResults = allResults.slice(0, timeRange);
                }

                setFrequency(calculateFrequency(slicedResults));
                setDelays(calculateDelays(allResults)); // Delays always consider full history from top
                setMissingPeriod(getMissingNumbersInPeriod(slicedResults));

                // Calculate Averages
                const totals = slicedResults.reduce((acc, curr) => {
                    const stats = analyzeGame(curr.dezenas);
                    return {
                        sum: (acc.sum || 0) + stats.sum,
                        odd: (acc.odd || 0) + stats.odd,
                        primes: (acc.primes || 0) + stats.primes,
                        fibonacci: (acc.fibonacci || 0) + stats.fibonacci,
                        frame: (acc.frame || 0) + stats.frame,
                        center: (acc.center || 0) + stats.center,
                    };
                }, {});

                const count = slicedResults.length;
                setStatsAverage({
                    sum: Math.round(totals.sum / count),
                    odd: (totals.odd / count).toFixed(1),
                    primes: (totals.primes / count).toFixed(1),
                    fibonacci: (totals.fibonacci / count).toFixed(1),
                    frame: (totals.frame / count).toFixed(1),
                    center: (totals.center / count).toFixed(1),
                });

            } catch (error) {
                console.error("Error loading analysis data:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [timeRange]);

    if (loading) return <div className="loading">Calculando estatísticas...</div>;

    // Convert objects to arrays for sorting
    const frequencyList = Object.entries(frequency)
        .map(([num, count]) => ({ num, count }))
        .sort((a, b) => b.count - a.count); // Most frequent first

    const delayList = Object.entries(delays)
        .map(([num, count]) => ({ num, count }))
        .sort((a, b) => b.count - a.count); // Most delayed first

    return (
        <div className="analysis-page">
            <header className="page-header">
                <h1>Análises Detalhadas</h1>
                <p>Estatísticas baseadas nos últimos concursos.</p>
                <div className="filter-controls">
                    <button
                        className={`filter-btn ${timeRange === 5 ? 'active' : ''}`}
                        onClick={() => setTimeRange(5)}
                    >
                        Últimos 5
                    </button>
                    <button
                        className={`filter-btn ${timeRange === 10 ? 'active' : ''}`}
                        onClick={() => setTimeRange(10)}
                    >
                        Últimos 10
                    </button>
                    <button
                        className={`filter-btn ${timeRange === 'all' ? 'active' : ''}`}
                        onClick={() => setTimeRange('all')}
                    >
                        Todo o Período
                    </button>
                </div>
            </header>

            <div className="analysis-summary-grid">
                <StatCard title="Média Soma" value={statsAverage.sum} description="Esperado: 180-220" />
                <StatCard title="Média Ímpares" value={statsAverage.odd} description="Esperado: 7-9" />
                <StatCard title="Média Primos" value={statsAverage.primes} description="Esperado: 4-6" />
                <StatCard title="Média Fibonacci" value={statsAverage.fibonacci} description="Esperado: 3-5" />
                <StatCard title="Média Moldura" value={statsAverage.frame} description="Esperado: 8-11" />
                <StatCard title="Média Miolo" value={statsAverage.center} description="Esperado: 4-7" />
            </div>

            <div className="analysis-section">
                <h3>Dezenas que não saíram (neste período)</h3>
                <div className="missing-balls">
                    {missingPeriod.length > 0 ? (
                        missingPeriod.map(num => <Ball key={num} number={num} isActive={false} />)
                    ) : (
                        <p>Todas as dezenas saíram neste período!</p>
                    )}
                </div>
            </div>

            <div className="analysis-grid">
                <section className="analysis-card">
                    <h2>Frequência</h2>
                    <p className="analysis-desc">Quantas vezes cada dezena saiu no período.</p>
                    <div className="stats-list">
                        {frequencyList.map(({ num, count }) => (
                            <div key={num} className="stat-row">
                                <Ball number={num} isActive={false} />
                                <div className="stat-bar-container">
                                    <div
                                        className="stat-bar frequency"
                                        style={{ width: `${(count / frequencyList[0].count) * 100}%` }}
                                    >
                                        {count}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                <section className="analysis-card">
                    <h2>Atraso Atual</h2>
                    <p className="analysis-desc">Concursos seguidos sem sair.</p>
                    <div className="stats-list">
                        {delayList.map(({ num, count }) => (
                            <div key={num} className="stat-row">
                                <Ball number={num} isActive={count > 5} /> {/* Highlight if delayed > 5 */}
                                <div className="stat-bar-container">
                                    <div
                                        className="stat-bar delay"
                                        style={{ width: `${Math.min((count / 10) * 100, 100)}%` }} // Cap at 10 for visuals
                                    >
                                        {count}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            </div>
        </div>
    );
};

export default Analysis;
