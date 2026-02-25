const HISTORY_KEY = 'calculator_history';
const MAX_HISTORY = 500;

const functionPatterns = {
  sqrt: /sqrt|√/i,
  sin: /sin/i,
  cos: /cos/i,
  tan: /tan/i,
  log: /log|lg/i,
  ln: /ln/i,
  exp: /exp|e\^/i,
  factorial: /!/i,
  power: /\^|\*\*/i,
  pi: /pi|π/i,
  inverse: /1\//i,
  percent: /%/i,
};

export const historyManager = {
  addEntry(expression, result, isError) {
    const history = this.getHistory();
    const entry = {
      id: Date.now(),
      expression: expression,
      result: result ? result.toString() : '',
      isError: isError || false,
      timestamp: new Date().toISOString(),
      functions: this.extractFunctions(expression),
    };
    history.unshift(entry);
    const trimmedHistory = history.slice(0, MAX_HISTORY);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(trimmedHistory));
    return entry;
  },

  getHistory() {
    try {
      const data = localStorage.getItem(HISTORY_KEY);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      return [];
    }
  },

  clearHistory() {
    localStorage.removeItem(HISTORY_KEY);
  },

  extractFunctions(expression) {
    const found = [];
    if (!expression) return found;
    for (const [name, pattern] of Object.entries(functionPatterns)) {
      if (pattern.test(expression)) {
        found.push(name);
      }
    }
    return found;
  },

  getFilteredHistory(startDate, endDate) {
    const history = this.getHistory();
    if (!startDate && !endDate) return history;
    
    return history.filter(function(entry) {
      const entryDate = new Date(entry.timestamp);
      if (startDate && entryDate < new Date(startDate)) return false;
      if (endDate && entryDate > new Date(endDate + 'T23:59:59')) return false;
      return true;
    });
  },

  getStatistics(startDate, endDate) {
    const history = this.getFilteredHistory(startDate, endDate);
    
    if (history.length === 0) {
      return {
        totalCalculations: 0,
        errorCount: 0,
        errorRate: 0,
        functionUsage: {},
        dailyFrequency: {},
        hourlyDistribution: {},
        averageExpressionLength: 0,
      };
    }

    const functionUsage = {};
    const dailyFrequency = {};
    const hourlyDistribution = {};
    let totalLength = 0;
    let errorCount = 0;

    history.forEach(function(entry) {
      if (entry.isError) errorCount++;
      totalLength += entry.expression ? entry.expression.length : 0;

      if (entry.functions) {
        entry.functions.forEach(function(fn) {
          functionUsage[fn] = (functionUsage[fn] || 0) + 1;
        });
      }

      const date = new Date(entry.timestamp);
      const dateKey = date.toISOString().split('T')[0];
      dailyFrequency[dateKey] = (dailyFrequency[dateKey] || 0) + 1;

      const hour = date.getHours();
      hourlyDistribution[hour] = (hourlyDistribution[hour] || 0) + 1;
    });

    return {
      totalCalculations: history.length,
      errorCount: errorCount,
      errorRate: ((errorCount / history.length) * 100).toFixed(1),
      functionUsage: functionUsage,
      dailyFrequency: dailyFrequency,
      hourlyDistribution: hourlyDistribution,
      averageExpressionLength: (totalLength / history.length).toFixed(1),
    };
  },

  exportReport(startDate, endDate) {
    const history = this.getFilteredHistory(startDate, endDate);
    const stats = this.getStatistics(startDate, endDate);
    
    const report = {
      generatedAt: new Date().toISOString(),
      dateRange: {
        start: startDate || 'All time',
        end: endDate || 'Present',
      },
      summary: {
        totalCalculations: stats.totalCalculations,
        errorCount: stats.errorCount,
        errorRate: stats.errorRate + '%',
        averageExpressionLength: stats.averageExpressionLength,
      },
      functionUsage: stats.functionUsage,
      dailyFrequency: stats.dailyFrequency,
      hourlyDistribution: stats.hourlyDistribution,
      recentCalculations: history.slice(0, 50),
    };

    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'calculator-report-' + new Date().toISOString().split('T')[0] + '.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  },
};
