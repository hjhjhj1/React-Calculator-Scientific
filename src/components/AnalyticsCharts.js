import React from 'react';
import { Bar, Pie } from 'react-chartjs-2';

const COLORS = [
  '#FF6384',
  '#36A2EB',
  '#FFCE56',
  '#4BC0C0',
  '#9966FF',
  '#FF9F40',
  '#FF6384',
  '#C9CBCF',
  '#4BC0C0',
  '#FF6384',
];

export const FunctionsBarChart = ({ data }) => {
  if (!data || data.length === 0) {
    return <div className="no-data">暂无函数使用数据</div>;
  }

  const chartData = {
    labels: data.map(([func]) => func),
    datasets: [
      {
        label: '使用次数',
        data: data.map(([, count]) => count),
        backgroundColor: COLORS.slice(0, data.length),
        borderColor: COLORS.slice(0, data.length).map(color => color),
        borderWidth: 1,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    legend: {
      display: false,
    },
    title: {
      display: true,
      text: '常用科学函数使用统计',
      fontColor: '#fff',
      fontSize: 16,
    },
    scales: {
      yAxes: [{
        ticks: {
          beginAtZero: true,
          fontColor: '#fff',
        },
        gridLines: {
          color: 'rgba(255, 255, 255, 0.1)',
        },
      }],
      xAxes: [{
        ticks: {
          fontColor: '#fff',
        },
        gridLines: {
          color: 'rgba(255, 255, 255, 0.1)',
        },
      }],
    },
  };

  return <Bar data={chartData} options={options} />;
};

export const OperatorsPieChart = ({ data }) => {
  if (!data || data.length === 0) {
    return <div className="no-data">暂无运算符使用数据</div>;
  }

  const chartData = {
    labels: data.map(([op]) => op),
    datasets: [
      {
        data: data.map(([, count]) => count),
        backgroundColor: COLORS.slice(0, data.length),
        borderColor: '#1a1a2e',
        borderWidth: 2,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    legend: {
      position: 'right',
      labels: {
        fontColor: '#fff',
        fontSize: 12,
      },
    },
    title: {
      display: true,
      text: '运算符使用分布',
      fontColor: '#fff',
      fontSize: 16,
    },
  };

  return <Pie data={chartData} options={options} />;
};

export const ErrorTypesPieChart = ({ data }) => {
  if (!data || data.length === 0) {
    return <div className="no-data">暂无错误数据</div>;
  }

  const chartData = {
    labels: data.map(([type]) => type),
    datasets: [
      {
        data: data.map(([, count]) => count),
        backgroundColor: ['#FF6384', '#FF9F40', '#FFCE56', '#C9CBCF', '#9966FF'],
        borderColor: '#1a1a2e',
        borderWidth: 2,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    legend: {
      position: 'right',
      labels: {
        fontColor: '#fff',
        fontSize: 12,
      },
    },
    title: {
      display: true,
      text: '错误类型分布',
      fontColor: '#fff',
      fontSize: 16,
    },
  };

  return <Pie data={chartData} options={options} />;
};

export const HourlyDistributionChart = ({ data }) => {
  if (!data || data.every(count => count === 0)) {
    return <div className="no-data">暂无时间段分布数据</div>;
  }

  const hours = Array.from({ length: 24 }, (_, i) => `${i}:00`);
  
  const chartData = {
    labels: hours,
    datasets: [
      {
        label: '计算次数',
        data: data,
        backgroundColor: 'rgba(54, 162, 235, 0.6)',
        borderColor: 'rgba(54, 162, 235, 1)',
        borderWidth: 1,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    legend: {
      display: false,
    },
    title: {
      display: true,
      text: '24小时计算频率分布',
      fontColor: '#fff',
      fontSize: 16,
    },
    scales: {
      yAxes: [{
        ticks: {
          beginAtZero: true,
          fontColor: '#fff',
        },
        gridLines: {
          color: 'rgba(255, 255, 255, 0.1)',
        },
      }],
      xAxes: [{
        ticks: {
          fontColor: '#fff',
          maxTicksLimit: 12,
        },
        gridLines: {
          color: 'rgba(255, 255, 255, 0.1)',
        },
      }],
    },
  };

  return <Bar data={chartData} options={options} />;
};

export const DailyTrendChart = ({ data }) => {
  if (!data || data.length === 0) {
    return <div className="no-data">暂无每日趋势数据</div>;
  }

  const chartData = {
    labels: data.map(([date]) => date),
    datasets: [
      {
        label: '计算次数',
        data: data.map(([, count]) => count),
        backgroundColor: 'rgba(75, 192, 192, 0.6)',
        borderColor: 'rgba(75, 192, 192, 1)',
        borderWidth: 1,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    legend: {
      display: false,
    },
    title: {
      display: true,
      text: '每日计算趋势',
      fontColor: '#fff',
      fontSize: 16,
    },
    scales: {
      yAxes: [{
        ticks: {
          beginAtZero: true,
          fontColor: '#fff',
        },
        gridLines: {
          color: 'rgba(255, 255, 255, 0.1)',
        },
      }],
      xAxes: [{
        ticks: {
          fontColor: '#fff',
          maxTicksLimit: 10,
        },
        gridLines: {
          color: 'rgba(255, 255, 255, 0.1)',
        },
      }],
    },
  };

  return <Bar data={chartData} options={options} />;
};
