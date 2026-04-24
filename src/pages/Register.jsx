import React, { useState } from 'react';
import { Container, Form, Button, Row, Col } from 'react-bootstrap';
import axios from '../api/axiosInstance';
import { toast } from 'react-toastify';
import { motion, AnimatePresence } from 'framer-motion';
import logo from "../assets/college-logo.png";
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';

import '../styles/Register.css';
import AppNavbar from '../components/AppNavbar';

export default function Register() {
  const [role, setRole] = useState('student');
  const [loading, setLoading] = useState(false);

  const [student, setStudent] = useState({
    name: '',
    email: '',
    password: '',
    rollNo: '',
    course: ''
  });

  const [faculty, setFaculty] = useState({ name: '', email: '', password: '' });

  const [showStudentPassword, setShowStudentPassword] = useState(false);
  const [showFacultyPassword, setShowFacultyPassword] = useState(false);

  const submitStudent = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.post('/api/auth/studentregistration', { ...student, role: 'student' });
      toast.success('Student registered successfully!');
      setStudent({ name: '', email: '', password: '', rollNo: '' });
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const submitFaculty = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.post('/api/auth/facultyregistration', { ...faculty, role: 'faculty' });
      toast.success('Faculty registered successfully!');
      setFaculty({ name: '', email: '', password: '' });
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>

      <AppNavbar />
      <div className='main-register-container'>


        <Container className="register-container d-flex align-items-center justify-content-center">
          <motion.div
            className="register-card glass-card shadow-lg p-4 w-100"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
          >
            <motion.h3
              className="text-center mb-4 register-title"
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.6 }}
            >
              Create an Account
            </motion.h3>

            <div className="tab-buttons mb-4">
              <button className={role === 'student' ? 'active' : ''} onClick={() => setRole('student')}>
                Student
              </button>
              <button className={role === 'faculty' ? 'active' : ''} onClick={() => setRole('faculty')}>
                Faculty
              </button>
            </div>

            {/* FORM SWITCHING */}
            <AnimatePresence mode="wait">
              {role === 'student' ? (
                <motion.div
                  key="student"
                  initial={{ opacity: 0, x: 40 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -40 }}
                  transition={{ duration: 0.4 }}
                >
                  <Form onSubmit={submitStudent}>
                    <Form.Group className="mb-3">
                      <Form.Label>Student Name</Form.Label>
                      <Form.Control
                        className="form-input"
                        placeholder="Enter your name"
                        required
                        value={student.name}
                        onChange={(e) => setStudent({ ...student, name: e.target.value })}
                      />
                    </Form.Group>

                    <Form.Group className="mb-3">
                      <Form.Label>Email</Form.Label>
                      <Form.Control
                        className="form-input"
                        type="email"
                        placeholder="Enter email"
                        required
                        value={student.email}
                        onChange={(e) => setStudent({ ...student, email: e.target.value })}
                      />
                    </Form.Group>

                    <Form.Group className="mb-3">
                      <Form.Label>Roll No</Form.Label>
                      <Form.Control
                        className="form-input"
                        placeholder="Enter Roll Number"
                        required
                        value={student.rollNo}
                        onChange={(e) => setStudent({ ...student, rollNo: e.target.value })}
                      />
                    </Form.Group>

                    <Form.Group className="mb-3">
                    
                      <Form.Label>Course</Form.Label>
                      <Form.Control
                         className="form-input"
                        required
                        value={student.course}
                       placeholder="Enter Your Course"
                        onChange={(e) => setStudent({ ...student, course: e.target.value })}
                      />
                    </Form.Group>

               

                    <Form.Group className="mb-3">
                      <Form.Label>Password</Form.Label>
                      <div className="password-field">
                        <Form.Control
                          className="form-input"
                          type={showStudentPassword ? "text" : "password"}
                          placeholder="Create password"
                          required
                          value={student.password}
                          onChange={(e) => setStudent({ ...student, password: e.target.value })}
                        />
                        <span
                          className="toggle-icon"
                          onClick={() => setShowStudentPassword(!showStudentPassword)}
                        >
                          {showStudentPassword ? <VisibilityOff /> : <Visibility />}
                        </span>
                      </div>
                    </Form.Group>

                    <Button className="register-btn w-100" type="submit" disabled={loading}>
                      {loading ? 'Registering...' : 'Register'}
                    </Button>
                  </Form>
                </motion.div>
              ) : (
                <motion.div
                  key="faculty"
                  initial={{ opacity: 0, x: -40 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 40 }}
                  transition={{ duration: 0.4 }}
                >
                  <Form onSubmit={submitFaculty}>
                    <Form.Group className="mb-3">
                      <Form.Label>Faculty Name</Form.Label>
                      <Form.Control
                        className="form-input"
                        placeholder="Enter your name"
                        required
                        value={faculty.name}
                        onChange={(e) => setFaculty({ ...faculty, name: e.target.value })}
                      />
                    </Form.Group>

                    <Form.Group className="mb-3">
                      <Form.Label>Email</Form.Label>
                      <Form.Control
                        className="form-input"
                        type="email"
                        placeholder="Enter email"
                        required
                        value={faculty.email}
                        onChange={(e) => setFaculty({ ...faculty, email: e.target.value })}
                      />
                    </Form.Group>

                    <Form.Group className="mb-3">
                      <Form.Label>Password</Form.Label>
                      <div className="password-field">
                        <Form.Control
                          className="form-input"
                          type={showFacultyPassword ? "text" : "password"}
                          placeholder="Create password"
                          required
                          value={faculty.password}
                          onChange={(e) => setFaculty({ ...faculty, password: e.target.value })}
                        />
                        <span
                          className="toggle-icon"
                          onClick={() => setShowFacultyPassword(!showFacultyPassword)}
                        >
                          {showFacultyPassword ? <VisibilityOff /> : <Visibility />}
                        </span>
                      </div>
                    </Form.Group>

                    <Button className="register-btn w-100" type="submit" disabled={loading}>
                      {loading ? 'Registering...' : 'Register'}
                    </Button>
                  </Form>
                </motion.div>
              )}
            </AnimatePresence>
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
