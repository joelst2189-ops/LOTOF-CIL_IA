import React, { useState } from 'react';
import { registerManualResult } from '../services/api';
import './ManualEntry.css';

const ManualEntry = ({ onSuccess }) => {
    const [contestNumber, setContestNumber] = useState('');
    const [contestDate, setContestDate] = useState('');
    const [selectedNumbers, setSelectedNumbers] = useState([]);
    const [error, setError] = useState('');

    const toggleNumber = (num) => {
        const numStr = num.toString().padStart(2, '0');
        if (selectedNumbers.includes(numStr)) {
            setSelectedNumbers(selectedNumbers.filter(n => n !== numStr));
        } else {
            if (selectedNumbers.length < 15) {
                setSelectedNumbers([...selectedNumbers, numStr]);
            }
        }
    };

    const handleSave = () => {
        setError('');
        if (!contestNumber || !contestDate) {
            setError('Preencha o número e a data do concurso.');
            return;
        }
        if (selectedNumbers.length !== 15) {
            setError(`Selecione exatamente 15 números. (Atual: ${selectedNumbers.length})`);
            return;
        }

        const success = registerManualResult(contestNumber, selectedNumbers.sort(), contestDate);
        if (success) {
            alert('Resultado salvo com sucesso!');
            setContestNumber('');
            setContestDate('');
            setSelectedNumbers([]);
            if (onSuccess) onSuccess();
        } else {
            setError('Este concurso já está cadastrado.');
        }
    };

    return (
        <div className="manual-entry-card">
            <h3>Registrar Novo Sorteio</h3>
            {error && <div className="error-msg">{error}</div>}

            <div className="form-row">
                <div className="form-group">
                    <label>Concurso:</label>
                    <input
                        type="number"
                        value={contestNumber}
                        onChange={e => setContestNumber(e.target.value)}
                        placeholder="Ex: 3001"
                    />
                </div>
                <div className="form-group">
                    <label>Data:</label>
                    <input
                        type="date"
                        value={contestDate}
                        onChange={e => setContestDate(e.target.value)}
                    />
                </div>
            </div>

            <div className="selection-grid">
                {Array.from({ length: 25 }, (_, i) => i + 1).map(n => {
                    const numStr = n.toString().padStart(2, '0');
                    const isSelected = selectedNumbers.includes(numStr);
                    return (
                        <div
                            key={n}
                            className={`mini-ball ${isSelected ? 'selected' : ''}`}
                            onClick={() => toggleNumber(n)}
                        >
                            {numStr}
                        </div>
                    );
                })}
            </div>

            <button className="btn-save" onClick={handleSave}>
                SALVAR RESULTADO
            </button>
        </div>
    );
};

export default ManualEntry;
