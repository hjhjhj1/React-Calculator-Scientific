import React, { useState, useMemo } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { Bar, Pie } from "react-chartjs-2";
import Card from "react-bootstrap/Card";
import Row from "react-bootstrap/Row";
import Col from "react-bootstrap/Col";
import Button from "react-bootstrap/Button";
import Form from "react-bootstrap/Form";
import { FaDownload } from "react-icons/fa";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

function DataAnalysis({ history }) {
  const [timeFilter, setTimeFilter] = useState("all");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const filteredHistory = useMemo(() => {
    const now = new Date();
    let filtered = [...history];

    switch (timeFilter) {
      case "today":
        filtered = filtered.filter(
          (item) =>
            new Date(item.timestamp).toDateString() === now.toDateString()
        );
        break;
      case "week":
        const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        filtered = filtered.filter(
          (item) => new Date(item.timestamp) >= weekAgo
        );
        break;
      case "month":
        const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        filtered = filtered.filter(
          (item) => new Date(item.timestamp) >= monthAgo
        );
        break;
      case "custom":
        if (startDate && endDate) {
          const start = new Date(startDate);
          const end = new Date(endDate + "T23:59:59");
          filtered = filtered.filter(
            (item) =>
              new Date(item.timestamp) >= start &&
              new Date(item.timestamp) <= end
          );
        }
        break;
      default:
        break;
    }

    return filtered;
  }, [history, timeFilter, startDate, endDate]);

  const statistics = useMemo(() => {
    const functionCounts = {};
    const errorCounts = {};
    let successCount = 0;
    let errorCount = 0;

    const functions = [
      "sin",
      "cos",
      "tan",
      "log",
      "ln",
      "sqrt",
      "exp",
      "fact",
      "1/X",
      "lg",
    ];

    filteredHistory.forEach((item) => {
      if (item.success) {
        successCount++;
        functions.forEach((func) => {
          if (item.expression.includes(func)) {
            functionCounts[func] = (functionCounts[func] || 0) + 1;
          }
        });
      } else {
        errorCount++;
        const errorType = item.errorType || "Unknown Error";
        errorCounts[errorType] = (errorCounts[errorType] || 0) + 1;
      }
    });

    const hourlyCounts = {};
    for (let i = 0; i < 24; i++) {
      hourlyCounts[i] = 0;
    }
    filteredHistory.forEach((item) => {
      const hour = new Date(item.timestamp).getHours();
      hourlyCounts[hour]++;
    });

    return {
      functionCounts,
      errorCounts,
      successCount,
      errorCount,
      totalCount: filteredHistory.length,
      hourlyCounts,
    };
  }, [filteredHistory]);

  const functionChartData = {
    labels: Object.keys(statistics.functionCounts),
    datasets: [
      {
        label: "使用次数",
        data: Object.values(statistics.functionCounts),
        backgroundColor: [
          "rgba(255, 99, 132, 0.8)",
          "rgba(54, 162, 235, 0.8)",
          "rgba(255, 206, 86, 0.8)",
          "rgba(75, 192, 192, 0.8)",
          "rgba(153, 102, 255, 0.8)",
          "rgba(255, 159, 64, 0.8)",
          "rgba(199, 199, 199, 0.8)",
          "rgba(83, 102, 255, 0.8)",
        ],
        borderWidth: 1,
      },
    ],
  };

  const errorChartData = {
    labels: Object.keys(statistics.errorCounts),
    datasets: [
      {
        label: "错误次数",
        data: Object.values(statistics.errorCounts),
        backgroundColor: [
          "rgba(255, 99, 132, 0.8)",
          "rgba(255, 159, 64, 0.8)",
          "rgba(255, 205, 86, 0.8)",
          "rgba(75, 192, 192, 0.8)",
        ],
        borderWidth: 1,
      },
    ],
  };

  const hourlyChartData = {
    labels: Array.from({ length: 24 }, (_, i) => `${i}:00`),
    datasets: [
      {
        label: "计算次数",
        data: Object.values(statistics.hourlyCounts),
        backgroundColor: "rgba(54, 162, 235, 0.8)",
        borderColor: "rgba(54, 162, 235, 1)",
        borderWidth: 1,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "bottom",
      },
    },
  };

  const exportReport = () => {
    const report = {
      generatedAt: new Date().toISOString(),
      timePeriod: timeFilter,
      totalCalculations: statistics.totalCount,
      successfulCalculations: statistics.successCount,
      failedCalculations: statistics.errorCount,
      successRate:
        statistics.totalCount > 0
          ? ((statistics.successCount / statistics.totalCount) * 100).toFixed(2)
          : 0,
      functionUsage: statistics.functionCounts,
      errorDistribution: statistics.errorCounts,
      hourlyDistribution: statistics.hourlyCounts,
    };

    const blob = new Blob([JSON.stringify(report, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `calculator-analysis-report-${
      new Date().toISOString().split("T")[0]
    }.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Card className="p-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h3>📊 计算历史数据分析</h3>
        <Button variant="success" onClick={exportReport}>
          <FaDownload /> 导出报告
        </Button>
      </div>

      <Form className="mb-4">
        <Row className="align-items-end">
          <Col md={3}>
            <Form.Group>
              <Form.Label>时间筛选</Form.Label>
              <Form.Control
                as="select"
                value={timeFilter}
                onChange={(e) => setTimeFilter(e.target.value)}
              >
                <option value="all">全部</option>
                <option value="today">今天</option>
                <option value="week">最近一周</option>
                <option value="month">最近一月</option>
                <option value="custom">自定义</option>
              </Form.Control>
            </Form.Group>
          </Col>
          {timeFilter === "custom" && (
            <>
              <Col md={3}>
                <Form.Group>
                  <Form.Label>开始日期</Form.Label>
                  <Form.Control
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                  />
                </Form.Group>
              </Col>
              <Col md={3}>
                <Form.Group>
                  <Form.Label>结束日期</Form.Label>
                  <Form.Control
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                  />
                </Form.Group>
              </Col>
            </>
          )}
        </Row>
      </Form>

      <Row className="mb-4">
        <Col md={4}>
          <Card className="text-center p-3 bg-primary text-white">
            <h4>总计算次数</h4>
            <h2>{statistics.totalCount}</h2>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="text-center p-3 bg-success text-white">
            <h4>成功次数</h4>
            <h2>{statistics.successCount}</h2>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="text-center p-3 bg-danger text-white">
            <h4>失败次数</h4>
            <h2>{statistics.errorCount}</h2>
          </Card>
        </Col>
      </Row>

      <Row className="mb-4">
        <Col md={6}>
          <Card className="p-3">
            <h5 className="mb-3">常用函数分布</h5>
            <div style={{ height: "300px" }}>
              {Object.keys(statistics.functionCounts).length > 0 ? (
                <Pie data={functionChartData} options={chartOptions} />
              ) : (
                <div className="d-flex align-items-center justify-content-center h-100 text-muted">
                  暂无数据
                </div>
              )}
            </div>
          </Card>
        </Col>
        <Col md={6}>
          <Card className="p-3">
            <h5 className="mb-3">错误类型分布</h5>
            <div style={{ height: "300px" }}>
              {Object.keys(statistics.errorCounts).length > 0 ? (
                <Pie data={errorChartData} options={chartOptions} />
              ) : (
                <div className="d-flex align-items-center justify-content-center h-100 text-muted">
                  暂无数据
                </div>
              )}
            </div>
          </Card>
        </Col>
      </Row>

      <Row>
        <Col md={12}>
          <Card className="p-3">
            <h5 className="mb-3">计算频率（按小时）</h5>
            <div style={{ height: "300px" }}>
              <Bar data={hourlyChartData} options={chartOptions} />
            </div>
          </Card>
        </Col>
      </Row>
    </Card>
  );
}

export default DataAnalysis;
