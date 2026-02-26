import React, { useState, useEffect, useRef } from 'react';
import { Chart, ArcElement, Tooltip, Legend, Title, CategoryScale, LinearScale, BarElement } from 'chart.js';
import { historyManager } from '../utils/historyManager';
import './AnalysisPanel.css';

Chart.register(ArcElement, Tooltip, Legend, Title, CategoryScale, LinearScale, BarElement);

var functionNameMap = {
  sqrt: '平方根',
  sin: '正弦',
  cos: '余弦',
  tan: '正切',
  log: '对数(log)',
  ln: '自然对数',
  exp: '指数',
  factorial: '阶乘',
  power: '幂运算',
  pi: '圆周率',
  inverse: '倒数',
  percent: '百分比',
};

function AnalysisPanel(props) {
  var isOpen = props.isOpen;
  var onClose = props.onClose;

  var startDateState = useState('');
  var endDateState = useState('');
  var statsState = useState(null);
  var historyState = useState([]);
  
  var startDate = startDateState[0];
  var setStartDate = startDateState[1];
  var endDate = endDateState[0];
  var setEndDate = endDateState[1];
  var stats = statsState[0];
  var setStats = statsState[1];
  var history = historyState[0];
  var setHistory = historyState[1];
  
  var functionChartRef = useRef(null);
  var hourlyChartRef = useRef(null);
  var dailyChartRef = useRef(null);
  var errorChartRef = useRef(null);
  
  var functionChartInstance = useRef(null);
  var hourlyChartInstance = useRef(null);
  var dailyChartInstance = useRef(null);
  var errorChartInstance = useRef(null);

  useEffect(function() {
    if (isOpen) {
      loadData();
    }
  }, [isOpen, startDate, endDate]);

  useEffect(function() {
    if (stats && isOpen) {
      createCharts();
    }
    return function() {
      destroyCharts();
    };
  }, [stats, isOpen]);

  function loadData() {
    var filteredHistory = historyManager.getFilteredHistory(startDate, endDate);
    var statistics = historyManager.getStatistics(startDate, endDate);
    setHistory(filteredHistory);
    setStats(statistics);
  }

  function destroyCharts() {
    if (functionChartInstance.current) {
      functionChartInstance.current.destroy();
      functionChartInstance.current = null;
    }
    if (hourlyChartInstance.current) {
      hourlyChartInstance.current.destroy();
      hourlyChartInstance.current = null;
    }
    if (dailyChartInstance.current) {
      dailyChartInstance.current.destroy();
      dailyChartInstance.current = null;
    }
    if (errorChartInstance.current) {
      errorChartInstance.current.destroy();
      errorChartInstance.current = null;
    }
  }

  function createCharts() {
    destroyCharts();
    createFunctionChart();
    createHourlyChart();
    createDailyChart();
    createErrorChart();
  }

  function createFunctionChart() {
    var canvas = functionChartRef.current;
    if (!canvas || !stats) return;
    var ctx = canvas.getContext('2d');

    var keys = Object.keys(stats.functionUsage);
    var labels = keys.map(function(k) { return functionNameMap[k] || k; });
    var data = Object.values(stats.functionUsage);
    var colors = [
      '#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF',
      '#FF9F40', '#C9CBCF', '#7BC225', '#E8175D',
      '#4DA6FF', '#FFB6C1', '#FF6384'
    ];

    functionChartInstance.current = new Chart(ctx, {
      type: 'pie',
      data: {
        labels: labels,
        datasets: [{
          data: data,
          backgroundColor: colors.slice(0, data.length),
          borderWidth: 2,
          borderColor: '#fff',
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'right',
            labels: { font: { size: 11 } },
          },
          title: {
            display: true,
            text: '常用函数分布',
            font: { size: 14 },
          },
        },
      },
    });
  }

  function createHourlyChart() {
    var canvas = hourlyChartRef.current;
    if (!canvas || !stats) return;
    var ctx = canvas.getContext('2d');

    var hours = [];
    var i;
    for (i = 0; i < 24; i++) {
      hours.push(i);
    }
    var data = hours.map(function(h) { return stats.hourlyDistribution[h] || 0; });
    var labels = hours.map(function(h) { return h + '时'; });

    hourlyChartInstance.current = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [{
          label: '计算次数',
          data: data,
          backgroundColor: '#36A2EB',
          borderColor: '#1E88E5',
          borderWidth: 1,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          title: {
            display: true,
            text: '每日计算时段分布',
            font: { size: 14 },
          },
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: { stepSize: 1 },
          },
        },
      },
    });
  }

  function createDailyChart() {
    var canvas = dailyChartRef.current;
    if (!canvas || !stats) return;
    var ctx = canvas.getContext('2d');

    var sortedDates = Object.keys(stats.dailyFrequency).sort();
    var lastDates = sortedDates.slice(-14);
    var labels = lastDates.map(function(d) { return d.slice(5); });
    var data = lastDates.map(function(d) { return stats.dailyFrequency[d]; });

    dailyChartInstance.current = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [{
          label: '计算次数',
          data: data,
          backgroundColor: '#4BC0C0',
          borderColor: '#26A69A',
          borderWidth: 1,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          title: {
            display: true,
            text: '近14天计算频率',
            font: { size: 14 },
          },
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: { stepSize: 1 },
          },
        },
      },
    });
  }

  function createErrorChart() {
    var canvas = errorChartRef.current;
    if (!canvas || !stats) return;
    var ctx = canvas.getContext('2d');

    var errorCount = stats.errorCount;
    var successCount = stats.totalCalculations - errorCount;

    errorChartInstance.current = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: ['成功', '错误'],
        datasets: [{
          data: [successCount, errorCount],
          backgroundColor: ['#4CAF50', '#F44336'],
          borderWidth: 2,
          borderColor: '#fff',
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
          },
          title: {
            display: true,
            text: '计算成功率',
            font: { size: 14 },
          },
        },
      },
    });
  }

  function handleExport() {
    historyManager.exportReport(startDate, endDate);
  }

  function handleClearHistory() {
    if (window.confirm('确定要清除所有计算历史吗？此操作不可恢复。')) {
      historyManager.clearHistory();
      loadData();
    }
  }

  function resetFilters() {
    setStartDate('');
    setEndDate('');
  }

  if (!isOpen) return null;

  return (
    <div className="analysis-overlay">
      <div className="analysis-panel">
        <div className="analysis-header">
          <h2>计算历史数据分析</h2>
          <button className="close-btn" onClick={onClose}>&times;</button>
        </div>

        <div className="filter-section">
          <div className="filter-controls">
            <label>
              开始日期:
              <input
                type="date"
                value={startDate}
                onChange={function(e) { setStartDate(e.target.value); }}
              />
            </label>
            <label>
              结束日期:
              <input
                type="date"
                value={endDate}
                onChange={function(e) { setEndDate(e.target.value); }}
              />
            </label>
            <button className="filter-btn" onClick={resetFilters}>重置筛选</button>
          </div>
        </div>

        {stats && (
          <>
            <div className="stats-summary">
              <div className="stat-card">
                <span className="stat-value">{stats.totalCalculations}</span>
                <span className="stat-label">总计算次数</span>
              </div>
              <div className="stat-card">
                <span className="stat-value">{stats.errorCount}</span>
                <span className="stat-label">错误次数</span>
              </div>
              <div className="stat-card">
                <span className="stat-value">{stats.errorRate}%</span>
                <span className="stat-label">错误率</span>
              </div>
              <div className="stat-card">
                <span className="stat-value">{stats.averageExpressionLength}</span>
                <span className="stat-label">平均表达式长度</span>
              </div>
            </div>

            <div className="charts-container">
              <div className="chart-row">
                <div className="chart-box">
                  <canvas ref={functionChartRef}></canvas>
                </div>
                <div className="chart-box">
                  <canvas ref={errorChartRef}></canvas>
                </div>
              </div>
              <div className="chart-row">
                <div className="chart-box">
                  <canvas ref={hourlyChartRef}></canvas>
                </div>
                <div className="chart-box">
                  <canvas ref={dailyChartRef}></canvas>
                </div>
              </div>
            </div>

            <div className="action-buttons">
              <button className="export-btn" onClick={handleExport}>
                导出分析报告
              </button>
              <button className="clear-btn" onClick={handleClearHistory}>
                清除历史
              </button>
            </div>

            <div className="history-list">
              <h3>最近计算记录</h3>
              <div className="history-items">
                {history.slice(0, 20).map(function(entry) {
                  return (
                    <div key={entry.id} className={'history-item ' + (entry.isError ? 'error' : '')}>
                      <span className="history-expression">{entry.expression}</span>
                      <span className="history-result">
                        {entry.isError ? '错误' : '= ' + entry.result}
                      </span>
                      <span className="history-time">
                        {new Date(entry.timestamp).toLocaleString('zh-CN')}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default AnalysisPanel;
