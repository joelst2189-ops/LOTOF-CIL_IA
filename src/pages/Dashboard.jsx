import React, { useEffect, useState } from 'react';
import { getLatestResult, getAllResults, fetchDrawOfTheDay } from '../services/api';
import { analyzeGame, getRepeatingNumbers, getCycleStatus } from '../utils/analysis';
import Ball from '../components/Ball';
import StatCard from '../components/StatCard';
import ManualEntry from '../components/ManualEntry';
import './Dashboard.css';

const Dashboard = () => {
    const [result, setResult] = useState(null);
    const [stats, setStats] = useState(null);
    const [cycle, setCycle] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isFetchingDay, setIsFetchingDay] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');

    useEffect(() => {
        const fetchData = async () => {
            try {
                const latest = await getLatestResult();
                const all = await getAllResults(); // Needed for cycle and repeating

                if (!latest || !all) {
                    throw new Error("Dados não disponíveis (latest ou all é null)");
                }

                // Find previous result for repeating numbers
                const previousIndex = all.findIndex(r => r.numero === latest.numero) + 1;
                const previous = all[previousIndex];

                if (!latest.dezenas || !Array.isArray(latest.dezenas)) {
                    throw new Error("Formato de resultado inválido (sem dezenas)");
                }

                const analysis = analyzeGame(latest.dezenas);
                const repeating = previous ? getRepeatingNumbers(latest.dezenas, previous.dezenas) : 0;
                const cycleStatus = getCycleStatus(all);

                setResult(latest);
                setStats({ ...analysis, repeating });
                setCycle(cycleStatus);
            } catch (error) {
                console.error("Error fetching data:", error);
                setErrorMsg(error.message || "Erro desconhecido");
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    const handleFetchDayDraw = async () => {
        setIsFetchingDay(true);
        try {
            const data = await fetchDrawOfTheDay();
            alert(`Sorteio do dia carregado com sucesso!\nConcurso: ${data.numero}\nData: ${data.data}`);
            window.location.reload(); // Recarrega para atualizar tudo (estatísticas, ciclo, etc)
        } catch (error) {
            console.error("Erro ao buscar cartela do dia", error);
            alert("Não foi possível buscar o sorteio do dia agora. Tente de novo mais tarde.");
        } finally {
            setIsFetchingDay(false);
        }
    };

    if (loading) return <div className="loading">Carregando dados...</div>;

    // Check if result AND stats are loaded
    if (!result || !stats || !cycle) {
        return (
            <div className="error-container">
                <div className="error">Erro ao carregar resultados.</div>
                {errorMsg && <div className="error-detail" style={{ fontSize: '0.8rem', color: '#666', marginTop: '5px' }}>{errorMsg}</div>}

                <div style={{ fontSize: '0.7rem', color: '#999', marginTop: '5px' }}>
                    Debug:
                    {!result ? 'Result is null. ' : ''}
                    {!stats ? 'Stats is null. ' : ''}
                    {!cycle ? 'Cycle is null. ' : ''}
                </div>

                <button onClick={() => { localStorage.clear(); window.location.reload(); }} style={{ marginTop: '10px', padding: '10px', cursor: 'pointer' }}>
                    Limpar Dados e Recarregar
                </button>
            </div>
        );
    }

    return (
        <div className="dashboard">
            <header className="dashboard-header">
                <div className="title-area">
                    <h1>Lotofácil <span className="contest-number">#{result.numero}</span></h1>
                    <p className="contest-date">{result.data} • {result.acumulado ? 'ACUMULADO!' : 'Não acumulou'}</p>
                </div>
                <button
                    className="fetch-day-btn"
                    onClick={handleFetchDayDraw}
                    disabled={isFetchingDay}
                >
                    {isFetchingDay ? 'Buscando...' : 'Buscar Sorteio do Dia'}
                </button>
            </header>

            <section className="result-section">
                <div className="balls-container">
                    {result.dezenas.map(num => (
                        <Ball key={num} number={num} />
                    ))}
                </div>
            </section>

            <section className="stats-grid">
                <StatCard
                    title="Soma"
                    value={stats.sum}
                    description="Soma total das dezenas"
                    color="primary"
                />
                <StatCard
                    title="Pares / Ímpares"
                    value={`${stats.even} / ${stats.odd}`}
                    description="Balanceamento"
                    color="warning"
                />
                <StatCard
                    title="Repetidas"
                    value={stats.repeating}
                    description="Do concurso anterior"
                    color="success"
                />
                <StatCard
                    title="Ciclo"
                    value={cycle.open ? 'Aberto' : 'Fechou!'}
                    description={`Faltam: ${cycle.missing.length > 0 ? cycle.missing.join(', ') : 'Nenhum'}`}
                    color={cycle.open ? 'danger' : 'success'}
                />
            </section>

            <ManualEntry onSuccess={() => window.location.reload()} />
        </div>
    );
};

export default Dashboard;
