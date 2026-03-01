const STORAGE_KEY = 'lotofacil_results';

export const saveResult = (result) => {
    const existing = getSavedResults();
    // Check if exists
    if (existing.some(r => r.numero === result.numero)) {
        return false;
    }
    const updated = [result, ...existing].sort((a, b) => b.numero - a.numero);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    return true;
};

export const getSavedResults = () => {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
};

export const clearSavedResults = () => {
    localStorage.removeItem(STORAGE_KEY);
};

export const getLastSavedContest = () => {
    const results = getSavedResults();
    return results.length > 0 ? results[0].numero : 0;
};
