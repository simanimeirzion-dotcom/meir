import React, { useState } from 'react';
import './SearchFilters.css';

export default function SearchFilters({ onFilter }) {
  const [filters, setFilters] = useState({
    city: '',
    minPrice: '',
    maxPrice: '',
    rooms: '',
    type: '',
    furnished: false,
    parking: false,
    availableBefore: '',
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    const newFilters = { ...filters, [name]: type === 'checkbox' ? checked : value };
    setFilters(newFilters);
    onFilter(newFilters);
  };

  const handleReset = () => {
    const reset = { city: '', minPrice: '', maxPrice: '', rooms: '', type: '', furnished: false, parking: false, availableBefore: '' };
    setFilters(reset);
    onFilter(reset);
  };

  return (
    <div className="search-filters">
      <div className="filters-row">
        <div className="filter-group">
          <label>עיר</label>
          <input
            type="text"
            name="city"
            value={filters.city}
            onChange={handleChange}
            placeholder="חיפוש לפי עיר..."
          />
        </div>
        <div className="filter-group">
          <label>סוג נכס</label>
          <select name="type" value={filters.type} onChange={handleChange}>
            <option value="">הכל</option>
            <option value="apartment">דירה</option>
            <option value="studio">סטודיו</option>
            <option value="penthouse">פנטהאוז</option>
            <option value="house">בית פרטי</option>
            <option value="room">חדר</option>
          </select>
        </div>
        <div className="filter-group">
          <label>מספר חדרים</label>
          <select name="rooms" value={filters.rooms} onChange={handleChange}>
            <option value="">הכל</option>
            {[1,2,3,4,5].map(r => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>
        </div>
        <div className="filter-group">
          <label>מחיר מינימלי (₪)</label>
          <input
            type="number"
            name="minPrice"
            value={filters.minPrice}
            onChange={handleChange}
            placeholder="0"
            min="0"
          />
        </div>
        <div className="filter-group">
          <label>מחיר מקסימלי (₪)</label>
          <input
            type="number"
            name="maxPrice"
            value={filters.maxPrice}
            onChange={handleChange}
            placeholder="ללא הגבלה"
            min="0"
          />
        </div>
        <div className="filter-group">
          <label>כניסה עד תאריך</label>
          <input
            type="date"
            name="availableBefore"
            value={filters.availableBefore}
            onChange={handleChange}
          />
        </div>
        <div className="filter-group checkboxes">
          <label className="checkbox-label">
            <input type="checkbox" name="furnished" checked={filters.furnished} onChange={handleChange} />
            מרוהטת
          </label>
          <label className="checkbox-label">
            <input type="checkbox" name="parking" checked={filters.parking} onChange={handleChange} />
            חניה
          </label>
        </div>
        <button className="btn-reset" onClick={handleReset}>איפוס</button>
      </div>
    </div>
  );
}
