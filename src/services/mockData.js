export const mockResults = [
  {
    "numero": 3030,
    "data": "16/02/2026",
    "dezenas": ["01", "02", "03", "05", "07", "09", "11", "13", "15", "17", "19", "20", "22", "24", "25"],
    "acumulado": false
  },
  {
    "numero": 3029,
    "data": "14/02/2026",
    "dezenas": ["02", "04", "05", "06", "08", "10", "12", "13", "14", "16", "18", "21", "22", "23", "25"],
    "acumulado": true
  },
  {
    "numero": 3028,
    "data": "13/02/2026",
    "dezenas": ["01", "03", "04", "07", "08", "11", "12", "14", "15", "18", "19", "20", "21", "23", "24"],
    "acumulado": false
  },
  {
    "numero": 3027,
    "data": "12/02/2026",
    "dezenas": ["01", "02", "05", "06", "09", "10", "11", "13", "15", "16", "17", "20", "22", "23", "25"],
    "acumulado": false
  },
  {
    "numero": 3026,
    "data": "11/02/2026",
    "dezenas": ["03", "04", "05", "07", "08", "10", "12", "14", "15", "17", "18", "19", "21", "23", "24"],
    "acumulado": true
  }
];

export const getLatestResult = () => {
  return mockResults[0];
};

export const getAllResults = () => {
  return mockResults;
};
