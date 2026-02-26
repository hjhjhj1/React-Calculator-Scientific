import React, { useState, useRef } from "react";
import Container from "react-bootstrap/Container";
import Row from "react-bootstrap/Row";
import Col from "react-bootstrap/Col";
import Button from "react-bootstrap/Button";
import Form from "react-bootstrap/Form";
import Tab from "react-bootstrap/Tab";
import Tabs from "react-bootstrap/Tabs";
import { IoIosSwitch } from "react-icons/io";
import { FaBackspace, FaCalculator, FaChartBar } from "react-icons/fa";
import { saveHistory, createRecord, detectUsedFunctions, detectErrorType } from "./services/historyService";
import DataAnalysis from "./components/DataAnalysis";
import "./App.css";

function App() {
  const [result, setResult] = useState("");
  const inputRef = useRef(null);
  const [show, setShow] = useState(false);

  function numberLog10() {
    const usedFunctions = detectUsedFunctions(result + 'lg');
    try {
      const res = Math.log10(parseFloat(result)).toString();
      setResult(res);
      saveHistory(createRecord(result, res, false, null, usedFunctions.concat(['log10'])));
    } catch (error) {
      const errorType = detectErrorType(result, error);
      saveHistory(createRecord(result, null, true, errorType, usedFunctions.concat(['log10'])));
      alert('计算错误');
    }
  }

  function fact() {
    const usedFunctions = detectUsedFunctions(result + '!');
    try {
      const r = factorial(parseInt(n));
      setResult(r.toString());
      saveHistory(createRecord(result, r.toString(), false, null, usedFunctions.concat(['fact'])));
    } catch (error) {
      const errorType = detectErrorType(result, error);
      saveHistory(createRecord(result, null, true, errorType, usedFunctions.concat(['fact'])));
      alert('计算错误');
    }
  }

  const n = result;

  function factorial(n) {
    if (n === 0) return 1;
    let f = 1;
    for (let i = 1; i < n; i++) {
      f = f * (i + 1);
    }
    return f;
  }

  function numberLog() {
    const usedFunctions = detectUsedFunctions(result + 'ln');
    try {
      const res = Math.log(parseFloat(result)).toString();
      setResult(res);
      saveHistory(createRecord(result, res, false, null, usedFunctions.concat(['ln'])));
    } catch (error) {
      const errorType = detectErrorType(result, error);
      saveHistory(createRecord(result, null, true, errorType, usedFunctions.concat(['ln'])));
      alert('计算错误');
    }
  }

  function exponent() {
    const usedFunctions = detectUsedFunctions(result + 'e');
    try {
      const res = Math.exp(parseFloat(result)).toString();
      setResult(res);
      saveHistory(createRecord(result, res, false, null, usedFunctions.concat(['exp'])));
    } catch (error) {
      const errorType = detectErrorType(result, error);
      saveHistory(createRecord(result, null, true, errorType, usedFunctions.concat(['exp'])));
      alert('计算错误');
    }
  }
  function sin() {
    const usedFunctions = detectUsedFunctions(result + 'sin');
    try {
      const res = Math.sin(parseFloat(result)).toString();
      setResult(res);
      saveHistory(createRecord(result, res, false, null, usedFunctions.concat(['sin'])));
    } catch (error) {
      const errorType = detectErrorType(result, error);
      saveHistory(createRecord(result, null, true, errorType, usedFunctions.concat(['sin'])));
      alert('计算错误');
    }
  }

  function inversion() {
    const usedFunctions = detectUsedFunctions(result + '1/x');
    try {
      const res = (1 / parseFloat(result)).toString();
      setResult(res);
      saveHistory(createRecord(result, res, false, null, usedFunctions.concat(['inverse'])));
    } catch (error) {
      const errorType = detectErrorType(result, error);
      saveHistory(createRecord(result, null, true, errorType, usedFunctions.concat(['inverse'])));
      alert('计算错误');
    }
  }

  function squareroot() {
    const usedFunctions = detectUsedFunctions(result + 'sqrt');
    try {
      const res = Math.sqrt(parseFloat(result)).toString();
      setResult(res);
      saveHistory(createRecord(result, res, false, null, usedFunctions.concat(['sqrt'])));
    } catch (error) {
      const errorType = detectErrorType(result, error);
      saveHistory(createRecord(result, null, true, errorType, usedFunctions.concat(['sqrt'])));
      alert('计算错误');
    }
  }

  function handleClick(e) {
    setResult(result.concat(e.target.name));
  }

  function del() {
    setResult(result.slice(0, result.length - 1));
  }

  function clear() {
    setResult("");
  }

  function calculate() {
    const usedFunctions = detectUsedFunctions(result);
    try {
      const res = eval(result).toString();
      setResult(res);
      saveHistory(createRecord(result, res, false, null, usedFunctions));
    } catch (error) {
      const errorType = detectErrorType(result, error);
      saveHistory(createRecord(result, null, true, errorType, usedFunctions));
      alert("计算错误: " + errorType);
    }
  }
  return (
    <div className="App">
      <Container fluid>
        <Tabs defaultActiveKey="calculator" id="calculator-tabs" className="mb-3">
          <Tab eventKey="calculator" title={<span><FaCalculator /> 计算器</span>}>
        <div>
          <h2> React Calculator </h2>
          <br />
          <br />
          <Row className="justify-content-md-center" xs={1} md={4} lg={4}>
            <Form>
              <input
                id="input"
                className="inputfield"
                type="text"
                value={result}
                ref={inputRef}
              ></input>

              <hr />
            </Form>
          </Row>
        </div>
        <div>
          {show ? (
            <Row className="justify-content-md-center" xs={1} md={4} lg={4}>
              <Col xs="3" md="1" lg="1" className="btn">
                <Button
                  variant="outline-primary"
                  onClick={squareroot}
                  name="7"
                  block
                >
                  Sqrt
                </Button>
              </Col>
              <Col xs="3" md="1" lg="1" className="btn">
                <Button variant="outline-primary" onClick={sin} block>
                  Sin
                </Button>
              </Col>
              <Col xs="3" md="1" lg="1" className="btn">
                <Button
                  variant="outline-primary"
                  onClick={handleClick}
                  name="3.14"
                  block
                >
                  pi
                </Button>
              </Col>
              <Col xs="3" md="1" lg="1" className="btn">
                <Button
                  variant="outline-primary"
                  onClick={handleClick}
                  name="("
                  block
                >
                  (
                </Button>
              </Col>
              <Col xs="3" md="1" lg="1" className="btn">
                <Button
                  variant="outline-primary"
                  onClick={handleClick}
                  name=")"
                  block
                >
                  )
                </Button>
              </Col>
            </Row>
          ) : null}
          <Row className="justify-content-md-center" xs={1} md={4} lg={4}>
            {show ? (
              <Col xs="3" md="1" lg="1" className="btn">
                <Button variant="outline-primary" onClick={inversion} block>
                  1/X
                </Button>
              </Col>
            ) : null}
            <Col xs="3" md="1" lg="1" className="btn">
              <Button
                variant="outline-primary"
                onClick={handleClick}
                name="7"
                block
              >
                7
              </Button>
            </Col>
            <Col xs="3" md="1" lg="1" className="btn">
              <Button
                variant="outline-primary"
                onClick={handleClick}
                name="8"
                block
              >
                8
              </Button>
            </Col>
            <Col xs="3" md="1" lg="1" className="btn">
              <Button
                variant="outline-primary"
                onClick={handleClick}
                name="9"
                block
              >
                9
              </Button>
            </Col>
            <Col xs="3" md="1" lg="1" className="btn">
              <Button
                variant="outline-primary"
                onClick={handleClick}
                name="/"
                block
              >
                /
              </Button>
            </Col>
          </Row>
          <Row className="justify-content-md-center" xs={1} md={4} lg={4}>
            {show ? (
              <Col xs="3" md="1" lg="1" className="btn">
                <Button
                  variant="outline-primary"
                  onClick={numberLog10}
                  name="lg"
                  block
                >
                  lg
                </Button>
              </Col>
            ) : null}
            <Col xs="3" md="1" lg="1" className="btn">
              <Button
                variant="outline-primary"
                onClick={handleClick}
                name="4"
                block
              >
                4
              </Button>
            </Col>
            <Col xs="3" md="1" lg="1" className="btn">
              <Button
                variant="outline-primary"
                onClick={handleClick}
                name="5"
                block
              >
                5
              </Button>
            </Col>
            <Col xs="3" md="1" lg="1" className="btn">
              <Button
                variant="outline-primary"
                onClick={handleClick}
                name="6"
                block
              >
                6
              </Button>
            </Col>
            <Col xs="3" md="1" lg="1" className="btn">
              <Button
                variant="outline-primary"
                onClick={handleClick}
                name="-"
                block
              >
                -
              </Button>
            </Col>
          </Row>
          <Row className="justify-content-md-center" xs={1} md={4} lg={4}>
            {show ? (
              <Col xs="3" md="1" lg="1" className="btn">
                <Button variant="outline-primary" onClick={numberLog} block>
                  In
                </Button>
              </Col>
            ) : null}
            <Col xs="3" md="1" lg="1" className="btn">
              <Button
                variant="outline-primary"
                onClick={handleClick}
                name="1"
                block
              >
                1
              </Button>
            </Col>
            <Col xs="3" md="1" lg="1" className="btn">
              <Button
                variant="outline-primary"
                onClick={handleClick}
                name="2"
                block
              >
                2
              </Button>
            </Col>
            <Col xs="3" md="1" lg="1" className="btn">
              <Button
                variant="outline-primary"
                onClick={handleClick}
                name="3"
                block
              >
                3
              </Button>
            </Col>
            <Col xs="3" md="1" lg="1" className="btn">
              <Button
                variant="outline-primary"
                onClick={handleClick}
                name="+"
                block
              >
                +
              </Button>
            </Col>
          </Row>
          <Row className="justify-content-md-center" xs={1} md={4} lg={4}>
            {show ? (
              <Col xs="3" md="1" lg="1" className="btn">
                <Button variant="outline-primary" onClick={exponent} block>
                  e
                </Button>
              </Col>
            ) : null}
            <Col xs="3" md="1" lg="1" className="btn">
              <Button
                variant="outline-primary"
                onClick={handleClick}
                name="0"
                block
              >
                0
              </Button>
            </Col>
            <Col xs="3" md="1" lg="1" className="btn">
              <Button
                variant="outline-primary"
                onClick={handleClick}
                name="."
                block
              >
                .
              </Button>
            </Col>
            <Col xs="3" md="1" lg="1" className="btn">
              <Button
                variant="outline-primary"
                onClick={calculate}
                name="="
                block
              >
                =
              </Button>
            </Col>
            <Col xs="3" md="1" lg="1" className="btn">
              <Button
                variant="outline-primary"
                onClick={handleClick}
                name="*"
                block
              >
                &times;
              </Button>
            </Col>
          </Row>
          <Row className="justify-content-md-center" xs={4} md={4} lg={4}>
            <Col xs="3" md="1" lg="1" className="btn">
              <Button
                variant="outline-primary"
                onClick={() => setShow(!show)}
                id="collapse"
                block
              >
                <IoIosSwitch />
              </Button>
            </Col>
            {show ? (
              <Col xs="3" md="1" lg="1" className="btn">
                <Button variant="outline-primary" onClick={fact} block>
                  X!
                </Button>
              </Col>
            ) : null}
            <Col xs="3" md="1" lg="1" className="btn">
              <Button variant="outline-primary" onClick={del} id="delete" block>
                <FaBackspace />
              </Button>
            </Col>
            <Col xs="3" md="1" lg="1" className="btn">
              <Button
                variant="outline-primary"
                onClick={clear}
                id="clear"
                block
              >
                AC
              </Button>
            </Col>
            <Col xs="3" md="1" lg="1" className="btn">
              <Button
                variant="outline-primary"
                onClick={handleClick}
                name="%"
                block
              >
                %
              </Button>
            </Col>
          </Row>
        </div>
          </Tab>
          <Tab eventKey="analysis" title={<span><FaChartBar /> 数据分析</span>}>
            <DataAnalysis />
          </Tab>
        </Tabs>
      </Container>
    </div>
  );
}
export default App;
