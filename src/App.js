import React, { useState, useRef } from "react";
import Container from "react-bootstrap/Container";
import Row from "react-bootstrap/Row";
import Col from "react-bootstrap/Col";
import Button from "react-bootstrap/Button";
import Form from "react-bootstrap/Form";
import { IoIosSwitch, IoIosAnalytics } from "react-icons/io";
import { FaBackspace } from "react-icons/fa";
import DataAnalysis from "./DataAnalysis";
import "./App.css";

function App() {
  const [result, setResult] = useState("");
  const inputRef = useRef(null);
  const [show, setShow] = useState(false);
  const [showAnalysis, setShowAnalysis] = useState(false);
  const [history, setHistory] = useState([]);

  const functionMap = {
    sqrt: "平方根",
    sin: "正弦",
    cos: "余弦",
    tan: "正切",
    asin: "反正弦",
    acos: "反余弦",
    atan: "反正切",
    ln: "自然对数",
    lg: "常用对数",
    log: "对数",
    exp: "指数函数",
    fact: "阶乘",
    inverse: "倒数",
    pi: "圆周率",
    basic: "基本运算"
  };

  const recordCalculation = (expression, result, usedFunction = null, error = null) => {
    const record = {
      id: Date.now(),
      expression,
      result,
      timestamp: new Date().toISOString(),
      usedFunction,
      error,
      success: !error,
    };
    setHistory(prev => [record, ...prev]);
  };

  function numberLog10() {
    const expr = `log10(${result})`;
    try {
      const res = Math.log10(parseFloat(result)).toString();
      setResult(res);
      recordCalculation(expr, res, "lg");
    } catch (error) {
      const errMsg = "对数计算错误";
      recordCalculation(expr, null, "lg", errMsg);
      alert(errMsg);
    }
  }

  function fact() {
    const expr = `${result}!`;
    try {
      const n = parseInt(result);
      if (isNaN(n) || n < 0) {
        throw new Error("无效的阶乘输入");
      }
      const r = factorial(n);
      setResult(r.toString());
      recordCalculation(expr, r.toString(), "fact");
    } catch (error) {
      recordCalculation(expr, null, "fact", error.message);
      alert(error.message);
    }
  }

  function factorial(n) {
    if (n === 0) return 1;
    let f = 1;
    for (let i = 1; i < n; i++) {
      f = f * (i + 1);
    }
    return f;
  }

  function numberLog() {
    const expr = `ln(${result})`;
    try {
      const res = Math.log(parseFloat(result)).toString();
      setResult(res);
      recordCalculation(expr, res, "ln");
    } catch (error) {
      const errMsg = "自然对数计算错误";
      recordCalculation(expr, null, "ln", errMsg);
      alert(errMsg);
    }
  }

  function exponent() {
    const expr = `e^${result}`;
    try {
      const res = Math.exp(parseFloat(result)).toString();
      setResult(res);
      recordCalculation(expr, res, "exp");
    } catch (error) {
      const errMsg = "指数计算错误";
      recordCalculation(expr, null, "exp", errMsg);
      alert(errMsg);
    }
  }

  function sin() {
    const expr = `sin(${result})`;
    try {
      const res = Math.sin(parseFloat(result)).toString();
      setResult(res);
      recordCalculation(expr, res, "sin");
    } catch (error) {
      const errMsg = "正弦计算错误";
      recordCalculation(expr, null, "sin", errMsg);
      alert(errMsg);
    }
  }

  function cos() {
    const expr = `cos(${result})`;
    try {
      const res = Math.cos(parseFloat(result)).toString();
      setResult(res);
      recordCalculation(expr, res, "cos");
    } catch (error) {
      const errMsg = "余弦计算错误";
      recordCalculation(expr, null, "cos", errMsg);
      alert(errMsg);
    }
  }

  function tan() {
    const expr = `tan(${result})`;
    try {
      const res = Math.tan(parseFloat(result)).toString();
      setResult(res);
      recordCalculation(expr, res, "tan");
    } catch (error) {
      const errMsg = "正切计算错误";
      recordCalculation(expr, null, "tan", errMsg);
      alert(errMsg);
    }
  }

  function asin() {
    const expr = `asin(${result})`;
    try {
      const num = parseFloat(result);
      if (num < -1 || num > 1) {
        throw new Error("输入范围必须在[-1, 1]之间");
      }
      const res = Math.asin(num).toString();
      setResult(res);
      recordCalculation(expr, res, "asin");
    } catch (error) {
      const errMsg = error.message || "反正弦计算错误";
      recordCalculation(expr, null, "asin", errMsg);
      alert(errMsg);
    }
  }

  function acos() {
    const expr = `acos(${result})`;
    try {
      const num = parseFloat(result);
      if (num < -1 || num > 1) {
        throw new Error("输入范围必须在[-1, 1]之间");
      }
      const res = Math.acos(num).toString();
      setResult(res);
      recordCalculation(expr, res, "acos");
    } catch (error) {
      const errMsg = error.message || "反余弦计算错误";
      recordCalculation(expr, null, "acos", errMsg);
      alert(errMsg);
    }
  }

  function atan() {
    const expr = `atan(${result})`;
    try {
      const res = Math.atan(parseFloat(result)).toString();
      setResult(res);
      recordCalculation(expr, res, "atan");
    } catch (error) {
      const errMsg = "反正切计算错误";
      recordCalculation(expr, null, "atan", errMsg);
      alert(errMsg);
    }
  }

  function inversion() {
    const expr = `1/${result}`;
    try {
      const num = parseFloat(result);
      if (num === 0) {
        throw new Error("除数不能为零");
      }
      const res = (1 / num).toString();
      setResult(res);
      recordCalculation(expr, res, "inverse");
    } catch (error) {
      recordCalculation(expr, null, "inverse", error.message);
      alert(error.message);
    }
  }

  function squareroot() {
    const expr = `sqrt(${result})`;
    try {
      const num = parseFloat(result);
      if (num < 0) {
        throw new Error("负数不能开平方");
      }
      const res = Math.sqrt(num).toString();
      setResult(res);
      recordCalculation(expr, res, "sqrt");
    } catch (error) {
      recordCalculation(expr, null, "sqrt", error.message);
      alert(error.message);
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

  function detectUsedFunction(expression) {
    const functionPatterns = {
      sqrt: /sqrt|√/i,
      asin: /asin/i,
      acos: /acos/i,
      atan: /atan/i,
      sin: /sin(?!=)/i,
      cos: /cos(?!=)/i,
      tan: /tan(?!=)/i,
      log: /log/i,
      ln: /ln/i,
      exp: /exp|e\^/i,
      fact: /!/,
      inverse: /1\//,
    };

    for (const [func, pattern] of Object.entries(functionPatterns)) {
      if (pattern.test(expression)) {
        return func;
      }
    }
    return null;
  }

  function calculate() {
    const expr = result;
    try {
      const evalResult = eval(result).toString();
      setResult(evalResult);
      const usedFunc = detectUsedFunction(expr);
      recordCalculation(expr, evalResult, usedFunc);
    } catch (error) {
      const errMsg = "表达式错误，请清除后重新输入";
      recordCalculation(expr, null, null, errMsg);
      alert(errMsg);
    }
  }

  return (
    <div className="App">
      <Container fluid>
        <div>
          <h2> React Calculator </h2>
          <Button
            variant="outline-info"
            onClick={() => setShowAnalysis(!showAnalysis)}
            className="mb-3"
          >
            <IoIosAnalytics /> {showAnalysis ? "隐藏分析" : "数据分析"}
          </Button>
          <br />
          <br />
          {showAnalysis ? (
            <DataAnalysis history={history} functionMap={functionMap} />
          ) : (
            <>
              <Row className="justify-content-md-center" xs={1} md={4} lg={4}>
                <Form>
                  <input
                    id="input"
                    className="inputfield"
                    type="text"
                    value={result}
                    ref={inputRef}
                    readOnly
                  ></input>

                  <hr />
                </Form>
              </Row>
              <div>
                {show ? (
                  <>
                    <Row className="justify-content-md-center" xs={1} md={4} lg={4}>
                      <Col xs="3" md="1" lg="1" className="btn">
                        <Button
                          variant="outline-primary"
                          onClick={squareroot}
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
                        <Button variant="outline-primary" onClick={cos} block>
                          Cos
                        </Button>
                      </Col>
                      <Col xs="3" md="1" lg="1" className="btn">
                        <Button variant="outline-primary" onClick={tan} block>
                          Tan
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
                    </Row>
                    <Row className="justify-content-md-center" xs={1} md={4} lg={4}>
                      <Col xs="3" md="1" lg="1" className="btn">
                        <Button variant="outline-primary" onClick={asin} block>
                          asin
                        </Button>
                      </Col>
                      <Col xs="3" md="1" lg="1" className="btn">
                        <Button variant="outline-primary" onClick={acos} block>
                          acos
                        </Button>
                      </Col>
                      <Col xs="3" md="1" lg="1" className="btn">
                        <Button variant="outline-primary" onClick={atan} block>
                          atan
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
                  </>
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
                        ln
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
            </>
          )}
        </div>
      </Container>
    </div>
  );
}
export default App;
