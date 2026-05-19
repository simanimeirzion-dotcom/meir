import React, { useState } from 'react';
import './ContactForm.css';

export default function ContactForm({ listingId, ownerName }) {
  const [form, setForm] = useState({ senderName: '', senderPhone: '', senderEmail: '', message: '' });
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatus(null);
    try {
      const res = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ listingId, ...form }),
      });
      const data = await res.json();
      if (res.ok) {
        setStatus({ type: 'success', text: `ההודעה נשלחה בהצלחה ל-${ownerName}!` });
        setForm({ senderName: '', senderPhone: '', senderEmail: '', message: '' });
      } else {
        setStatus({ type: 'error', text: data.error || 'שגיאה בשליחת ההודעה' });
      }
    } catch {
      setStatus({ type: 'error', text: 'שגיאת רשת. נסה שנית.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="contact-form-card">
      <h3 className="contact-title">📨 צור קשר עם {ownerName}</h3>
      {status && (
        <div className={`status-msg ${status.type}`}>{status.text}</div>
      )}
      <form onSubmit={handleSubmit} className="contact-form">
        <div className="form-row">
          <div className="form-group">
            <label>שם מלא *</label>
            <input
              type="text"
              name="senderName"
              value={form.senderName}
              onChange={handleChange}
              placeholder="שם מלא"
              required
            />
          </div>
          <div className="form-group">
            <label>טלפון</label>
            <input
              type="tel"
              name="senderPhone"
              value={form.senderPhone}
              onChange={handleChange}
              placeholder="050-0000000"
            />
          </div>
        </div>
        <div className="form-group">
          <label>אימייל *</label>
          <input
            type="email"
            name="senderEmail"
            value={form.senderEmail}
            onChange={handleChange}
            placeholder="your@email.com"
            required
          />
        </div>
        <div className="form-group">
          <label>הודעה *</label>
          <textarea
            name="message"
            value={form.message}
            onChange={handleChange}
            placeholder="שלום, אני מעוניין/ת בדירה. האם היא עדיין פנויה?"
            rows={4}
            required
          />
        </div>
        <button type="submit" className="btn-send" disabled={loading}>
          {loading ? 'שולח...' : '📤 שלח הודעה'}
        </button>
      </form>
    </div>
  );
}
