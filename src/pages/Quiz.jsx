// src/pages/Quiz.jsx
import React, { useEffect, useRef, useState } from "react";
import logo from "../assets/college-logo.png"; // keep 
import {
  Container,
  Row,
  Col,
  Button,
  ProgressBar,
  Form,
  Spinner,
} from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import axios from "../api/axiosInstance";
import { toast } from "react-toastify";
import { useAuth } from "../context/AuthContext";
import QuestionCard from "../components/QuestionCard";
import Loader from "../components/Loader";
import "../styles/QuizX.css";
import AppNavbar from "../components/AppNavbar";

export default function Quiz() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [subject, setSubject] = useState("Programming");
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [qIndex, setQIndex] = useState(0); // renamed from index -> qIndex
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [totalDuration, setTotalDuration] = useState(0);
  const [quizStarted, setQuizStarted] = useState(false);
  const [agree, setAgree] = useState(false);
  const [attemptedSubjects, setAttemptedSubjects] = useState({});
  const timerRef = useRef(null);
  const [subjects, setSubjects] = useState([]);


  const currentQuestion = questions[qIndex];

  // Fetch subject list from API
  const fetchSubjects = async () => {
    try {
      const res = await axios.get("/api/quiz/questions");
      const data = res.data?.data?.questions || [];

      // extract unique subjects
      const unique = [...new Set(data.map(q => q.subject))];

      setSubjects(unique);

      // default subject → first item if exists
      if (unique.length > 0) {
        setSubject(unique[0]);
      }

    } catch (err) {
      console.error(err);
      toast.error("Failed to load subjects");
    }
  };

  // call once
  useEffect(() => {
    fetchSubjects();
  }, []);


  // fetch questions per subject (uses existing backend /api/quiz/question?subject=...)
// fetch questions per subject
const fetchQuestions = async (s = subject) => {
  try {
    setLoading(true);

    const res = await axios.get(`/api/quiz/question?subject=${encodeURIComponent(s)}`);
    const data = res.data?.data || {};

    const shuffled = (data.questions || []).sort(() => Math.random() - 0.5);

    setQuestions(shuffled);

    // ⚡ Use backend's totalDuration DIRECTLY (DO NOT RECALCULATE)
    const durationFromAPI = Number(data.totalDuration) || 0;

    setTotalDuration(durationFromAPI);
    setTimeLeft(durationFromAPI);

    setQIndex(0);
    setAnswers({});

  } catch (err) {
    console.error(err);
    toast.error(err?.response?.data?.message || "Failed to load questions");
    setQuestions([]);
  } finally {
    setLoading(false);
  }
};


  // load attempted subjects from localStorage
  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem("attemptedSubjects") || "{}");
    setAttemptedSubjects(stored);
  }, []);

  // fetch when subject changes
  useEffect(() => {
    fetchQuestions(subject);
    // eslint-disable-next-line
  }, [subject]);


  const formatTime = sec => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };


  //Timer Logic For total duration for all questions

  useEffect(() => {
  if (!quizStarted || totalDuration <= 0) return;

  clearInterval(timerRef.current);

  timerRef.current = setInterval(() => {
    setTimeLeft(prev => {
      if (prev <= 1) {
        clearInterval(timerRef.current);
        handleFinish(true);
        return 0;
      }
      return prev - 1;
    });
  }, 1000);

  return () => clearInterval(timerRef.current);
}, [quizStarted, totalDuration]);


  const setSelected = (optionIndex) => {
    if (!currentQuestion) return;
    setAnswers(prev => ({ ...prev, [currentQuestion._id || qIndex]: optionIndex }));
  };

  const handleNext = () => {
    if (qIndex < questions.length - 1) setQIndex(i => i + 1);
  };
  const handlePrev = () => { if (qIndex > 0) setQIndex(i => i - 1); };

  const handleStart = () => {
    if (attemptedSubjects[subject]) {
      toast.warn(`You already attempted ${subject}`);
      return;
    }
    setQuizStarted(true);
  };

  const handleFinish = async (auto = false) => {
    const payload = {
      subject,
      answers: questions.map(q => ({
        question: q._id,
        selectedOptionIndex: typeof answers[q._id] === "number" ? answers[q._id] : null
      }))
    };

    try {
      setLoading(true);
      const res = await axios.post("/api/quiz/attempt", payload);
      // mark subject attempted locally
      const updated = { ...attemptedSubjects, [subject]: true };
      setAttemptedSubjects(updated);
      localStorage.setItem("attemptedSubjects", JSON.stringify(updated));

      toast.success(auto ? "Time up — submitted." : "Submitted.");
      navigate("/results", { state: { result: res.data.data } });
    } catch (err) {
      toast.error(err?.response?.data?.message || "Submission failed");
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Loader />;

  // Instructions screen
  if (!quizStarted) {
    return (


      <>
        <AppNavbar />
        <div className="main-quiz-page">
          <Container fluid className="quiz-page bg-soft py-5">
            <motion.div
              className="card-panel shadow-lg p-4 mx-auto"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
            >
              <h2 className="mb-3">Quiz Instructions</h2>
              <ul className="mb-3 instruction-list">
                <li>Time-limited quiz per subject.</li>
                <li>Each question carries marks as shown.</li>
                <li>Once submitted, answers cannot be changed.</li>
                <li>Auto-submit happens when time runs out.</li>
              </ul>

              <div className="d-flex flex-wrap align-items-center gap-3">
                <Form.Check
                  type="checkbox"
                  id="agree"
                  label="I have read and agree to the instructions."
                  checked={agree}
                  onChange={(e) => setAgree(e.target.checked)}
                  className="form-check-custom mb-3"
                />



              </div>
              <div className="start-quiz-btn">
                <Form.Select
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-auto"
                >
                  {subjects.length === 0 ? (
                    <option>Loading...</option>
                  ) : (
                    subjects.map((sub, idx) => (
                      <option key={idx} value={sub}>
                        {sub}
                      </option>
                    ))
                  )}
                </Form.Select>


                <div className="ms-auto">
                  {attemptedSubjects[subject] ? (
                    <div className="text-warning fw-semibold">
                      ⚠ You already attempted {subject}
                    </div>
                  ) : (
                    <Button variant="primary" onClick={handleStart} disabled={!agree}>
                      Start Quiz
                    </Button>
                  )}
                </div>
              </div>
            </motion.div>
          </Container>

          {/* FOOTER */}
          <footer className="faculty-footer mt-5 glass-footer">
            <Row className="align-items-center">
              <Col md={6}>
                <div className="footer-left">
                  <img src={logo} alt="logo" className="footer-logo" />
                  <div>
                    <h6>Sir C.R. Reddy College</h6>
                    <small>Autonomous • Quality Education</small>
                  </div>
                </div>
              </Col>

              <Col md={6} className="text-md-end mt-3 mt-md-0">
                <div className="footer-links">
                  <a href="https://sircrreddycollege.ac.in/" target="_blank" rel="noreferrer">Website</a>
                  <a href="https://sircrreddycollege.ac.in/contact-us/" target="_blank" rel="noreferrer">Contact</a>
                  <a href="https://sircrreddycollege.ac.in/courses/" target="_blank" rel="noreferrer">Courses</a>
                  <a href="/privacy" className="ms-2">Privacy</a>
                </div>
                <div className="mt-2 small">© {new Date().getFullYear()} Sir C.R. Reddy College</div>
              </Col>
            </Row>
          </footer>
        </div>
      </>
    );
  }

  // If quiz started but no questions
  if (!questions.length) {
    return (
      <Container className="quiz-page py-5 d-flex justify-content-center">
        <div className="card-panel shadow-lg p-4 text-center">
          <h4>No questions for {subject}</h4>
          <div className="mt-3">
            <Button variant="outline-primary" onClick={() => fetchQuestions(subject)}>Reload</Button>
          </div>
        </div>
      </Container>
    );
  }

  const overallPercent = totalDuration > 0 ? ((totalDuration - timeLeft) / totalDuration) * 100 : 0;
  const selectedIndex = answers[currentQuestion._id] ?? null;

  return (
    <>
      <AppNavbar />
      <div className="main-quiz-page">
        <Container fluid className="quiz-page py-4">
          <motion.div className="card-panel1 shadow-lg mx-auto" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            {/* Top Bar */}
            <Row className="align-items-center mb-3">
              <Col xs={8}>
                <div className="d-flex profile-container align-items-center gap-3">
                  <div className="avatar">{(user?.name || "U")[0]}</div>
                  <div>
                    <div className="fw-bold-name">{user?.name}</div>
                    <small className="text-muted">{user?.email || user?.rollNo}</small>
                  </div>
                </div>
              </Col>

              <Col xs={4} className="text-end">
                <div className="timer-box">
                  <small className="text-muted">Time Left</small>
                  <div className={`time-remaining ${timeLeft <= 10 ? "danger" : ""}`}>{formatTime(timeLeft)}</div>
                  <ProgressBar now={overallPercent} className="mt-2" />
                </div>
              </Col>
            </Row>

            <Row>
              {/* Questions area */}
              <Col lg={8} md={7}>
                <motion.div key={qIndex} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }}>
                  <QuestionCard
                    question={currentQuestion}
                    selectedIndex={selectedIndex}
                    setSelectedIndex={setSelected}
                  />
                </motion.div>

                <div className="d-flex justify-content-between mt-4">
                  <Button variant="outline-secondary" onClick={handlePrev} disabled={qIndex === 0}>← Previous</Button>

                  {qIndex === questions.length - 1 ? (
                    <Button variant="success" onClick={() => handleFinish(false)}>Finish Quiz</Button>
                  ) : (
                    <Button variant="primary" onClick={handleNext}>Next →</Button>
                  )}
                </div>
              </Col>

              {/* Sidebar */}
              <Col lg={4} md={5}>
                <div className="side-panel p-3">
                  <h6 className="mb-2 Progress">Progress</h6>
                  <small className="text-muted d-block mb-2">{qIndex + 1} / {questions.length}</small>
                  <ProgressBar now={((qIndex + 1) / questions.length) * 100} />

                  <div className="mt-3 question-grid">
                    {questions.map((q, i) => {
                      const done = typeof answers[q._id] === "number";
                      const active = i === qIndex;
                      return (
                        <button
                          key={q._id || i}
                          className={`pager-btn ${active ? "active" : ""} ${done ? "done" : ""}`}
                          onClick={() => setQIndex(i)}
                          aria-label={`Question ${i + 1}`}
                        >
                          {i + 1}
                        </button>
                      );
                    })}
                  </div>

                  <div className="mt-3 d-grid">
                    <Button variant="outline-danger" onClick={() => handleFinish(false)}>Submit Now</Button>
                  </div>
                </div>
              </Col>
            </Row>
          </motion.div>
        </Container>

        {/* FOOTER */}
        <footer className="faculty-footer mt-5 glass-footer">
          <Row className="align-items-center">
            <Col md={6}>
              <div className="footer-left">
                <img src={logo} alt="logo" className="footer-logo" />
                <div>
                  <h6>Sir C.R. Reddy College</h6>
                  <small>Autonomous • Quality Education</small>
                </div>
              </div>
            </Col>

            <Col md={6} className="text-md-end mt-3 mt-md-0">
              <div className="footer-links">
                <a href="https://sircrreddycollege.ac.in/" target="_blank" rel="noreferrer">Website</a>
                <a href="https://sircrreddycollege.ac.in/contact-us/" target="_blank" rel="noreferrer">Contact</a>
                <a href="https://sircrreddycollege.ac.in/courses/" target="_blank" rel="noreferrer">Courses</a>
                <a href="/privacy" className="ms-2">Privacy</a>
              </div>
              <div className="mt-2 small">© {new Date().getFullYear()} Sir C.R. Reddy College</div>
            </Col>
          </Row>
        </footer>

      </div>
    </>
  );
}
