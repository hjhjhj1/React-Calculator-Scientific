import React, { useState, useMemo } from "react";
import { Bar, Pie } from "react-chartjs-2";
import { Card, Button, Form, Row, Col, Table, Badge } from "react-bootstrap";
import {
  FaDownload,
  FaChartBar,
  FaChartPie,
  FaFilter,
  FaHistory,
} from "react-icons/fa";

const DataAnalysis = ({ history, functionMap }) => {
  const [timeRange, setTimeRange] = useState("all");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const filteredHistory = useMemo(() => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
    const monthAgo = new Date(
      now.getFullYear(),
      now.getMonth() - 1,
      now.getDate()
    );

    let start, end;
    switch (timeRange) {
      case "today":
        start = today;
        end = now;
        break;
      case "week":
        start = weekAgo;
        end = now;
        break;
      case "month":
        start = monthAgo;
        end = now;
        break;
      case "custom":
        start = startDate ? new Date(startDate) : null;
        end = endDate ? new Date(endDate + "T23:59:59") : null;
        break;
      default:
        start = null;
        end = null;
    }

    return history.filter((item) => {
      const itemDate = new Date(item.timestamp);
      if (start && itemDate < start) return false;
      if (end && itemDate > end) return false;
      return true;
    });
  }, [history, timeRange, startDate, endDate]);

  const statistics = useMemo(() => {
    const functionCounts = {};
    const errorTypes = {};
    let hourlyCounts = {};
    let dailyCounts = {};

    filteredHistory.forEach((item) => {
      if (item.usedFunction) {
        functionCounts[item.usedFunction] = (
          functionCounts[item.usedFunction] || 0
        ) + 1;
      }

      if (item.error) {
        errorTypes[item.error] = (errorTypes[item.error] || 0) + 1;
      }

      const date = new Date(item.timestamp);
      const hour = date.getHours();
      const day = date.toLocaleDateString("zh-CN");

      hourlyCounts[hour] = (hourlyCounts[hour] || 0) + 1;
      dailyCounts[day] = (dailyCounts[day] || 0) + 1;
    });

    const sortedFunctions = Object.entries(functionCounts).sort(
      (a, b) => b[1] - a[1]
    );
    const sortedErrors = Object.entries(errorTypes).sort(
      (a, b) => b[1] - a[1]
    );

    return {
      total: filteredHistory.length,
      successCount: filteredHistory.filter((i) => i.success).length,
      errorCount: filteredHistory.filter((i) => !i.success).length,
      functionCounts,
      sortedFunctions,
      errorTypes,
      sortedErrors,
      hourlyCounts,
      dailyCounts,
      successRate:
        filteredHistory.length > 0
          ? (
              (filteredHistory.filter((i) => i.success).length /
                filteredHistory.length) *
              100
            ).toFixed(1)
          : 0,
    };
  }, [filteredHistory]);

  const functionChartData = {
    labels: statistics.sortedFunctions.map(
      ([key]) => functionMap[key] || key || "基本运算"
    ),
    datasets: [
      {
        data: statistics.sortedFunctions.map(([, count]) => count),
        backgroundColor: [
          "#FF6384",
          "#36A2EB",
          "#FFCE56",
          "#4BC0C0",
          "#9966FF",
          "#FF9F40",
          "#C9CBCF",
        ],
        hoverBackgroundColor: [
          "#FF6384",
          "#36A2EB",
          "#FFCE56",
          "#4BC0C0",
          "#9966FF",
          "#FF9F40",
          "#C9CBCF",
        ],
      },
    ],
  };

  const errorChartData = {
    labels:
      statistics.sortedErrors.length > 0
        ? statistics.sortedErrors.map(([key]) =>
            key.length > 15 ? key.substring(0, 15) + "..." : key
          )
        : ["无错误"],
    datasets: [
      {
        data:
          statistics.sortedErrors.length > 0
            ? statistics.sortedErrors.map(([, count]) => count)
            : [1],
        backgroundColor: ["#FF6384", "#FF9F40", "#FFCE56", "#C9CBCF"],
      },
    ],
  };

  const hourlyChartData = {
    labels: Array.from({ length: 24 }, (_, i) => `${i}:00`),
    datasets: [
      {
        label: "计算次数",
        data: Array.from({ length: 24 }, (_, i) => statistics.hourlyCounts[i] || 0),
        backgroundColor: "rgba(54, 162, 235, 0.6)",
        borderColor: "rgba(54, 162, 235, 1)",
        borderWidth: 1,
      },
    ],
  };

  const exportToJSON = () => {
    const data = {
      exportTime: new Date().toISOString(),
      timeRange,
      statistics,
      history: filteredHistory,
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `calculator-analysis-${new Date().toISOString().split("T")[0]}.json`;
    a.click();
  };

  const exportToCSV = () => {
    const headers = ["时间", "表达式", "结果", "使用函数", "是否成功", "错误信息"];
    const rows = filteredHistory.map((item) => [
      new Date(item.timestamp).toLocaleString("zh-CN"),
      item.expression,
      item.result || "",
      functionMap[item.usedFunction] || item.usedFunction || "基本运算",
      item.success ? "是" : "否",
      item.error || "",
    ]);

    const csvContent = [
      headers.join(","),
      ...rows.map((row) => row.map((cell) => `"${cell}"`).join(",")),
    ].join("\n");

    const blob = new Blob([`\uFEFF${csvContent}`], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `calculator-history-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
  };

  const exportReport = () => {
    const report = `
计算器使用分析报告
生成时间: ${new Date().toLocaleString("zh-CN")}
时间范围: ${timeRange === "all" ? "全部" : timeRange === "today" ? "今天" : timeRange === "week" ? "本周" : timeRange === "month" ? "本月" : `自定义 (${startDate} 至 ${endDate})`}

=== 统计概览 ===
总计算次数: ${statistics.total}
成功次数: ${statistics.successCount}
失败次数: ${statistics.errorCount}
成功率: ${statistics.successRate}%

=== 函数使用排行 ===
${statistics.sortedFunctions.map(([func, count], i) => `${i + 1}. ${functionMap[func] || func || "基本运算"}: ${count}次`).join("\n")}

=== 错误类型分布 ===
${statistics.sortedErrors.length > 0 ? statistics.sortedErrors.map(([error, count], i) => `${i + 1}. ${error}: ${count}次`).join("\n") : "无错误记录"}

=== 计算时段分布 ===
${Object.entries(statistics.hourlyCounts)
  .sort((a, b) => a[0] - b[0])
  .map(([hour, count]) => `${hour}:00 - ${hour}:59: ${count}次`)
  .join("\n")}
    `.trim();

    const blob = new Blob([report], { type: "text/plain;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `analysis-report-${new Date().toISOString().split("T")[0]}.txt`;
    a.click();
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: true,
  };

  const pieOptions = {
    ...chartOptions,
    legend: {
      position: "right",
    },
    title: {
      display: true,
      text: "常用函数统计",
    },
  };

  const errorPieOptions = {
    ...chartOptions,
    legend: {
      position: "right",
    },
    title: {
      display: true,
      text: "错误类型统计",
    },
  };

  const barOptions = {
    ...chartOptions,
    legend: {
      position: "top",
    },
    title: {
      display: true,
      text: "各时段计算次数",
    },
    scales: {
      yAxes: [
        {
          ticks: {
            beginAtZero: true,
          },
        },
      ],
    },
  };

  return (
    <div className="data-analysis p-4">
      <h3 className="mb-4">
        <FaChartBar /> 数据分析面板
      </h3>

      <Card className="mb-4">
        <Card.Header>
          <FaFilter /> 时间筛选
        </Card.Header>
        <Card.Body>
          <Row className="align-items-center">
            <Col md={4}>
              <Form.Group>
                <Form.Control
                  as="select"
                  value={timeRange}
                  onChange={(e) => setTimeRange(e.target.value)}
                >
                  <option value="all">全部时间</option>
                  <option value="today">今天</option>
                  <option value="week">最近一周</option>
                  <option value="month">最近一月</option>
                  <option value="custom">自定义范围</option>
                </Form.Control>
              </Form.Group>
            </Col>
            {timeRange === "custom" && (
              <>
                <Col md={3}>
                  <Form.Group>
                    <Form.Control
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                    />
                  </Form.Group>
                </Col>
                <Col md={1} className="text-center">
                  至
                </Col>
                <Col md={3}>
                  <Form.Group>
                    <Form.Control
                      type="date"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                    />
                  </Form.Group>
                </Col>
              </>
            )}
            <Col md={2} className="text-right">
              <Badge variant="info" className="p-2">
                共 {filteredHistory.length} 条记录
              </Badge>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      <Row className="mb-4">
        <Col md={3}>
          <Card className="text-center bg-primary text-white">
            <Card.Body>
              <h4>{statistics.total}</h4>
              <p>总计算次数</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-center bg-success text-white">
            <Card.Body>
              <h4>{statistics.successCount}</h4>
              <p>成功次数</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-center bg-danger text-white">
            <Card.Body>
              <h4>{statistics.errorCount}</h4>
              <p>错误次数</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-center bg-info text-white">
            <Card.Body>
              <h4>{statistics.successRate}%</h4>
              <p>成功率</p>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Row className="mb-4">
        <Col md={6}>
          <Card>
            <Card.Header>
              <FaChartPie /> 函数使用分布
            </Card.Header>
            <Card.Body>
              {statistics.sortedFunctions.length > 0 ? (
                <Pie data={functionChartData} options={pieOptions} />
              ) : (
                <p className="text-center text-muted">暂无数据</p>
              )}
            </Card.Body>
          </Card>
        </Col>
        <Col md={6}>
          <Card>
            <Card.Header>
              <FaChartPie /> 错误类型分布
            </Card.Header>
            <Card.Body>
              <Pie data={errorChartData} options={errorPieOptions} />
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Card className="mb-4">
        <Card.Header>
          <FaChartBar /> 计算时段分布（按小时）
        </Card.Header>
        <Card.Body>
          <Bar data={hourlyChartData} options={barOptions} />
        </Card.Body>
      </Card>

      <Card className="mb-4">
        <Card.Header>
          <FaDownload /> 导出分析报告
        </Card.Header>
        <Card.Body>
          <Button variant="primary" onClick={exportToJSON} className="mr-2 mb-2">
            导出 JSON
          </Button>
          <Button variant="success" onClick={exportToCSV} className="mr-2 mb-2">
            导出 CSV
          </Button>
          <Button variant="info" onClick={exportReport} className="mb-2">
            导出分析报告 (TXT)
          </Button>
        </Card.Body>
      </Card>

      <Card>
        <Card.Header>
          <FaHistory /> 常用函数排行
        </Card.Header>
        <Card.Body>
          {statistics.sortedFunctions.length > 0 ? (
            <Table striped bordered hover>
              <thead>
                <tr>
                  <th>排名</th>
                  <th>函数名称</th>
                  <th>使用次数</th>
                  <th>占比</th>
                </tr>
              </thead>
              <tbody>
                {statistics.sortedFunctions.map(([func, count], index) => (
                  <tr key={func}>
                    <td>
                      {index === 0 ? "🥇" : index === 1 ? "🥈" : index === 2 ? "🥉" : index + 1}
                    </td>
                    <td>{functionMap[func] || func || "基本运算"}</td>
                    <td>{count}</td>
                    <td>
                      {statistics.total > 0
                        ? ((count / statistics.total) * 100).toFixed(1)
                        : 0}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          ) : (
            <p className="text-center text-muted">暂无数据，请先进行一些计算</p>
          )}
        </Card.Body>
      </Card>
    </div>
  );
};

export default DataAnalysis;
