import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { motion } from "framer-motion";
import "../styles/AppNavbar.css"; // NEW FILE
import logo from "../assets/college-logo.png";

export default function AppNavbar() {
  const { user, doLogout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <motion.nav
      className="neo-nav-container"
      initial={{ y: -40, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
    >
      <div className="neo-nav-inner">
        {/* Brand */}
        <Link to="/" className="neo-brand">
          <div className="brand-left">
            <img src={logo} alt="Sir C.R. Reddy College" className="landing-logo" />
            <div className="brand-meta">
              <h1 className="college-name">SIR C.R. REDDY COLLEGE</h1>
              <small className="college-tag">(Autonomous) — Empowering Education & Innovation</small>
            </div>
          </div>
        </Link>

        {/* Mobile Hamburger */}
        <div
          className={`neo-menu-toggle ${menuOpen ? "active" : ""}`}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <span></span><span></span><span></span>
        </div>

        {/* Links */}
        <div className={`neo-nav-links ${menuOpen ? "open" : ""}`}>
          {!user && (
            <>
              <Link to="/login" onClick={() => setMenuOpen(false)}>Login</Link>
              <Link to="/register" onClick={() => setMenuOpen(false)}>Register</Link>
            </>
          )}

          {user && (
            <>
              {user.role === "faculty" ? (
                <Link to="/faculty-dashboard" onClick={() => setMenuOpen(false)}>
                  Dashboard
                </Link>
              ) : (
                <>
                  <Link to="/quiz" onClick={() => setMenuOpen(false)}>Take Quiz</Link>
                  <Link to="/student-dashboard" onClick={() => setMenuOpen(false)}>
                    Student Dashboard
                  </Link>
                </>
              )}

              <span className="neo-username">{user.name}</span>

              <button className="neo-logout" onClick={doLogout}>
                Logout
              </button>
            </>
          )}
        </div>
      </div>
    </motion.nav>
  );
}
