import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './PostListingPage.css';

const INITIAL = {
  title: '', description: '', price: '', rooms: '', size: '',
  address: '', city: '', floor: '0', type: 'apartment',
  availableFrom: '', ownerName: '', ownerPhone: '', ownerEmail: '',
  parking: false, elevator: false, furnished: false,
};

export default function PostListingPage() {
  const [form, setForm] = useState(INITIAL);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm(f => ({ ...f, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/listings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          price: Number(form.price),
          rooms: Number(form.rooms),
          size: Number(form.size),
          floor: Number(form.floor),
        }),
      });
      const data = await res.json();
      if (res.ok) {
        navigate(`/listing/${data.id}`);
      } else {
        setError(data.error || 'שגיאה בפרסום המודעה');
      }
    } catch {
      setError('שגיאת רשת. נסה שנית.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="post-page">
      <div className="post-header">
        <h1>פרסום מודעה חדשה</h1>
        <p>מלא את הפרטים ומודעתך תפורסם מיידית</p>
      </div>

      {error && <div className="post-error">⚠️ {error}</div>}

      <form className="post-form" onSubmit={handleSubmit}>
        <section className="form-section">
          <h2>🏠 פרטי הנכס</h2>
          <div className="form-grid">
            <div className="form-group full">
              <label>כותרת המודעה *</label>
              <input type="text" name="title" value={form.title} onChange={handleChange}
                placeholder="למשל: דירת 3 חדרים מרווחת בתל אביב" required />
            </div>
            <div className="form-group full">
              <label>תיאור</label>
              <textarea name="description" value={form.description} onChange={handleChange}
                rows={4} placeholder="תאר את הדירה, הסביבה, המיוחד בה..." />
            </div>
            <div className="form-group">
              <label>סוג נכס *</label>
              <select name="type" value={form.type} onChange={handleChange}>
                <option value="apartment">דירה</option>
                <option value="studio">סטודיו</option>
                <option value="penthouse">פנטהאוז</option>
                <option value="house">בית פרטי</option>
                <option value="room">חדר</option>
              </select>
            </div>
            <div className="form-group">
              <label>מחיר לחודש (₪) *</label>
              <input type="number" name="price" value={form.price} onChange={handleChange}
                placeholder="5000" min="0" required />
            </div>
            <div className="form-group">
              <label>מספר חדרים *</label>
              <input type="number" name="rooms" value={form.rooms} onChange={handleChange}
                placeholder="3" min="1" max="20" required />
            </div>
            <div className="form-group">
              <label>שטח (מ"ר) *</label>
              <input type="number" name="size" value={form.size} onChange={handleChange}
                placeholder="80" min="1" required />
            </div>
            <div className="form-group">
              <label>קומה</label>
              <input type="number" name="floor" value={form.floor} onChange={handleChange}
                placeholder="3" min="0" />
            </div>
            <div className="form-group">
              <label>תאריך כניסה</label>
              <input type="date" name="availableFrom" value={form.availableFrom} onChange={handleChange} />
            </div>
          </div>
          <div className="checkbox-row">
            <label className="checkbox-label">
              <input type="checkbox" name="parking" checked={form.parking} onChange={handleChange} />
              🚗 חניה
            </label>
            <label className="checkbox-label">
              <input type="checkbox" name="elevator" checked={form.elevator} onChange={handleChange} />
              🛗 מעלית
            </label>
            <label className="checkbox-label">
              <input type="checkbox" name="furnished" checked={form.furnished} onChange={handleChange} />
              🛋 מרוהטת
            </label>
          </div>
        </section>

        <section className="form-section">
          <h2>📍 מיקום</h2>
          <div className="form-grid">
            <div className="form-group">
              <label>עיר *</label>
              <input type="text" name="city" value={form.city} onChange={handleChange}
                placeholder="תל אביב" required />
            </div>
            <div className="form-group full">
              <label>כתובת מלאה *</label>
              <input type="text" name="address" value={form.address} onChange={handleChange}
                placeholder="רחוב הרצל 10, תל אביב" required />
            </div>
          </div>
        </section>

        <section className="form-section">
          <h2>👤 פרטי יצירת קשר</h2>
          <div className="form-grid">
            <div className="form-group">
              <label>שם מלא *</label>
              <input type="text" name="ownerName" value={form.ownerName} onChange={handleChange}
                placeholder="ישראל ישראלי" required />
            </div>
            <div className="form-group">
              <label>טלפון *</label>
              <input type="tel" name="ownerPhone" value={form.ownerPhone} onChange={handleChange}
                placeholder="050-0000000" required />
            </div>
            <div className="form-group">
              <label>אימייל *</label>
              <input type="email" name="ownerEmail" value={form.ownerEmail} onChange={handleChange}
                placeholder="your@email.com" required />
            </div>
          </div>
        </section>

        <button type="submit" className="btn-publish" disabled={loading}>
          {loading ? 'מפרסם...' : '✅ פרסם מודעה'}
        </button>
      </form>
    </div>
  );
}
