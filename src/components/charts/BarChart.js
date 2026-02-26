import React from 'react';
import { Bar } from 'react-chartjs-2';

const BAR_COLORS = [
  { bg: 'rgba(54, 162, 235, 0.7)', border: 'rgba(54, 162, 235, 1)' },
  { bg: 'rgba(255, 99, 132, 0.7)', border: 'rgba(255, 99, 132, 1)' },
  { bg: 'rgba(75, 192, 192, 0.7)', border: 'rgba(75, 192, 192, 1)' },
  { bg: 'rgba(255, 206, 86, 0.7)', border: 'rgba(255, 206, 86, 1)' },
  { bg: 'rgba(153, 102, 255, 0.7)', border: 'rgba(153, 102, 255, 1)' },
  { bg: 'rgba(255, 159, 64, 0.7)', border: 'rgba(255, 159, 64, 1)' }
];

const getBarColor = (index, alpha) => {
  const color = BAR_COLORS[index % BAR_COLORS.length];
  return alpha === 1 ? color.border : color.bg;
};

const BarChart = ({ labels, datasets, title, horizontal = false }) => {
  const data = {
    labels,
    datasets: datasets.map((ds, index) => ({
      ...ds,
      backgroundColor: ds.backgroundColor || getBarColor(index, 0.7),
      borderColor: ds.borderColor || getBarColor(index, 1),
      borderWidth: ds.borderWidth || 1
    }))
  };

  const options = {
    indexAxis: horizontal ? 'y' : 'x',
    responsive: true,
    maintainAspectRatio: false,
    legend: {
      display: datasets.length > 1 || (datasets[0] && datasets[0].label),
      position: 'top',
      labels: {
        padding: 10,
        usePointStyle: true,
        fontSize: 11
      }
    },
    title: {
      display: !!title,
      text: title,
      fontSize: 16,
      fontStyle: 'bold',
      padding: 20
    },
    tooltips: {
      callbacks: {
        label: (tooltipItem, data) => {
          const datasetLabel = data.datasets[tooltipItem.datasetIndex].label || '数值';
          return `${datasetLabel}: ${tooltipItem.yLabel || tooltipItem.xLabel}`;
        }
      }
    },
    scales: {
      xAxes: [{
        ticks: {
          beginAtZero: true,
          fontSize: 10
        },
        gridLines: {
          display: false
        }
      }],
      yAxes: [{
        ticks: {
          beginAtZero: true,
          fontSize: 10
        },
        gridLines: {
          color: 'rgba(0, 0, 0, 0.05)'
        }
      }]
    }
  };

  return (
    <div style={{ height: '300px', width: '100%' }}>
      <Bar data={data} options={options} />
    </div>
  );
};

export default BarChart;
