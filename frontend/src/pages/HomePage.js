import React, { useState, useEffect, useCallback } from 'react';
import SearchFilters from '../components/SearchFilters';
import ListingCard from '../components/ListingCard';
import './HomePage.css';

export default function HomePage() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeFilters, setActiveFilters] = useState({});

  const fetchListings = useCallback(async (filters = {}) => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([k, v]) => {
        if (v !== '' && v !== false) params.set(k, v);
      });
      const res = await fetch(`/api/listings?${params.toString()}`);
      if (!res.ok) throw new Error('שגיאה בטעינת המודעות');
      const data = await res.json();
      setListings(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchListings();
  }, [fetchListings]);

  const handleFilter = useCallback((filters) => {
    setActiveFilters(filters);
    fetchListings(filters);
  }, [fetchListings]);

  return (
    <div className="home-page">
      <div className="hero">
        <h1>מצא את הדירה המושלמת שלך</h1>
        <p>אלפי דירות להשכרה ברחבי הארץ — ישירות מבעלי הדירות</p>
      </div>

      <SearchFilters onFilter={handleFilter} />

      <div className="results-header">
        {!loading && (
          <span className="results-count">
            {listings.length > 0 ? `נמצאו ${listings.length} מודעות` : 'לא נמצאו מודעות'}
          </span>
        )}
      </div>

      {loading && (
        <div className="loading-state">
          <div className="spinner" />
          <p>טוען מודעות...</p>
        </div>
      )}

      {error && <div className="error-state">⚠️ {error}</div>}

      {!loading && !error && (
        <div className="listings-grid">
          {listings.map(listing => (
            <ListingCard key={listing.id} listing={listing} />
          ))}
          {listings.length === 0 && (
            <div className="empty-state">
              <span>🔍</span>
              <p>לא נמצאו דירות התואמות את הסינון שלך</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
