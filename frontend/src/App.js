import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import HomePage from './pages/HomePage';
import ListingPage from './pages/ListingPage';
import PostListingPage from './pages/PostListingPage';
import ProgressAnalysisPage from './pages/ProgressAnalysisPage';
import './App.css';

export default function App() {
  return (
    <BrowserRouter>
      <div className="app">
        <Navbar />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/listing/:id" element={<ListingPage />} />
            <Route path="/post" element={<PostListingPage />} />
            <Route path="/progress" element={<ProgressAnalysisPage />} />
          </Routes>
        </main>
        <footer className="footer">
          <p>© 2024 שוק הנדל"ן | כל הזכויות שמורות</p>
        </footer>
      </div>
    </BrowserRouter>
  );
}
