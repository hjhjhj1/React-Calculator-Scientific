const SCIENTIFIC_FUNCTIONS = [
  'sin', 'cos', 'tan', 'asin', 'acos', 'atan',
  'log', 'log10', 'ln', 'exp', 'sqrt', 'cbrt',
  'abs', 'floor', 'ceil', 'round', 'pow',
  'factorial', 'fact'
];

const OPERATORS = ['+', '-', '*', '/', '%', '^'];

export const analyzeFunctions = (history) => {
  const functionCounts = {};
  
  history.forEach(entry => {
    const expression = entry.expression.toLowerCase();
    
    SCIENTIFIC_FUNCTIONS.forEach(func => {
      const regex = new RegExp(`\\b${func}\\s*\\(`, 'g');
      const matches = expression.match(regex);
      if (matches) {
        functionCounts[func] = (functionCounts[func] || 0) + matches.length;
      }
    });
  });
  
  return Object.entries(functionCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10);
};

export const analyzeOperators = (history) => {
  const operatorCounts = {};
  
  history.forEach(entry => {
    const expression = entry.expression;
    
    OPERATORS.forEach(op => {
      const escapedOp = op.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(`\\${escapedOp}`, 'g');
      const matches = expression.match(regex);
      if (matches) {
        operatorCounts[op] = (operatorCounts[op] || 0) + matches.length;
      }
    });
  });
  
  return Object.entries(operatorCounts)
    .sort((a, b) => b[1] - a[1]);
};

export const analyzeCalculationFrequency = (history) => {
  const hourlyDistribution = new Array(24).fill(0);
  const dailyDistribution = {};
  
  history.forEach(entry => {
    const date = new Date(entry.timestamp);
    const hour = date.getHours();
    const dayKey = date.toISOString().split('T')[0];
    
    hourlyDistribution[hour]++;
    dailyDistribution[dayKey] = (dailyDistribution[dayKey] || 0) + 1;
  });
  
  return {
    hourly: hourlyDistribution,
    daily: Object.entries(dailyDistribution)
      .sort((a, b) => new Date(a[0]) - new Date(b[0]))
  };
};

export const analyzeErrorTypes = (history) => {
  const errorCounts = {};
  let totalErrors = 0;
  
  history.forEach(entry => {
    if (entry.isError) {
      totalErrors++;
      const errorType = entry.errorType || 'Unknown Error';
      errorCounts[errorType] = (errorCounts[errorType] || 0) + 1;
    }
  });
  
  return {
    totalErrors,
    errorRate: history.length > 0 ? (totalErrors / history.length * 100).toFixed(2) : 0,
    errorTypes: Object.entries(errorCounts).sort((a, b) => b[1] - a[1])
  };
};

export const analyzeExpressionComplexity = (history) => {
  const complexities = history.map(entry => {
    const expression = entry.expression;
    const length = expression.length;
    const parenthesesCount = (expression.match(/[()]/g) || []).length;
    const functionCount = SCIENTIFIC_FUNCTIONS.reduce((count, func) => {
      const regex = new RegExp(`\\b${func}\\s*\\(`, 'g');
      return count + (expression.match(regex) || []).length;
    }, 0);
    
    return {
      expression: expression.substring(0, 30) + (expression.length > 30 ? '...' : ''),
      length,
      parenthesesCount,
      functionCount,
      complexity: length + parenthesesCount * 2 + functionCount * 3
    };
  });
  
  const avgComplexity = complexities.reduce((sum, c) => sum + c.complexity, 0) / complexities.length || 0;
  const maxComplexity = complexities.length > 0 ? Math.max(...complexities.map(c => c.complexity)) : 0;
  
  return {
    average: avgComplexity.toFixed(2),
    maximum: maxComplexity,
    mostComplex: complexities.sort((a, b) => b.complexity - a.complexity).slice(0, 5)
  };
};

export const generateFullReport = (history, startDate = null, endDate = null) => {
  let filteredHistory = history;
  
  if (startDate && endDate) {
    filteredHistory = history.filter(entry => {
      const entryDate = new Date(entry.timestamp);
      return entryDate >= startDate && entryDate <= endDate;
    });
  }
  
  return {
    totalCalculations: filteredHistory.length,
    dateRange: {
      start: filteredHistory.length > 0 ? filteredHistory[filteredHistory.length - 1].timestamp : null,
      end: filteredHistory.length > 0 ? filteredHistory[0].timestamp : null
    },
    functions: analyzeFunctions(filteredHistory),
    operators: analyzeOperators(filteredHistory),
    frequency: analyzeCalculationFrequency(filteredHistory),
    errors: analyzeErrorTypes(filteredHistory),
    complexity: analyzeExpressionComplexity(filteredHistory)
  };
};

export const exportReportAsJSON = (report) => {
  const dataStr = JSON.stringify(report, null, 2);
  const blob = new Blob([dataStr], { type: 'application/json' });
  return blob;
};

export const exportReportAsCSV = (report) => {
  let csv = 'Calculation Analysis Report\n\n';
  csv += `Total Calculations,${report.totalCalculations}\n`;
  csv += `Date Range,${report.dateRange.start} to ${report.dateRange.end}\n\n`;
  
  csv += 'Most Used Functions\n';
  csv += 'Function,Count\n';
  report.functions.forEach(([func, count]) => {
    csv += `${func},${count}\n`;
  });
  csv += '\n';
  
  csv += 'Operators Usage\n';
  csv += 'Operator,Count\n';
  report.operators.forEach(([op, count]) => {
    csv += `${op},${count}\n`;
  });
  csv += '\n';
  
  csv += 'Error Analysis\n';
  csv += `Total Errors,${report.errors.totalErrors}\n`;
  csv += `Error Rate (%),${report.errors.errorRate}\n`;
  csv += 'Error Type,Count\n';
  report.errors.errorTypes.forEach(([type, count]) => {
    csv += `${type},${count}\n`;
  });
  csv += '\n';
  
  csv += 'Expression Complexity\n';
  csv += `Average Complexity,${report.complexity.average}\n`;
  csv += `Maximum Complexity,${report.complexity.maximum}\n`;
  
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  return blob;
};
