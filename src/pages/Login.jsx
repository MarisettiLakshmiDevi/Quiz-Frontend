import React, { useState } from 'react';
import axios from '../api/axiosInstance';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import logo from "../assets/college-logo.png"; // keep 
import '../styles/Login.css';

import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import AppNavbar from '../components/AppNavbar';
import { Col, Row } from 'react-bootstrap';

export default function Login() {
  const [key, setKey] = useState('student');
  const [loading, setLoading] = useState(false);

  const [studentForm, setStudentForm] = useState({ email: '', password: '' });
  const [facultyForm, setFacultyForm] = useState({ email: '', password: '' });

  const [showStudentPassword, setShowStudentPassword] = useState(false);
  const [showFacultyPassword, setShowFacultyPassword] = useState(false);

  const { login } = useAuth();

  const submitStudent = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await axios.post('/api/auth/studentlogin', { ...studentForm, role: 'student' });
      const { token, user } = res.data;
      login({ token, user });
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const submitFaculty = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await axios.post('/api/auth/facultylogin', { ...facultyForm, role: 'faculty' });
      const { token, user } = res.data;
      login({ token, user });
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <AppNavbar />
      <div className="main-login-container">
        <div className="login-container">
          <div className="login-card">
            <h2 className="login-title">Welcome Back 👋</h2>

            <div className="tab-buttons">
              <button className={key === 'student' ? 'active' : ''} onClick={() => setKey('student')}>
                Student
              </button>
              <button className={key === 'faculty' ? 'active' : ''} onClick={() => setKey('faculty')}>
                Faculty
              </button>
            </div>

            {key === 'student' ? (
              <form onSubmit={submitStudent}>
                <label>Email</label>
                <input
                  type="email"
                  required
                  placeholder="Enter Mail"
                  value={studentForm.email}
                  onChange={(e) => setStudentForm({ ...studentForm, email: e.target.value })}
                />

                <label>Password</label>
                <div className="password-field">
                  <input
                    type={showStudentPassword ? "text" : "password"}
                    required
                    placeholder="Enter Password"
                    value={studentForm.password}
                    onChange={(e) => setStudentForm({ ...studentForm, password: e.target.value })}
                  />
                  <span
                    className="toggle-icon"
                    onClick={() => setShowStudentPassword(!showStudentPassword)}
                  >
                    {showStudentPassword ? <VisibilityOff /> : <Visibility />}
                  </span>
                </div>

                <button className='login-btn' type="submit" disabled={loading}>
                  {loading ? 'Logging in...' : 'Login'}
                </button>
              </form>
            ) : (
              <form onSubmit={submitFaculty}>
                <label>Email</label>
                <input
                  type="email"
                  required
                  placeholder="Enter Mail"
                  value={facultyForm.email}
                  onChange={(e) => setFacultyForm({ ...facultyForm, email: e.target.value })}
                />

                <label>Password</label>
                <div className="password-field">
                  <input
                    type={showFacultyPassword ? "text" : "password"}
                    required
                    placeholder="Enter Password"
                    value={facultyForm.password}
                    onChange={(e) => setFacultyForm({ ...facultyForm, password: e.target.value })}
                  />
                  <span
                    className="toggle-icon"
                    onClick={() => setShowFacultyPassword(!showFacultyPassword)}
                  >
                    {showFacultyPassword ? <VisibilityOff /> : <Visibility />}
                  </span>
                </div>

                <button className='login-btn' type="submit" disabled={loading}>
                  {loading ? 'Logging in...' : 'Login'}
                </button>
              </form>
            )}
          </div>


        </div>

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

    </>);
}
