// import React, { useEffect, useState } from "react";
import 'bootstrap/dist/css/bootstrap.min.css';
import * as XLSX from "xlsx";
import React, { useEffect, useState } from "react";
import logo from "../assets/college-logo.png"; // keep 
import {
  Container,
  Row,
  Col,
  Button,
  Card,
  Form,
  Table,
  InputGroup,
  FormControl,
  Badge,
  Spinner,
  Modal,
  Pagination,
} from "react-bootstrap";
import { motion } from "framer-motion";
import { toast } from "react-toastify";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell, Legend, CartesianGrid
} from "recharts";
import axios from "../api/axiosInstance";
import Loader from "../components/Loader";
import { useAuth } from "../context/AuthContext";
import Visibility from "@mui/icons-material/Visibility";
import "../styles/FacultyDashboard.css";
import AppNavbar from '../components/AppNavbar';

/* ------------------------- Small presentational button ------------------------ */
const ActionButton = ({ active, onClick, icon, label }) => (
  <Button
    variant={active ? "primary" : "light"}
    className={`d-flex align-items-center mb-2 action-btn ${active ? "active" : ""}`}
    onClick={onClick}
    size="sm"
  >
    {icon && <span className="me-2">{icon}</span>}
    {label}
  </Button>
);

/* ------------------------------ FacultyDetails ------------------------------ */
function FacultyDetails({ facultyId }) {
  const [faculty, setFaculty] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`/api/auth/faculty/${facultyId}`);
      setFaculty(res.data?.data || res.data); // adapt to your response shape
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to load profile");
    } finally {
      setLoading(false);
    }
  };



  useEffect(() => {
    if (facultyId) fetchProfile();
  }, [facultyId]);

  const [totalQuestions, setTotalQuestions] = useState(0);
  const [totalStudents, setTotalStudents] = useState(0);

  // Fetch total questions
  const fetchTotalQuestions = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/quiz/questions");
      const total = res.data?.data?.total || 0;  // backend gives "total"
      setTotalQuestions(total);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load total questions");
    }
  };

  // Fetch total students
  const fetchTotalStudents = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/reports/student-summary");
      const list = res.data?.data || [];
      setTotalStudents(list.length);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load total students");
    }
  };

  const [totalAverageScore, setTotalAverageScore] = useState(0);

const fetchAggregateSubjectStats = async () => {
  try {
    const res = await axios.get("http://localhost:5000/api/reports/aggregate-by-subject");
    const list = res.data?.data || [];

    // sum all averageScore values
    const total = list.reduce((sum, item) => sum + (item.averageScore || 0), 0);

    setTotalAverageScore(total);

  } catch (err) {
    console.error(err);
    toast.error("Failed to load aggregate subject stats");
  }
};

  // Call both APIs
  useEffect(() => {
    fetchTotalQuestions();
    fetchTotalStudents();
      fetchAggregateSubjectStats();
  }, []);

  if (loading) return <Loader />;

  return (
    <Card className="mb-3 shadow-sm">
      <Card.Body>
        <div className="d-flex align-items-center">
          <div className="profile-avatar me-3">
            {(faculty?.name || "F")[0].toUpperCase()}
          </div>
          <div>
            <h5 className="mb-1">{faculty?.name || "Faculty Name"}</h5>
            <p className="mb-1 text-muted">{faculty?.email || "email@example.com"}</p>
            <Badge bg="info" className="me-2">
              {faculty?.role?.toUpperCase() || "FACULTY"}
            </Badge>
            <small className="text-muted">
              Joined: {faculty ? new Date(faculty.createdAt).toLocaleDateString() : "--"}
            </small>
          </div>
        </div>

        <hr />

        <Row>
          <Col md={4}>
            <div className="meta-label">Total Quizzes</div>
            <div className="meta-value">{totalQuestions}</div>


          </Col>
          <Col md={4}>
            <div className="meta-label">Students</div>
            <div className="meta-value">{totalStudents}</div>
          </Col>
          <Col md={4}>
            <div className="meta-label">Avg Score</div>
            <div className="meta-value">{totalAverageScore}</div>
          </Col>
        </Row>
      </Card.Body>
    </Card>
  );
}

/* ------------------------------ StatsOverview ------------------------------ */
function StatsOverview({ stats }) {
  const chartData = [
    { name: "Questions", value: stats.totalQuestions || 0 },
    { name: "Marks", value: stats.totalMarks || 0 },
    { name: "Duration", value: stats.totalDuration || 0 },
  ];

  return (
    <Card className="mb-3 shadow-sm">
      <Card.Body>
        <h5 className="mb-3">Quick Stats</h5>

        <Row>
          <Col md={4}>
            <div className="stat-card">
              <small>Total Questions</small>
              <h4>{stats.totalQuestions ?? 0}</h4>
            </div>
          </Col>

          <Col md={4}>
            <div className="stat-card">
              <small>Total Marks</small>
              <h4>{stats.totalMarks ?? 0}</h4>
            </div>
          </Col>

          <Col md={4}>
            <div className="stat-card">
              <small>Total Assigned Duration (s)</small>
              <h4>{stats.totalDuration ?? 0}</h4>
            </div>
          </Col>
        </Row>

        {/* Chart */}
        <div style={{ height: 180, marginTop: 16 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill="#4e73df" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="mt-3 text-muted small">
          Students enrolled: <strong>{stats.students ?? 0}</strong>
        </div>
      </Card.Body>
    </Card>
  );
}




/* ------------------------------- AddQuestion ------------------------------- */
function AddQuestion({ onAdded }) {
  const [form, setForm] = useState({
    subject: "",
    questionText: "",
    options: [{ text: "" }, { text: "" }],
    correctOptionIndex: 0,
    marks: 1,
    duration: 30,
  });

  const [subjects, setSubjects] = useState([]);   // ⬅ dynamic subjects
  const [loading, setLoading] = useState(false);

  /* ------------------------- Fetch subjects from API ------------------------ */
  useEffect(() => {
    const fetchSubjects = async () => {
      try {
        const res = await axios.get("http://localhost:5000/api/quiz/questions");

        const allQuestions = res.data?.data?.questions || [];

        // Extract unique subject names
        const uniqueSubjects = [
          ...new Set(allQuestions.map((q) => q.subject.trim())),
        ];

        setSubjects(uniqueSubjects);
      } catch (err) {
        console.error("Subject load failed", err);
      }
    };

    fetchSubjects();
  }, []);

  /* ------------------------- Handle new/typed subject ------------------------ */
  const handleSubjectChange = (value) => {
    setForm({ ...form, subject: value });
  };

  /* ---------------------------- Update options ------------------------------ */
  const updateOption = (index, value) => {
    const updated = [...form.options];
    updated[index].text = value;
    setForm({ ...form, options: updated });
  };

  const addOption = () => {
    setForm({ ...form, options: [...form.options, { text: "" }] });
  };

  const removeOption = (index) => {
    if (form.options.length <= 2) return;

    const updated = form.options.filter((_, i) => i !== index);

    setForm({
      ...form,
      options: updated,
      correctOptionIndex:
        form.correctOptionIndex === index
          ? 0
          : form.correctOptionIndex > index
            ? form.correctOptionIndex - 1
            : form.correctOptionIndex,
    });
  };

  /* ---------------------------- Submit question ----------------------------- */
  const submit = async (e) => {
    e.preventDefault();

    if (!form.subject.trim()) {
      return toast.error("Please enter or select a subject");
    }

    try {
      setLoading(true);
      const res = await axios.post("/api/quiz/question", form);

      toast.success("Question added!");
      onAdded && onAdded(res.data?.data || res.data);

      setForm({
        subject: form.subject,
        questionText: "",
        options: [{ text: "" }, { text: "" }],
        correctOptionIndex: 0,
        marks: 1,
        duration: 30,
      });
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to add question");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="mb-3 shadow-sm">
      <Card.Body>
        <h5>Add Question</h5>
        <Form onSubmit={submit}>

          {/* SUBJECT */}
          <Form.Group className="mb-2">
            <Form.Label>Subject With QuizName (Select or Type New)</Form.Label>

            <Form.Control
              list="subject-list"
              placeholder="SQL Module-1"
              value={form.subject}
              onChange={(e) => handleSubjectChange(e.target.value)}
              required
            />

            {/* Dynamic subjects */}
            <datalist id="subject-list">
              {subjects.map((s, idx) => (
                <option key={idx} value={s} />
              ))}
            </datalist>
          </Form.Group>

          {/* QUESTION TEXT */}
          <Form.Group className="mb-2">
            <Form.Label>Question</Form.Label>
            <Form.Control
              as="textarea"
              rows={3}
              required
              value={form.questionText}
              onChange={(e) =>
                setForm({ ...form, questionText: e.target.value })
              }
            />
          </Form.Group>

          {/* OPTIONS */}
          <Form.Label>Enter Options and Choose Correct Option</Form.Label>
          {form.options.map((o, idx) => {
            const isCorrect = form.correctOptionIndex === idx;

            return (
              <div
                key={idx}
                className={`p-2 mb-2 rounded d-flex align-items-center ${isCorrect ? "border border-success bg-light" : "border"
                  }`}
              >
                <input
                  type="radio"
                  name="correctOption"
                  className="me-2"
                  checked={isCorrect}
                  onChange={() =>
                    setForm({ ...form, correctOptionIndex: idx })
                  }
                />

                <Form.Control
                  value={o.text}
                  onChange={(e) => updateOption(idx, e.target.value)}
                  placeholder={`Option ${idx + 1}`}
                  required
                />

                {form.options.length > 2 && (
                  <Button
                    variant="outline-danger"
                    size="sm"
                    className="ms-2"
                    onClick={() => removeOption(idx)}
                  >
                    X
                  </Button>
                )}
              </div>
            );
          })}

          <Button variant="outline-primary" size="sm" onClick={addOption}>
            + Add Option
          </Button>

          {/* MARKS + DURATION */}
          <Row className="g-2 mt-2">
            <Col md={4}>
              <Form.Group>
                <Form.Label>Marks</Form.Label>
                <Form.Control
                  type="number"
                  min={1}
                  value={form.marks}
                  onChange={(e) =>
                    setForm({ ...form, marks: Number(e.target.value) })
                  }
                />
              </Form.Group>
            </Col>

            <Col md={4}>
              <Form.Group>
                <Form.Label>Duration (s)</Form.Label>
                <Form.Control
                  type="number"
                  min={10}
                  max={600}
                  value={form.duration}
                  onChange={(e) =>
                    setForm({ ...form, duration: Number(e.target.value) })
                  }
                />
              </Form.Group>
            </Col>
          </Row>

          {/* SUBMIT */}
          <div className="d-grid mt-3">
            <Button type="submit" disabled={loading}>
              {loading ? "Saving..." : "Add Question"}
            </Button>
          </div>
        </Form>
      </Card.Body>
    </Card>
  );
}



/* ------------------------------ QuestionsView ------------------------------ */
function QuestionsView({ refreshKey }) {
  const [loading, setLoading] = useState(false);
  const [questions, setQuestions] = useState([]);
  const [subjectFilter, setSubjectFilter] = useState("");
  const [allSubjects, setAllSubjects] = useState([]);
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [totalPages, setTotalPages] = useState(1);

  // Modal States
  const [viewQuestion, setViewQuestion] = useState(null);
  const [editQuestion, setEditQuestion] = useState(null);

  /* ------------------------------ Fetch Questions ------------------------------ */
  const fetchQuestions = async (p = 1, s = subjectFilter) => {
    try {
      setLoading(true);

      let url = `/api/quiz/questions?page=${p}&limit=${limit}`;
      if (s) url += `&subject=${encodeURIComponent(s)}`;

      const res = await axios.get(url);
      const data = res.data?.data;
      const fetched = data?.questions || [];

      setQuestions(fetched);
      setTotalPages(data?.totalPages ?? 1);
      setPage(data?.page ?? 1);

      const subjectsFromAPI = [
        ...new Set(fetched.map((q) => q.subject)),
      ];
      setAllSubjects(subjectsFromAPI);
    } catch (err) {
      toast.error("Failed to fetch questions");
    } finally {
      setLoading(false);
    }
  };

  /* ------------------------------ LIVE FILTER ------------------------------ */
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchQuestions(1, subjectFilter);
    }, 300);

    return () => clearTimeout(timer);
  }, [subjectFilter]);

  /* ------------------------------ REFRESH ------------------------------ */
  useEffect(() => {
    fetchQuestions(1, subjectFilter);
  }, [refreshKey]);

  /* ------------------------------ DELETE ------------------------------ */
  const onDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete?")) return;

    try {
      await axios.delete(`/api/quiz/question/${id}`);
      toast.success("Question deleted");
      fetchQuestions(page, subjectFilter);
    } catch (err) {
      toast.error("Delete failed");
    }
  };

  /* ------------------------------ UPDATE QUESTION ------------------------------ */
  const handleUpdate = async () => {
    try {
      const id = editQuestion._id;

      const payload = {
        subject: editQuestion.subject,
        questionText: editQuestion.questionText,
        options: editQuestion.options,
        correctOptionIndex: editQuestion.correctOptionIndex,
        marks: editQuestion.marks,
        duration: editQuestion.duration,
      };

      await axios.put(`/api/quiz/question/${id}`, payload);
      toast.success("Question updated");

      setEditQuestion(null);
      fetchQuestions(page, subjectFilter);
    } catch (err) {
      toast.error(err?.response?.data?.message || "Update failed");
    }
  };

  return (
    <Card className="mb-3 shadow-sm">
      <Card.Body>
        <h5>All Questions</h5>

        <Row className="mb-3 align-items-center">
          <Col md={5}>
            <Form.Group>
              <Form.Label>Filter by Subject (Live)</Form.Label>
              <Form.Control
                list="subject-list"
                placeholder="Type or choose subject..."
                value={subjectFilter}
                onChange={(e) => setSubjectFilter(e.target.value)}
              />
              <datalist id="subject-list">
                {allSubjects.map((sub, idx) => (
                  <option value={sub} key={idx} />
                ))}
              </datalist>
            </Form.Group>
          </Col>

          <Col md={4} className="text-end">
            <Badge bg="secondary">{questions.length} shown</Badge>
          </Col>
        </Row>

        {/* ------------------------------ Table ------------------------------ */}
        {loading ? (
          <Loader />
        ) : (
          <div className="table-scroll">
            <Table hover responsive size="sm">
              <thead className="table-light">
                <tr>
                  <th>#</th>
                  <th>Question</th>
                  <th>Subject</th>
                  <th>Marks</th>
                  <th>Duration</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {questions.length ? (
                  questions.map((q, i) => (
                    <tr key={q._id}>
                      <td>{(page - 1) * limit + i + 1}</td>
                      <td>{q.questionText}</td>
                      <td>{q.subject}</td>
                      <td>{q.marks}</td>
                      <td>{q.duration}s</td>
                      <td>
                        <div className="d-flex gap-2">
                          <Button
                            size="sm"
                            variant="outline-primary"
                            onClick={() => setViewQuestion(q)}
                          >
                            View
                          </Button>

                          <Button
                            size="sm"
                            variant="outline-warning"
                            onClick={() => setEditQuestion({ ...q })}
                          >
                            Edit
                          </Button>

                          <Button
                            size="sm"
                            variant="outline-danger"
                            onClick={() => onDelete(q._id)}
                          >
                            Delete
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" className="text-center text-muted">
                      No questions found
                    </td>
                  </tr>
                )}
              </tbody>
            </Table>
          </div>
        )}

        {/* ------------------------------ Pagination ------------------------------ */}
        <div className="d-flex justify-content-center mt-2">
          <Pagination>
            <Pagination.Prev
              disabled={page <= 1}
              onClick={() => fetchQuestions(page - 1, subjectFilter)}
            />

            {[...Array(totalPages).keys()].map((p) => (
              <Pagination.Item
                key={p + 1}
                active={p + 1 === page}
                onClick={() => fetchQuestions(p + 1, subjectFilter)}
              >
                {p + 1}
              </Pagination.Item>
            ))}

            <Pagination.Next
              disabled={page >= totalPages}
              onClick={() => fetchQuestions(page + 1, subjectFilter)}
            />
          </Pagination>
        </div>

        {/* ------------------------------ VIEW MODAL ------------------------------ */}
        <Modal show={!!viewQuestion} onHide={() => setViewQuestion(null)} size="lg" centered>
          <Modal.Header closeButton>
            <Modal.Title>Question Details</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            {viewQuestion && (
              <>
                <h6>
                  {viewQuestion.subject} — {viewQuestion.marks} marks
                </h6>

                <p>{viewQuestion.questionText}</p>
                <hr />

                {viewQuestion.options.map((opt, idx) => (
                  <div key={idx} className="d-flex mb-2">
                    <strong style={{ width: 25 }}>{String.fromCharCode(65 + idx)}.</strong>
                    <div style={{ flex: 1 }}>{opt.text}</div>
                    {viewQuestion.correctOptionIndex === idx && (
                      <Badge bg="success">Correct</Badge>
                    )}
                  </div>
                ))}
              </>
            )}
          </Modal.Body>
        </Modal>

        {/* ------------------------------ EDIT MODAL ------------------------------ */}
        <Modal show={!!editQuestion} onHide={() => setEditQuestion(null)} size="lg" centered>
          <Modal.Header closeButton>
            <Modal.Title>Edit Question</Modal.Title>
          </Modal.Header>

          <Modal.Body>
            {editQuestion && (
              <>
                <Form.Group className="mb-3">
                  <Form.Label>Subject</Form.Label>
                  <Form.Control
                    value={editQuestion.subject}
                    onChange={(e) =>
                      setEditQuestion({ ...editQuestion, subject: e.target.value })
                    }
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>Question</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={3}
                    value={editQuestion.questionText}
                    onChange={(e) =>
                      setEditQuestion({ ...editQuestion, questionText: e.target.value })
                    }
                  />
                </Form.Group>

                <Form.Label>Options</Form.Label>
                {editQuestion.options.map((op, idx) => (
                  <div key={idx} className="d-flex mb-2 align-items-center">
                    <input
                      type="radio"
                      checked={editQuestion.correctOptionIndex === idx}
                      onChange={() =>
                        setEditQuestion({
                          ...editQuestion,
                          correctOptionIndex: idx,
                        })
                      }
                      className="me-2"
                    />

                    <Form.Control
                      value={op.text}
                      onChange={(e) => {
                        const updated = [...editQuestion.options];
                        updated[idx].text = e.target.value;
                        setEditQuestion({ ...editQuestion, options: updated });
                      }}
                    />
                  </div>
                ))}

                <Row className="mt-3">
                  <Col md={4}>
                    <Form.Label>Marks</Form.Label>
                    <Form.Control
                      type="number"
                      value={editQuestion.marks}
                      onChange={(e) =>
                        setEditQuestion({ ...editQuestion, marks: Number(e.target.value) })
                      }
                    />
                  </Col>
                  <Col md={4}>
                    <Form.Label>Duration (s)</Form.Label>
                    <Form.Control
                      type="number"
                      value={editQuestion.duration}
                      onChange={(e) =>
                        setEditQuestion({
                          ...editQuestion,
                          duration: Number(e.target.value),
                        })
                      }
                    />
                  </Col>
                </Row>
              </>
            )}
          </Modal.Body>

          <Modal.Footer>
            <Button variant="success" onClick={handleUpdate}>
              Save Changes
            </Button>
            <Button variant="secondary" onClick={() => setEditQuestion(null)}>
              Cancel
            </Button>
          </Modal.Footer>
        </Modal>
      </Card.Body>
    </Card>
  );
}


/* ------------------------------ Student ReportsTable ------------------------------ */



function ReportsTable({ refreshKey }) {
  const [loading, setLoading] = useState(false);
  const [reports, setReports] = useState([]);
  const [search, setSearch] = useState("");
  const [subjectFilter, setSubjectFilter] = useState("All");

  const fetchReports = async () => {
    try {
      setLoading(true);

      const res = await axios.get("/api/reports/student-summary");
      const data = res.data?.data || [];

      setReports(
        data.map((r) => ({
          rollNo: r.rollNo || "N/A",
          name: r.name || "Unknown",
          subject: r.subject,
          score: r.totalScore,
          total: r.totalPossible,
          attempts: r.attemptsCount,
          lastAttemptedAt: r.lastAttemptedAt,
        }))
      );
    } catch (err) {
      toast.error(
        err?.response?.data?.message || "Failed to load student reports"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, [refreshKey]);

  /* ------------------------------- Filtering ------------------------------- */
  const filteredReports = reports.filter((r) => {
    const q = search.trim().toLowerCase();

    const matchSearch =
      !q ||
      r.rollNo.toLowerCase().includes(q) ||
      r.name.toLowerCase().includes(q);

    const matchSubject = subjectFilter === "All" || r.subject === subjectFilter;

    return matchSearch && matchSubject;
  });

  /* ------------------------------- Export Excel ---------------------------- */
  const exportToExcel = () => {
    if (!filteredReports.length) {
      toast.error("No data to export");
      return;
    }

    // Convert to sheet-compatible format
    const excelData = filteredReports.map((r, i) => ({
      "#": i + 1,
      "Roll No": r.rollNo,
      Name: r.name,
      Subject: r.subject,
      Score: r.score,
      Total: r.total,
      Attempts: r.attempts,
      "Last Attempt":
        r.lastAttemptedAt
          ? new Date(r.lastAttemptedAt).toLocaleString()
          : "-",
    }));

    const worksheet = XLSX.utils.json_to_sheet(excelData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Student Reports");

    XLSX.writeFile(workbook, "Student_Reports.xlsx");
  };

  return (
    <Card className="mb-3 shadow-sm">
      <Card.Body>
        <div className="d-flex justify-content-between align-items-center">
          <h5>Student Reports</h5>

          {/* Export Button */}
          <Button variant="success" size="sm" style={{ fontWeight: 'bold' }} onClick={exportToExcel}>
            Export Excel
          </Button>
        </div>

        {/* Search + Filter Row */}
        <Row className="mb-2 mt-2">
          <Col md={5}>
            <InputGroup>
              <FormControl
                placeholder="Search roll no or student name..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </InputGroup>
          </Col>

          <Col md={4}>
            <Form.Select
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value)}
            >
              <option value="All">All Subjects</option>
              <option>Programming</option>
              <option>SQL</option>
              <option>Cloud</option>
              <option>Java</option>
            </Form.Select>
          </Col>

          <Col md={3} className="text-end">
            <Badge bg="secondary">{filteredReports.length} results</Badge>
          </Col>
        </Row>

        {/* Table */}
        {loading ? (
          <Loader />
        ) : (
          <div className="table-scroll">
            <Table hover responsive size="sm">
              <thead className="table-light">
                <tr>
                  <th>#</th>
                  <th>Roll No</th>
                  <th>Name</th>
                  <th>Subject</th>
                  <th>Score</th>
                  <th>Total</th>
                  <th>Attempts</th>
                  <th>Last Attempt</th>
                </tr>
              </thead>

              <tbody>
                {filteredReports.length > 0 ? (
                  filteredReports.map((r, i) => (
                    <tr key={i}>
                      <td>{i + 1}</td>
                      <td>{r.rollNo}</td>
                      <td>{r.name}</td>
                      <td>{r.subject}</td>
                      <td>{r.score}</td>
                      <td>{r.total}</td>
                      <td>{r.attempts}</td>
                      <td>
                        {r.lastAttemptedAt
                          ? new Date(r.lastAttemptedAt).toLocaleString()
                          : "-"}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="8" className="text-center text-muted">
                      No reports found
                    </td>
                  </tr>
                )}
              </tbody>
            </Table>
          </div>
        )}
      </Card.Body>
    </Card>
  );
}




/* ------------------------------- ChartsView -------------------------------- */
function ChartsView({ refreshKey }) {
  const [loading, setLoading] = useState(false);
  const [chartData, setChartData] = useState([]);
  const [pieData, setPieData] = useState([]);

  const fetch = async () => {
    try {
      setLoading(true);
      const res = await axios.get("/api/reports/aggregate-by-subject");
      const data = res.data?.data || [];

      setChartData(
        data.map((d) => ({
          name: d.subject,
          avg: d.averageScore || 0,
        }))
      );

      setPieData(
        data.map((d) => ({
          name: d.subject,
          value: d.count || 0,
        }))
      );
    } catch (err) {
      toast.error("Failed to load chart data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetch();
  }, [refreshKey]);

  if (loading) return <Loader />;

  const COLORS = ["#4e73df", "#1cc88a", "#f6c23e", "#e74a3b"];

  return (
    <Card className="mb-3 shadow-sm">
      <Card.Body>
        <h5 className="mb-3 fw-bold ">Reports — Analytics Overview</h5>

        <Row className="gy-4 d-flex justify-content-center text-center">
          {/* ----------------- BAR CHART ----------------- */}
          <Col md={7} style={{ height: 320 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} barCategoryGap="25%">
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: "12px",
                    border: "none",
                    boxShadow: "0 3px 10px rgba(0,0,0,0.1)",
                  }}
                />
                <Legend verticalAlign="top" height={36} />
                <Bar
                  dataKey="avg"
                  name="Average Score"
                  fill="#4e73df"
                  radius={[10, 10, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </Col>
        </Row>
        <Row className='d-flex justify-content-center text-center'>
          {/* ----------------- PIE CHART ----------------- */}
          <Col md={5} style={{ height: 420, width:520 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Tooltip
                  contentStyle={{
                    borderRadius: "12px",
                    border: "none",
                    boxShadow: "0 3px 10px rgba(0,0,0,0.1)",
                  }}
                />
                <Legend verticalAlign="bottom" height={36} />
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  outerRadius={90}
                  innerRadius={45}
                  paddingAngle={4}
                  label={({
                    name,
                    value,
                  }) => `${name} (${value})`}
                >
                  {pieData.map((entry, index) => (
                    <Cell
                      key={index}
                      fill={COLORS[index % COLORS.length]}
                      stroke="#fff"
                      strokeWidth={2}
                    />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </Col>

        </Row>
      </Card.Body>
    </Card>
  );
}

/* ------------------------------- Main Component ------------------------------ */
export default function FacultyDashboard({ facultyId: propFacultyId }) {
  const { user } = useAuth();
  const facultyId = propFacultyId || user?.id || user?._id;
  const [active, setActive] = useState("details"); // 'details','stats','add','questions','reports','charts'
  const [stats, setStats] = useState({});
  const [refreshKey, setRefreshKey] = useState(0);

  const fetchStats = async () => {
    try {
      const res = await axios.get("/api/quiz/stats");
      setStats(res.data?.data || { totalQuestions: 0, totalMarks: 0, totalDuration: 0, students: 0 });
    } catch (err) {
      // fallback if endpoint not present
      setStats({ totalQuestions: 0, totalMarks: 0, totalDuration: 0, students: 0 });
    }
  };

  useEffect(() => {
    fetchStats();
    // eslint-disable-next-line
  }, [refreshKey]);

  const handleQuestionAdded = (q) => {
    setRefreshKey((k) => k + 1);
    fetchStats();
  };

  return (

    <>
      <AppNavbar />
      <Container className="py-4 faculty-container">
        <motion.h2 initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="mb-4 faculty-heading">
          Faculty Dashboard
        </motion.h2>

        <Row>
          <Col md={3}>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <Card className="mb-3 sidebar-card shadow-sm">
                <Card.Body>
                  <h6 className="mb-3">Actions</h6>

                  <ActionButton active={active === "details"} onClick={() => setActive("details")} label="Profile" icon={<Visibility />} />
                  <ActionButton active={active === "stats"} onClick={() => setActive("stats")} label="Stats" />
                  <ActionButton active={active === "add"} onClick={() => setActive("add")} label="Add Question" />
                  <ActionButton active={active === "questions"} onClick={() => setActive("questions")} label="View Questions" />
                  <ActionButton active={active === "reports"} onClick={() => setActive("reports")} label="Student Reports" />
                  <ActionButton active={active === "charts"} onClick={() => setActive("charts")} label="Chart View" />

                  <hr />

                  <div className="mt-2 d-grid">
                    <Button variant="outline-secondary" size="sm" onClick={() => { fetchStats(); setRefreshKey(k => k + 1); }}>
                      Refresh Data
                    </Button>
                  </div>
                </Card.Body>
              </Card>

              <Card className="mb-3 shadow-sm">
                <Card.Body>
                  <h6 className="mb-2">Quick Summary</h6>
                  <div className="small text-muted">Questions: <strong>{stats.totalQuestions ?? 0}</strong></div>
                  <div className="small text-muted">Marks: <strong>{stats.totalMarks ?? 0}</strong></div>
                  <div className="small text-muted">Duration: <strong>{stats.totalDuration ?? 0}s</strong></div>
                  <div className="small text-muted">Students: <strong>{stats.students ?? 0}</strong></div>
                </Card.Body>
              </Card>
            </motion.div>
          </Col>

          <Col md={9}>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              {active === "details" && <FacultyDetails facultyId={facultyId} />}
              {active === "stats" && <StatsOverview stats={stats} />}
              {active === "add" && <AddQuestion onAdded={handleQuestionAdded} />}
              {active === "questions" && <QuestionsView refreshKey={refreshKey} />}
              {active === "reports" && <ReportsTable refreshKey={refreshKey} />}
              {active === "charts" && <ChartsView refreshKey={refreshKey} />}
            </motion.div>
          </Col>
        </Row>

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
      </Container>


    </>
  );
}
