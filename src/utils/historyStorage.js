const STORAGE_KEY = 'calculator_history';

export const saveCalculation = (expression, result, isError = false, errorType = null) => {
  const history = getHistory();
  const newEntry = {
    id: Date.now(),
    expression,
    result,
    timestamp: new Date().toISOString(),
    isError,
    errorType
  };
  
  history.unshift(newEntry);
  
  const limitedHistory = history.slice(0, 1000);
  
  localStorage.setItem(STORAGE_KEY, JSON.stringify(limitedHistory));
  return newEntry;
};

export const getHistory = () => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error reading history:', error);
    return [];
  }
};

export const clearHistory = () => {
  localStorage.removeItem(STORAGE_KEY);
};

export const getHistoryByDateRange = (startDate, endDate) => {
  const history = getHistory();
  return history.filter(entry => {
    const entryDate = new Date(entry.timestamp);
    return entryDate >= startDate && entryDate <= endDate;
  });
};

export const deleteEntry = (id) => {
  const history = getHistory();
  const filtered = history.filter(entry => entry.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
};
