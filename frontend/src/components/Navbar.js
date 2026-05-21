import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import './Navbar.css';

export default function Navbar() {
  const location = useLocation();
  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-logo">
          🏠 שוק הנדל&quot;ן
        </Link>
        <div className="navbar-links">
          <Link to="/" className={location.pathname === '/' ? 'active' : ''}>
            חיפוש דירות
          </Link>
          <Link to="/progress" className={`btn-progress ${location.pathname === '/progress' ? 'active' : ''}`}>
            ניתוח התקדמות
          </Link>
          <Link to="/post" className={`btn-post ${location.pathname === '/post' ? 'active' : ''}`}>
            + פרסם מודעה
          </Link>
        </div>
      </div>
    </nav>
  );
}
