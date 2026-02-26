import React, { useState, useEffect } from 'react';
import { Modal, Button, Form, Row, Col, Card, Table, Tabs, Tab } from 'react-bootstrap';
import { FaChartBar, FaDownload, FaCalendarAlt, FaTrash } from 'react-icons/fa';
import { getHistory, clearHistory } from '../utils/historyStorage';
import { generateFullReport, exportReportAsJSON, exportReportAsCSV } from '../utils/dataAnalysis';
import {
  FunctionsBarChart,
  OperatorsPieChart,
  ErrorTypesPieChart,
  HourlyDistributionChart,
  DailyTrendChart
} from './AnalyticsCharts';
import './AnalyticsDashboard.css';

const AnalyticsDashboard = ({ show, onHide }) => {
  const [history, setHistory] = useState([]);
  const [report, setReport] = useState(null);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    if (show) {
      loadData();
    }
  }, [show]);

  useEffect(() => {
    if (history.length > 0) {
      generateReport();
    }
  }, [history, startDate, endDate]);

  const loadData = () => {
    const data = getHistory();
    setHistory(data);
  };

  const generateReport = () => {
    const start = startDate ? new Date(startDate) : null;
    const end = endDate ? new Date(endDate) : null;
    if (end) {
      end.setHours(23, 59, 59, 999);
    }
    
    const newReport = generateFullReport(history, start, end);
    setReport(newReport);
  };

  const handleClearHistory = () => {
    if (window.confirm('确定要清空所有计算历史吗？此操作不可恢复。')) {
      clearHistory();
      setHistory([]);
      setReport(null);
    }
  };

  const handleExportJSON = () => {
    if (!report) return;
    
    const blob = exportReportAsJSON(report);
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `calculation-report-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleExportCSV = () => {
    if (!report) return;
    
    const blob = exportReportAsCSV(report);
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `calculation-report-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const setPresetDateRange = (days) => {
    const end = new Date();
    const start = new Date();
    start.setDate(start.getDate() - days);
    
    setEndDate(end.toISOString().split('T')[0]);
    setStartDate(start.toISOString().split('T')[0]);
  };

  return (
    <Modal
      show={show}
      onHide={onHide}
      size="xl"
      dialogClassName="analytics-modal"
      centered
    >
      <Modal.Header closeButton className="analytics-header">
        <Modal.Title>
          <FaChartBar className="me-2" />
          计算数据分析报告
        </Modal.Title>
      </Modal.Header>
      
      <Modal.Body className="analytics-body">
        {history.length === 0 ? (
          <div className="no-history">
            <h4>暂无计算历史数据</h4>
            <p>使用计算器进行一些计算后，这里将显示您的计算习惯分析。</p>
          </div>
        ) : (
          <>
            <Row className="date-filter mb-4">
              <Col md={12}>
                <Card className="filter-card">
                  <Card.Body>
                    <div className="d-flex align-items-center flex-wrap gap-3">
                      <FaCalendarAlt className="text-primary" />
                      <Form.Group className="mb-0">
                        <Form.Label className="mb-0 me-2">开始日期:</Form.Label>
                        <Form.Control
                          type="date"
                          value={startDate}
                          onChange={(e) => setStartDate(e.target.value)}
                          className="d-inline-block"
                          style={{ width: '150px' }}
                        />
                      </Form.Group>
                      <Form.Group className="mb-0">
                        <Form.Label className="mb-0 me-2">结束日期:</Form.Label>
                        <Form.Control
                          type="date"
                          value={endDate}
                          onChange={(e) => setEndDate(e.target.value)}
                          className="d-inline-block"
                          style={{ width: '150px' }}
                        />
                      </Form.Group>
                      <div className="preset-buttons">
                        <Button variant="outline-primary" size="sm" onClick={() => setPresetDateRange(7)}>近7天</Button>
                        <Button variant="outline-primary" size="sm" onClick={() => setPresetDateRange(30)}>近30天</Button>
                        <Button variant="outline-primary" size="sm" onClick={() => setPresetDateRange(90)}>近90天</Button>
                        <Button variant="outline-secondary" size="sm" onClick={() => { setStartDate(''); setEndDate(''); }}>全部</Button>
                      </div>
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            </Row>

            {report && (
              <>
                <Row className="stats-overview mb-4">
                  <Col md={3}>
                    <Card className="stat-card">
                      <Card.Body>
                        <h3>{report.totalCalculations}</h3>
                        <p>总计算次数</p>
                      </Card.Body>
                    </Card>
                  </Col>
                  <Col md={3}>
                    <Card className="stat-card">
                      <Card.Body>
                        <h3>{report.functions.length}</h3>
                        <p>使用函数种类</p>
                      </Card.Body>
                    </Card>
                  </Col>
                  <Col md={3}>
                    <Card className="stat-card">
                      <Card.Body>
                        <h3>{report.errors.totalErrors}</h3>
                        <p>错误次数</p>
                      </Card.Body>
                    </Card>
                  </Col>
                  <Col md={3}>
                    <Card className="stat-card">
                      <Card.Body>
                        <h3>{report.errors.errorRate}%</h3>
                        <p>错误率</p>
                      </Card.Body>
                    </Card>
                  </Col>
                </Row>

                <Tabs
                  activeKey={activeTab}
                  onSelect={(k) => setActiveTab(k)}
                  className="analytics-tabs mb-3"
                >
                  <Tab eventKey="overview" title="概览">
                    <Row>
                      <Col md={6} className="mb-4">
                        <Card className="chart-card">
                          <Card.Body>
                            <FunctionsBarChart data={report.functions} />
                          </Card.Body>
                        </Card>
                      </Col>
                      <Col md={6} className="mb-4">
                        <Card className="chart-card">
                          <Card.Body>
                            <OperatorsPieChart data={report.operators} />
                          </Card.Body>
                        </Card>
                      </Col>
                    </Row>
                  </Tab>
                  
                  <Tab eventKey="time" title="时间分析">
                    <Row>
                      <Col md={12} className="mb-4">
                        <Card className="chart-card">
                          <Card.Body>
                            <HourlyDistributionChart data={report.frequency.hourly} />
                          </Card.Body>
                        </Card>
                      </Col>
                      <Col md={12} className="mb-4">
                        <Card className="chart-card">
                          <Card.Body>
                            <DailyTrendChart data={report.frequency.daily} />
                          </Card.Body>
                        </Card>
                      </Col>
                    </Row>
                  </Tab>
                  
                  <Tab eventKey="errors" title="错误分析">
                    <Row>
                      <Col md={6} className="mb-4">
                        <Card className="chart-card">
                          <Card.Body>
                            <ErrorTypesPieChart data={report.errors.errorTypes} />
                          </Card.Body>
                        </Card>
                      </Col>
                      <Col md={6} className="mb-4">
                        <Card className="chart-card">
                          <Card.Body>
                            <h5 className="text-white mb-3">错误类型详情</h5>
                            <Table variant="dark" striped bordered hover>
                              <thead>
                                <tr>
                                  <th>错误类型</th>
                                  <th>次数</th>
                                  <th>占比</th>
                                </tr>
                              </thead>
                              <tbody>
                                {report.errors.errorTypes.map(([type, count]) => (
                                  <tr key={type}>
                                    <td>{type}</td>
                                    <td>{count}</td>
                                    <td>{((count / report.errors.totalErrors) * 100).toFixed(1)}%</td>
                                  </tr>
                                ))}
                              </tbody>
                            </Table>
                          </Card.Body>
                        </Card>
                      </Col>
                    </Row>
                  </Tab>
                  
                  <Tab eventKey="complexity" title="复杂度分析">
                    <Row>
                      <Col md={12}>
                        <Card className="chart-card">
                          <Card.Body>
                            <h5 className="text-white mb-3">表达式复杂度统计</h5>
                            <Row className="mb-4">
                              <Col md={6}>
                                <div className="complexity-stat">
                                  <span className="label">平均复杂度:</span>
                                  <span className="value">{report.complexity.average}</span>
                                </div>
                              </Col>
                              <Col md={6}>
                                <div className="complexity-stat">
                                  <span className="label">最高复杂度:</span>
                                  <span className="value">{report.complexity.maximum}</span>
                                </div>
                              </Col>
                            </Row>
                            <h6 className="text-white mb-3">最复杂的计算表达式</h6>
                            <Table variant="dark" striped bordered hover>
                              <thead>
                                <tr>
                                  <th>表达式</th>
                                  <th>长度</th>
                                  <th>函数数</th>
                                  <th>复杂度</th>
                                </tr>
                              </thead>
                              <tbody>
                                {report.complexity.mostComplex.map((item, index) => (
                                  <tr key={index}>
                                    <td>{item.expression}</td>
                                    <td>{item.length}</td>
                                    <td>{item.functionCount}</td>
                                    <td>{item.complexity}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </Table>
                          </Card.Body>
                        </Card>
                      </Col>
                    </Row>
                  </Tab>
                </Tabs>
              </>
            )}
          </>
        )}
      </Modal.Body>
      
      <Modal.Footer className="analytics-footer">
        <Button variant="danger" onClick={handleClearHistory} className="me-auto">
          <FaTrash className="me-2" />
          清空历史
        </Button>
        <Button variant="secondary" onClick={onHide}>关闭</Button>
        {report && (
          <>
            <Button variant="info" onClick={handleExportJSON}>
              <FaDownload className="me-2" />
              导出 JSON
            </Button>
            <Button variant="primary" onClick={handleExportCSV}>
              <FaDownload className="me-2" />
              导出 CSV
            </Button>
          </>
        )}
      </Modal.Footer>
    </Modal>
  );
};

export default AnalyticsDashboard;
