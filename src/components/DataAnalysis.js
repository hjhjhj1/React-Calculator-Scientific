import React, { useState, useEffect, useMemo } from 'react';
import Container from 'react-bootstrap/Container';
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import Card from 'react-bootstrap/Card';
import Button from 'react-bootstrap/Button';
import Form from 'react-bootstrap/Form';
import Table from 'react-bootstrap/Table';
import { FaChartPie, FaChartBar, FaDownload, FaTrash, FaCalendarAlt } from 'react-icons/fa';
import PieChart from './charts/PieChart';
import BarChart from './charts/BarChart';
import LineChart from './charts/LineChart';
import {
  getHistory,
  getHistoryByTimeRange,
  clearHistory as clearHistoryService
} from '../services/historyService';
import {
  analyzeFunctionUsage,
  analyzeCalculationFrequency,
  analyzeHourlyFrequency,
  analyzeErrorTypes,
  getSummaryStatistics,
  getTopExpressions
} from '../utils/analysisUtils';

const TIME_RANGE_OPTIONS = [
  { value: 'today', label: '今天' },
  { value: 'week', label: '最近一周' },
  { value: 'month', label: '最近一月' },
  { value: 'all', label: '全部记录' }
];

const DataAnalysis = () => {
  const [history, setHistory] = useState([]);
  const [timeRange, setTimeRange] = useState('all');
  const [showReport, setShowReport] = useState(false);

  useEffect(() => {
    loadHistory();
  }, [timeRange]);

  const loadHistory = () => {
    const now = new Date();
    let startTime;

    switch (timeRange) {
      case 'today':
        startTime = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
        break;
      case 'week':
        startTime = now.getTime() - 7 * 24 * 60 * 60 * 1000;
        break;
      case 'month':
        startTime = now.getTime() - 30 * 24 * 60 * 60 * 1000;
        break;
      default:
        startTime = 0;
    }

    if (timeRange === 'all') {
      setHistory(getHistory());
    } else {
      setHistory(getHistoryByTimeRange(startTime, now.getTime()));
    }
  };

  const handleClearHistory = () => {
    if (window.confirm('确定要清除所有历史记录吗？')) {
      clearHistoryService();
      setHistory([]);
    }
  };

  const functionUsage = useMemo(() => analyzeFunctionUsage(history), [history]);
  const errorTypes = useMemo(() => analyzeErrorTypes(history), [history]);
  const hourlyFrequency = useMemo(() => analyzeHourlyFrequency(history), [history]);
  const summary = useMemo(() => getSummaryStatistics(history), [history]);
  const topExpressions = useMemo(() => getTopExpressions(history, 5), [history]);
  const dailyFrequency = useMemo(() => analyzeCalculationFrequency(history), [history]);

  const exportToJSON = () => {
    const report = {
      generatedAt: new Date().toISOString(),
      timeRange,
      summary,
      functionUsage,
      errorTypes,
      topExpressions,
      rawData: history
    };

    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    downloadFile(blob, `calculator-analysis-${new Date().toISOString().slice(0, 10)}.json`);
  };

  const exportToCSV = () => {
    let csv = '表达式,结果,是否错误,错误类型,使用函数,时间\n';

    history.forEach(record => {
      const row = [
        record.expression || '',
        record.result || '',
        record.isError ? '是' : '否',
        record.errorType || '',
        (record.usedFunctions || []).join('; '),
        new Date(record.timestamp).toLocaleString()
      ];
      csv += row.map(cell => '"' + String(cell).replace(/"/g, '""') + '"').join(',') + '\n';
    });

    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    downloadFile(blob, 'calculator-history-' + new Date().toISOString().slice(0, 10) + '.csv');
  };

  const downloadFile = (blob, filename) => {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    link.click();
  };

  if (history.length === 0) {
    return (
      <Container fluid className="mt-4">
        <Card className="text-center p-5">
          <Card.Body>
            <FaChartPie size={48} className="text-muted mb-3" />
            <h4>暂无计算历史</h4>
            <p className="text-muted">开始使用计算器进行计算后，这里会显示数据分析结果</p>
          </Card.Body>
        </Card>
      </Container>
    );
  }

  return (
    <Container fluid className="mt-4 mb-5">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h3><FaChartBar className="mr-2" />数据分析面板</h3>
        <div className="d-flex gap-2">
          <Button variant="outline-secondary" size="sm" onClick={loadHistory}>
            刷新
          </Button>
          <Button variant="outline-danger" size="sm" onClick={handleClearHistory}>
            <FaTrash className="mr-1" />清除数据
          </Button>
        </div>
      </div>

      <Row className="mb-3">
        <Col md={6}>
          <Form.Group>
            <Form.Label><FaCalendarAlt className="mr-1" />时间段筛选</Form.Label>
            <Form.Control
              as="select"
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              style={{ maxWidth: '200px' }}
            >
              {TIME_RANGE_OPTIONS.map(opt => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </Form.Control>
          </Form.Group>
        </Col>
        <Col md={6} className="text-md-right mt-md-0 mt-2">
          <Form.Label>导出报告</Form.Label>
          <div className="d-flex gap-2 justify-md-end">
            <Button variant="success" size="sm" onClick={exportToJSON}>
              <FaDownload className="mr-1" />JSON
            </Button>
            <Button variant="info" size="sm" onClick={exportToCSV}>
              <FaDownload className="mr-1" />CSV
            </Button>
          </div>
        </Col>
      </Row>

      <Row className="mb-4">
        <Col md={3} sm={6} className="mb-2">
          <Card bg="primary" text="white" className="text-center">
            <Card.Body>
              <h2>{summary.totalCalculations}</h2>
              <Card.Text>总计算次数</Card.Text>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3} sm={6} className="mb-2">
          <Card bg="success" text="white" className="text-center">
            <Card.Body>
              <h2>{summary.successRate}%</h2>
              <Card.Text>成功率</Card.Text>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3} sm={6} className="mb-2">
          <Card bg="warning" text="white" className="text-center">
            <Card.Body>
              <h2>{summary.todayCalculations}</h2>
              <Card.Text>今日计算</Card.Text>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3} sm={6} className="mb-2">
          <Card bg="info" text="white" className="text-center">
            <Card.Body>
              <h2>{summary.errorCalculations}</h2>
              <Card.Text>错误次数</Card.Text>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Row className="mb-4">
        <Col lg={6} className="mb-3">
          <Card>
            <Card.Header>常用函数分布</Card.Header>
            <Card.Body>
              {functionUsage.length > 0 ? (
                <PieChart
                  labels={functionUsage.map(f => f.name)}
                  data={functionUsage.map(f => f.count)}
                />
              ) : (
                <p className="text-center text-muted">暂无数据</p>
              )}
            </Card.Body>
          </Card>
        </Col>
        <Col lg={6} className="mb-3">
          <Card>
            <Card.Header>错误类型分布</Card.Header>
            <Card.Body>
              {errorTypes.length > 0 ? (
                <PieChart
                  labels={errorTypes.map(e => e.type)}
                  data={errorTypes.map(e => e.count)}
                />
              ) : (
                <p className="text-center text-muted">暂无错误数据</p>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Row className="mb-4">
        <Col lg={6} className="mb-3">
          <Card>
            <Card.Header>每小时计算频率</Card.Header>
            <Card.Body>
              <BarChart
                labels={hourlyFrequency.map(h => h.hour)}
                datasets={[{
                  label: '计算次数',
                  data: hourlyFrequency.map(h => h.count)
                }]}
              />
            </Card.Body>
          </Card>
        </Col>
        <Col lg={6} className="mb-3">
          <Card>
            <Card.Header>每日计算趋势</Card.Header>
            <Card.Body>
              {dailyFrequency.length > 0 ? (
                <LineChart
                  labels={dailyFrequency.map(d => d.date)}
                  datasets={[
                    {
                      label: '成功',
                      data: dailyFrequency.map(d => d.success),
                      fill: true
                    },
                    {
                      label: '错误',
                      data: dailyFrequency.map(d => d.error),
                      fill: true
                    }
                  ]}
                />
              ) : (
                <p className="text-center text-muted">暂无数据</p>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Row className="mb-4">
        <Col lg={6} className="mb-3">
          <Card>
            <Card.Header>常用函数排行</Card.Header>
            <Card.Body>
              <Table size="sm">
                <thead>
                  <tr>
                    <th>排名</th>
                    <th>函数</th>
                    <th>使用次数</th>
                    <th>占比</th>
                  </tr>
                </thead>
                <tbody>
                  {functionUsage.slice(0, 5).map((func, index) => (
                    <tr key={func.key}>
                      <td>{index + 1}</td>
                      <td>{func.name}</td>
                      <td>{func.count}</td>
                      <td>{func.percentage}%</td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </Card.Body>
          </Card>
        </Col>
        <Col lg={6} className="mb-3">
          <Card>
            <Card.Header>常用表达式</Card.Header>
            <Card.Body>
              <Table size="sm">
                <thead>
                  <tr>
                    <th>排名</th>
                    <th>表达式</th>
                    <th>使用次数</th>
                  </tr>
                </thead>
                <tbody>
                  {topExpressions.map((expr, index) => (
                    <tr key={index}>
                      <td>{index + 1}</td>
                      <td style={{ maxWidth: '150px', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {expr.expression}
                      </td>
                      <td>{expr.count}</td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Row>
        <Col>
          <Button
            variant="outline-secondary"
            size="sm"
            onClick={() => setShowReport(!showReport)}
          >
            {showReport ? '隐藏详细报告' : '显示详细报告'}
          </Button>
        </Col>
      </Row>

      {showReport && (
        <Row className="mt-3">
          <Col>
            <Card>
              <Card.Header>详细分析报告</Card.Header>
              <Card.Body>
                <pre style={{ maxHeight: '400px', overflow: 'auto', fontSize: '12px' }}>
                  {JSON.stringify({
                    summary,
                    functionUsage,
                    errorTypes,
                    topExpressions
                  }, null, 2)}
                </pre>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      )}
    </Container>
  );
};

export default DataAnalysis;
