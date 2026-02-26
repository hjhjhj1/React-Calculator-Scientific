import React from 'react';
import { Line } from 'react-chartjs-2';

const LINE_COLORS = [
  'rgba(54, 162, 235, OPACITY)',
  'rgba(255, 99, 132, OPACITY)',
  'rgba(75, 192, 192, OPACITY)',
  'rgba(255, 159, 64, OPACITY)',
  'rgba(153, 102, 255, OPACITY)',
  'rgba(199, 199, 199, OPACITY)'
];

const getLineColor = (index, opacity) => {
  return LINE_COLORS[index % LINE_COLORS.length].replace('OPACITY', opacity);
};

const LineChart = ({ labels, datasets, title }) => {
  const data = {
    labels,
    datasets: datasets.map((ds, index) => ({
      ...ds,
      fill: ds.fill !== undefined ? ds.fill : false,
      lineTension: ds.lineTension || 0.3,
      pointRadius: ds.pointRadius || 3,
      backgroundColor: ds.backgroundColor || getLineColor(index, 0.1),
      borderColor: ds.borderColor || getLineColor(index, 1),
      borderWidth: ds.borderWidth || 2
    }))
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    legend: {
      display: true,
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
      mode: 'index',
      intersect: false,
      callbacks: {
        label: (tooltipItem, data) => {
          const datasetLabel = data.datasets[tooltipItem.datasetIndex].label || '';
          return `${datasetLabel}: ${tooltipItem.yLabel}`;
        }
      }
    },
    scales: {
      xAxes: [{
        gridLines: {
          display: false
        },
        ticks: {
          fontSize: 10
        }
      }],
      yAxes: [{
        ticks: {
          beginAtZero: true,
          fontSize: 10,
          stepSize: 1
        },
        gridLines: {
          color: 'rgba(0, 0, 0, 0.05)'
        }
      }]
    },
    hover: {
      mode: 'nearest',
      intersect: false
    }
  };

  return (
    <div style={{ height: '300px', width: '100%' }}>
      <Line data={data} options={options} />
    </div>
  );
};

export default LineChart;
