import { mockResults, getLatestResult as getMockLatest, getAllResults as getMockAll } from './mockData';
import { getSavedResults, saveResult } from './storage';

const USE_API = false; // Disable API temporarily to ensure stability
const API_URL = 'https://loteriascaixa-api.herokuapp.com/api/lotofacil'; // Free API (may be unstable)

// Helper to merge mock + storage (Storage takes precedence or simply adds new ones)
const mergeResults = () => {
    const saved = getSavedResults();
    const mock = getMockAll();

    // Create a map by contest number to remove duplicates
    const map = new Map();

    // Add mock first
    mock.forEach(r => map.set(r.numero, r));

    // Add saved (overwrites mock if same number, or adds new)
    saved.forEach(r => map.set(r.numero, r));

    return Array.from(map.values()).sort((a, b) => {
        // Sort by contest number descending
        return parseInt(b.numero) - parseInt(a.numero);
    });
};

export const fetchDrawOfTheDay = async () => {
    try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 8000); // 8s timeout

        const response = await fetch(API_URL + '/latest', { signal: controller.signal });
        clearTimeout(timeoutId);

        if (response.ok) {
            const data = await response.json();
            
            const cleanResult = {
                numero: data.concurso,
                data: data.data,
                dezenas: data.dezenas,
                acumulado: data.acumulou
            };

            saveResult(cleanResult);
            return cleanResult;
        }
        throw new Error("Resposta da API não foi OK");
    } catch (error) {
        console.error("Erro ao buscar sorteio do dia na API:", error);
        throw error;
    }
};

export const getLatestResult = async () => {
    try {
        if (USE_API) {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 5000); // 5s timeout

            const response = await fetch(API_URL, { signal: controller.signal });
            clearTimeout(timeoutId);

            if (response.ok) {
                const data = await response.json();
                // Data from this API usually comes as a single object for latest, or array.
                // Adapt based on API response structure. 
                // Assuming this API returns the latest contest object directly.

                // Keep useful fields only
                const cleanResult = {
                    numero: data.concurso,
                    data: data.data, // Changed from data_apuracao to data
                    dezenas: data.dezenas,
                    acumulado: data.acumulou
                };

                // Save to storage automatically
                saveResult(cleanResult);
                return cleanResult;
            }
        }
    } catch (error) {
        console.warn("API fetch failed, using offline data:", error);
    }

    // Fallback: Get latest from merged data
    const all = mergeResults();
    if (!all || all.length === 0 || !all[0].dezenas) {
        // If critical data is missing, clear storage to prevent persistent errors
        console.warn("Critical data missing. Clearing storage and returning mock.");
        localStorage.removeItem('lotofacil_results'); // Force clear

        // Return a safe mock object from mockData
        // We import getMockLatest/All but we can just use the raw mock data logic here
        // or re-import if needed. For safety, return a hardcoded safe object.
        return {
            numero: 3030, // Mock number
            dezenas: ["01", "02", "03", "05", "07", "09", "11", "13", "15", "17", "19", "20", "22", "24", "25"],
            data: '16/02/2026',
            acumulado: false
        };
    }
    return all[0];
};

export const getAllResults = async () => {
    // We don't fetch ALL history from API every time (too heavy).
    // We rely on Mock + LocalStorage.
    // The getLatestResult call updates the head of the list.
    return mergeResults();
};

export const registerManualResult = (contestNumber, numbers, dateStr) => {
    const newResult = {
        numero: parseInt(contestNumber),
        data: dateStr, // Changed from data_apuracao to data
        dezenas: numbers,
        acumulado: false // Default
    };
    return saveResult(newResult);
};
