// Ultra‑Modern Results.jsx (with unique class names + improved layout)
import React from "react";
import { Container, Card, Row, Col, Badge } from "react-bootstrap";
import { useLocation, Link } from "react-router-dom";
import { motion } from "framer-motion";
import "../styles/QuizXResults.css"; // NEW FILE with unique class names
import AppNavbar from "../components/AppNavbar";

export default function Results() {
  const { state } = useLocation();
  const result = state?.result || {
    totalScore: 0,
    totalPossible: 0,
    details: []
  };

  const details = Array.isArray(result.details) ? result.details : [];
  const percent = result.totalPossible
    ? Math.round((result.totalScore / result.totalPossible) * 100)
    : 0;

  return (

    <>
      <AppNavbar />

      <Container className="neoResults-wrapper">
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="neoResults-card"
        >
          {/* HEADER */}
          <div className="neoHeader-section">
            <motion.h2
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="neoTitle-text"
            >
              Quiz Performance
            </motion.h2>

            {/* Animated Circular Meter */}
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.7 }}
              className="neoCircle-container"
            >
              <div
                className="neoOuter-circle"
                style={{
                  background: `conic-gradient(#00eaff ${percent * 3.6}deg, rgba(255,255,255,0.08) ${percent * 3.6}deg)`
                }}
              >
                <div className="neoInner-circle">
                  <h3 className="neoPercent-text">{percent}%</h3>
                </div>
              </div>
              <p className="neoScore-display">
                {result.totalScore}/{result.totalPossible}
              </p>
            </motion.div>
          </div>

          <hr className="neoDivider" />

          {/* BREAKDOWN */}
          <h4 className="neoBreak-title"> Question Breakdown</h4>

          {details.length > 0 ? (
            <Row>
              {details.map((d, i) => (
                <Col md={6} key={i}>
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className={`neoQ-break-card ${d.correct ? "neoCorrect" : "neoWrong"}`}
                  >
                    <Card className="neoQ-inner">
                      <Card.Body>
                        <Card.Title className="neoQ-text">
                          Q{i + 1}. {d.questionText}
                        </Card.Title>

                        <p>
                          Your Answer: {" "}
                          <Badge bg={d.correct ? "success" : "danger"}>
                            {d.selectedAnswerText || "None"}
                          </Badge>
                        </p>

                        <p>
                          Correct Answer: {" "}
                          <Badge bg="info" text="dark">
                            {d.correctAnswerText}
                          </Badge>
                        </p>
                      </Card.Body>
                    </Card>
                  </motion.div>
                </Col>
              ))}
            </Row>
          ) : (
            <p className="neoNo-data">No question details available.</p>
          )}

          {/* BUTTONS */}
          <div className="neoBtn-section">
            <Link to="/quiz" className="neoBtn outline">Retake Quiz</Link>
            <Link to="/" className="neoBtn filled">Home</Link>
          </div>
        </motion.div>
      </Container>
    </>
  );
}
