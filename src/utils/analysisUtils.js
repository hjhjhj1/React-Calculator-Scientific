import { getFunctionsMap } from '../services/historyService';

export const analyzeFunctionUsage = (history) => {
  const functionCount = {};
  const functionsMap = getFunctionsMap();
  
  history.forEach(record => {
    if (record.usedFunctions && Array.isArray(record.usedFunctions)) {
      record.usedFunctions.forEach(func => {
        if (!functionCount[func]) {
          functionCount[func] = 0;
        }
        functionCount[func]++;
      });
    }
  });
  
  const sortedFunctions = Object.entries(functionCount)
    .map(([key, count]) => ({
      key,
      name: functionsMap[key] || key,
      count,
      percentage: history.length > 0 ? ((count / history.length) * 100).toFixed(1) : 0
    }))
    .sort((a, b) => b.count - a.count);
  
  return sortedFunctions;
};

export const analyzeCalculationFrequency = (history) => {
  const frequencyMap = {};
  
  history.forEach(record => {
    const date = new Date(record.timestamp).toLocaleDateString();
    if (!frequencyMap[date]) {
      frequencyMap[date] = { date, success: 0, error: 0, total: 0 };
    }
    frequencyMap[date].total++;
    if (record.isError) {
      frequencyMap[date].error++;
    } else {
      frequencyMap[date].success++;
    }
  });
  
  const sortedDates = Object.values(frequencyMap).sort((a, b) => 
    new Date(a.date) - new Date(b.date)
  );
  
  return sortedDates;
};

export const analyzeHourlyFrequency = (history) => {
  const hourlyData = Array(24).fill(0);
  
  history.forEach(record => {
    const hour = new Date(record.timestamp).getHours();
    hourlyData[hour]++;
  });
  
  return hourlyData.map((count, hour) => ({
    hour: `${hour}:00`,
    hourNum: hour,
    count
  }));
};

export const analyzeErrorTypes = (history) => {
  const errorCount = {};
  
  history.forEach(record => {
    if (record.isError && record.errorType) {
      if (!errorCount[record.errorType]) {
        errorCount[record.errorType] = 0;
      }
      errorCount[record.errorType]++;
    }
  });
  
  const sortedErrors = Object.entries(errorCount)
    .map(([type, count]) => ({
      type,
      count,
      percentage: history.filter(h => h.isError).length > 0 
        ? ((count / history.filter(h => h.isError).length) * 100).toFixed(1) 
        : 0
    }))
    .sort((a, b) => b.count - a.count);
  
  return sortedErrors;
};

export const getSummaryStatistics = (history) => {
  const totalCalculations = history.length;
  const errorCalculations = history.filter(h => h.isError).length;
  const successCalculations = totalCalculations - errorCalculations;
  const successRate = totalCalculations > 0 
    ? ((successCalculations / totalCalculations) * 100).toFixed(1) 
    : 0;
  
  const functionUsage = analyzeFunctionUsage(history);
  const mostUsedFunction = functionUsage.length > 0 ? functionUsage[0] : null;
  
  let firstCalculation = null;
  let lastCalculation = null;
  
  if (history.length > 0) {
    const timestamps = history.map(h => new Date(h.timestamp).getTime());
    firstCalculation = new Date(Math.min(...timestamps));
    lastCalculation = new Date(Math.max(...timestamps));
  }
  
  const today = new Date();
  const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
  const todayCalculations = history.filter(h => new Date(h.timestamp).getTime() >= todayStart).length;
  
  return {
    totalCalculations,
    successCalculations,
    errorCalculations,
    successRate,
    mostUsedFunction,
    firstCalculation,
    lastCalculation,
    todayCalculations
  };
};

export const getTopExpressions = (history, limit = 10) => {
  const expressionCount = {};
  
  history.forEach(record => {
    if (record.expression) {
      if (!expressionCount[record.expression]) {
        expressionCount[record.expression] = 0;
      }
      expressionCount[record.expression]++;
    }
  });
  
  return Object.entries(expressionCount)
    .map(([expression, count]) => ({ expression, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
};
