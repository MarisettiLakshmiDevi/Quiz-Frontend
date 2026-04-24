import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Container, Row, Col, Button, Carousel } from "react-bootstrap";
import "../styles/Landing.css";
import logo from "../assets/college-logo.png"; // keep this path (you uploaded this asset)

export default function Landing() {
  // Example curated courses (you can expand or replace with dynamic data)
  const [courses] = useState([
    {
      id: "cs",
      title: "MCA. (Master Of Computer Applications)",
      subtitle: "Cutting-edge curriculum in programming & AI",
      bullets: ["Core CS fundamentals", "Projects & Labs", "Placement support"],
      image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTZvZ_-n3Ke1w0n-8CERHY2VRVjnAHHg8WoDA&s"
    },
    {
      id: "mcom",
      title: "M.Com (Business & Accounting)",
      subtitle: "Industry-oriented commerce program",
      bullets: ["Accounting", "E-Commerce", "Internships"],
      image: "https://images.unsplash.com/photo-1559526324-593bc073d938?auto=format&fit=crop&w=1400&q=60"
    },
    {
      id: "mgt",
      title: "MBA ( Master Of Business Administration )",
      subtitle: "Management, leadership and entrepreneurship",
      bullets: ["Soft skills", "Live projects", "Industry visits"],
      image: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1400&q=60"
    }
  ]);

  useEffect(() => {
    // subtle page title improvement
    document.title = "Sir C.R. Reddy College — Quiz Master Portal";
  }, []);

  return (
    <div className="landing-neo-bg">
      <Container className="landing-neo-wrap pt-5 pb-5">
        <motion.header
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6 }}
          className="landing-neo-header"
        >
          <div className="brand-left">
            <img src={logo} alt="Sir C.R. Reddy College" className="landing-logo" />
            <div className="brand-meta">
              <h1 className="college-name">SIR C.R. REDDY COLLEGE</h1>
              <small className="college-tag">(Autonomous) — Empowering Education & Innovation</small>
            </div>
          </div>

          <nav className="brand-actions">
            <a className="link-outline" href="https://sircrreddycollege.ac.in/" target="_blank" rel="noreferrer">College Site</a>
            <Link to="/login" className="btn btn-primary-landing btn-sm ms-2">Portal Login</Link>
          </nav>
        </motion.header>

        {/* HERO + CARDS */}
        <Row className="mt-4 align-items-center">
          <Col lg={6} className="hero-col">
            <motion.div
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ duration: 0.6 }}
              className="hero-card glass-hero"
            >
              <h2 className="hero-title">Quiz Master Portal</h2>
              <p className="hero-sub">
                Take interactive quizzes, get instant analysis, and for faculty — create & manage question banks with rich analytics.
              </p>

              <div className="hero-cta">
                <Link to="/register" className="btn btn-ghost">Get Started</Link>
                <Link to="/login" className="btn btn-primary-landing ms-2">Faculty Login</Link>
              </div>

              <ul className="hero-features">
                <li>Timed quizzes with auto-submit</li>
                <li>Rich analytics and reports</li>
                <li>Faculty-friendly question editor</li>
              </ul>
            </motion.div>
          </Col>

          <Col lg={6} className="carousel-col">
            <motion.div
              initial={{ x: 20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ duration: 0.6 }}
              className="carousel-card glass-hero"
            >
              <Carousel fade indicators={false} pause={false} interval={4000}>
                {courses.map((c) => (
                  <Carousel.Item key={c.id}>
                    <div
                      className="carousel-image"
                      style={{ backgroundImage: `url(${c.image})` }}
                    />
                    <Carousel.Caption className="carousel-caption-neo">
                      <h3>{c.title}</h3>
                      <p>{c.subtitle}</p>
                      <div className="course-bullets">
                        {c.bullets.map((b, idx) => <span key={idx} className="badge-bullet">{b}</span>)}
                      </div>
                    </Carousel.Caption>
                  </Carousel.Item>
                ))}
              </Carousel>
            </motion.div>
          </Col>
        </Row>

        {/* INFO GRID */}
        <motion.section
          className="info-grid mt-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <Row>
            <Col md={4}>
              <div className="info-card glass-sm">
                <h5>About College</h5>
                <p>
                  Sir C.R. Reddy College is a prominent autonomous institution providing a range of undergraduate and postgraduate programs with emphasis on academic excellence and industry relevance.
                </p>
                <a className="learn-link" href="https://sircrreddycollege.ac.in/about-us/" target="_blank" rel="noreferrer">Learn more</a>
              </div>
            </Col>

            <Col md={4}>
              <div className="info-card glass-sm">
                <h5>Vision & Mission</h5>
                <p>
                  To provide quality education, foster critical thinking and prepare students for competitive global careers.
                </p>
                <a className="learn-link" href="https://sircrreddycollege.ac.in/vision-mission/" target="_blank" rel="noreferrer">Read vision & mission</a>
              </div>
            </Col>

            <Col md={4}>
              <div className="info-card glass-sm">
                <h5>Admissions</h5>
                <p>
                  Admissions are open for all eligible candidates. Check course eligibility, fees & process on the college website.
                </p>
                <a className="learn-link" href="https://sircrreddycollege.ac.in/admissions/" target="_blank" rel="noreferrer">Admissions info</a>
              </div>
            </Col>
          </Row>
        </motion.section>

        {/* FOOTER */}
        <footer className="landing-footer mt-5 glass-footer">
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
    </div>
  );
}
