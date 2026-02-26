const STORAGE_KEY = 'calculator_history';

const FUNCTIONS_MAP = {
  sqrt: '平方根',
  sin: '正弦',
  cos: '余弦',
  tan: '正切',
  log10: '常用对数',
  ln: '自然对数',
  exp: '指数',
  fact: '阶乘',
  inverse: '倒数',
  addition: '加法',
  subtraction: '减法',
  multiplication: '乘法',
  division: '除法',
  modulus: '取模',
  pi: '圆周率'
};

export const getFunctionsMap = () => FUNCTIONS_MAP;

export const saveHistory = (record) => {
  const history = getHistory();
  history.push(record);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
};

export const getHistory = () => {
  const data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : [];
};

export const clearHistory = () => {
  localStorage.removeItem(STORAGE_KEY);
};

export const createRecord = (expression, result, isError = false, errorType = null, usedFunctions = []) => {
  return {
    id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
    expression,
    result: isError ? null : result,
    isError,
    errorType,
    usedFunctions,
    timestamp: new Date().toISOString()
  };
};

export const detectUsedFunctions = (expression) => {
  const functions = [];
  
  if (expression.includes('sqrt')) functions.push('sqrt');
  if (expression.includes('sin')) functions.push('sin');
  if (expression.includes('log10') || expression.includes('lg')) functions.push('log10');
  if (expression.includes('ln') || expression.includes('In')) functions.push('ln');
  if (expression.includes('exp') || expression.includes('Math.exp')) functions.push('exp');
  if (expression.includes('fact') || expression.includes('!')) functions.push('fact');
  if (expression.includes('/')) functions.push('division');
  if (expression.includes('*')) functions.push('multiplication');
  if (expression.includes('+')) functions.push('addition');
  if (expression.includes('-')) functions.push('subtraction');
  if (expression.includes('%')) functions.push('modulus');
  if (expression.includes('3.14') || expression.includes('pi')) functions.push('pi');
  
  return [...new Set(functions)];
};

export const detectErrorType = (expression, error) => {
  const errorMsg = error && error.message ? error.message : '';
  if (error instanceof SyntaxError || errorMsg.includes('Unexpected')) {
    return '语法错误';
  }
  if (errorMsg.includes('Division by zero') || (expression.includes('/0') && !expression.includes('/0.') && !expression.includes('/ 0.'))) {
    return '除零错误';
  }
  if (errorMsg.includes('Invalid') || errorMsg.includes('NaN')) {
    return '无效数值';
  }
  if (expression.includes('sqrt') && parseFloat(expression) < 0) {
    return '负数开方';
  }
  if (expression.includes('log') || expression.includes('ln')) {
    return '对数参数错误';
  }
  if (errorMsg.includes('factorial') || (expression.includes('!') && parseFloat(expression) < 0)) {
    return '阶乘参数错误';
  }
  return '未知错误';
};

export const getHistoryByTimeRange = (startTime, endTime) => {
  const history = getHistory();
  return history.filter(record => {
    const recordTime = new Date(record.timestamp).getTime();
    return recordTime >= startTime && recordTime <= endTime;
  });
};
