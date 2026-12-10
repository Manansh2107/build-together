import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { AppContext } from '../../context/AppContext';
import './Footer.css';

export const Footer = () => {
  const { currentUser } = useContext(AppContext);
  const navigate = useNavigate();

  const handleLockedFooterClick = (label) => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    navigate('/sign-in', {
      state: {
        message: `Please sign in or create an account first to open "${label}".`,
      },
    });
  };

  return (
    <footer className="footer">
      <div className="container footer-container">
        <div className="footer-brand-col">
          <div className="footer-brand">
            <span>BUILD <strong>TOGETHER</strong></span>
          </div>
          <p className="footer-desc">
            A simple, polished student project collaboration platform enabling university students to discover projects, match with peers, and track progress together.
          </p>
        </div>

        <div className="footer-links-col">
          <h4 className="footer-title">Platform</h4>
          {currentUser ? (
            <>
              <Link to="/">Home</Link>
              <Link to="/how-it-works">How It Works</Link>
              <Link to="/explore">Explore Projects</Link>
              <Link to="/find-teammates">Find Teammates</Link>
            </>
          ) : (
            <>
              <button type="button" className="footer-locked-link" onClick={() => handleLockedFooterClick('Home')}>
                <Lock size={12} /> Home
              </button>
              <button type="button" className="footer-locked-link" onClick={() => handleLockedFooterClick('How It Works')}>
                <Lock size={12} /> How It Works
              </button>
              <button type="button" className="footer-locked-link" onClick={() => handleLockedFooterClick('Explore Projects')}>
                <Lock size={12} /> Explore Projects
              </button>
              <button type="button" className="footer-locked-link" onClick={() => handleLockedFooterClick('Find Teammates')}>
                <Lock size={12} /> Find Teammates
              </button>
            </>
          )}
        </div>

        <div className="footer-links-col">
          <h4 className="footer-title">Student Hub</h4>
          {currentUser ? (
            <>
              <Link to="/create-project">Create Project</Link>
              <Link to="/my-projects">My Projects</Link>
              <Link to="/dashboard">Dashboard</Link>
              <Link to="/notifications">Notifications</Link>
            </>
          ) : (
            <>
              <Link to="/sign-in">Sign In</Link>
              <Link to="/sign-up">Create Account</Link>
              <button type="button" className="footer-locked-link" onClick={() => handleLockedFooterClick('Dashboard')}>
                <Lock size={12} /> Dashboard
              </button>
              <button type="button" className="footer-locked-link" onClick={() => handleLockedFooterClick('My Projects')}>
                <Lock size={12} /> My Projects
              </button>
            </>
          )}
        </div>

        <div className="footer-links-col">
          <h4 className="footer-title">About Platform</h4>
          <p className="footer-info">Computer Science Project</p>
          <p className="footer-info">Theme: Evergreen & Copper</p>
          <p className="footer-info">Stack: React + Vite + CSS</p>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="container footer-bottom-container">
          <p>© {new Date().getFullYear()} BuildTogether. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};
