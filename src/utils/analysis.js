/**
 * Calculates the frequency of each number (01-25) in the provided results.
 * @param {Array} results - Array of contest objects.
 * @returns {Object} - Key-value pair { "01": 10, "02": 5, ... }
 */
export const calculateFrequency = (results) => {
    const frequency = {};
    for (let i = 1; i <= 25; i++) {
        frequency[i.toString().padStart(2, '0')] = 0;
    }

    results.forEach(contest => {
        contest.dezenas.forEach(num => {
            if (frequency[num] !== undefined) {
                frequency[num]++;
            }
        });
    });

    return frequency;
};

/**
 * Calculates how many contests since the last appearance of each number.
 * @param {Array} results - Array of contest objects, assumed sorted by date DESC (latest first).
 * @returns {Object} - Key-value pair { "01": 0, "02": 3, ... }
 */
export const calculateDelays = (results) => {
    const delays = {};
    for (let i = 1; i <= 25; i++) {
        delays[i.toString().padStart(2, '0')] = 0;
    }

    // We only need to iterate until we find the number once.
    // Or we can iterate all results and count consecutive misses from the top.

    for (let i = 1; i <= 25; i++) {
        const numStr = i.toString().padStart(2, '0');
        let count = 0;
        for (const contest of results) {
            if (contest.dezenas.includes(numStr)) {
                break;
            }
            count++;
        }
        delays[numStr] = count;
    }

    return delays;
};

const PRIMES = [2, 3, 5, 7, 11, 13, 17, 19, 23];
const FIBONACCI = [1, 2, 3, 5, 8, 13, 21];
const FRAME = [1, 2, 3, 4, 5, 6, 10, 11, 15, 16, 20, 21, 22, 23, 24, 25];
const CENTER = [7, 8, 9, 12, 13, 14, 17, 18, 19];

/**
 * analyzes a single contest or specific set of numbers.
 * @param {Array} numbers - Array of strings ["01", "02", ...]
 * @returns {Object} - Stats { sum, odd, even, primes, fibonacci, frame, center }
 */
export const analyzeGame = (numbers) => {
    const nums = numbers.map(n => parseInt(n, 10));
    const sum = nums.reduce((a, b) => a + b, 0);
    const odd = nums.filter(n => n % 2 !== 0).length;
    const even = nums.filter(n => n % 2 === 0).length;

    const primes = nums.filter(n => PRIMES.includes(n)).length;
    const fibonacci = nums.filter(n => FIBONACCI.includes(n)).length;
    const frame = nums.filter(n => FRAME.includes(n)).length;
    const center = nums.filter(n => CENTER.includes(n)).length;

    return { sum, odd, even, primes, fibonacci, frame, center };
};

export const getRepeatingNumbers = (currentNumbers, previousNumbers) => {
    if (!previousNumbers) return 0;
    const currentSet = new Set(currentNumbers);
    const previousSet = new Set(previousNumbers);
    let count = 0;
    currentSet.forEach(num => {
        if (previousSet.has(num)) count++;
    });
    return count;
};

/**
 * Checks the status of the current cycle.
 * A cycle is completed when all 25 numbers have been drawn.
 * @param {Array} results - Array of contest objects, sorted DESC.
 * @returns {Object} - { open: boolean, missing: Array<string>, length: number }
 */
export const getCycleStatus = (results) => {
    const drawnNumbers = new Set();
    let cycleLength = 0;

    // Iterate backwards from the latest result
    for (const contest of results) {
        contest.dezenas.forEach(num => drawnNumbers.add(num));
        cycleLength++;

        if (drawnNumbers.size === 25) {
            // Cycle completed
            return {
                open: false,
                missing: [],
                length: cycleLength,
                closedAt: contest.numero
            };
        }
    }

    // If we run out of results and haven't found all 25 (or if we just stop looking)
    const all = Array.from({ length: 25 }, (_, i) => (i + 1).toString().padStart(2, '0'));
    const missing = all.filter(n => !drawnNumbers.has(n));

    return {
        open: true,
        missing,
        length: cycleLength
    };
};

export const getMissingNumbersInPeriod = (results) => {
    const present = new Set();
    results.forEach(r => r.dezenas.forEach(d => present.add(d)));

    const all = Array.from({ length: 25 }, (_, i) => (i + 1).toString().padStart(2, '0'));
    return all.filter(n => !present.has(n));
};
