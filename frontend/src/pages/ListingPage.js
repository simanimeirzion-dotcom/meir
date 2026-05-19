import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import ContactForm from '../components/ContactForm';
import { formatRelativeTime, formatFullDate } from '../utils/time';
import './ListingPage.css';

const TYPE_LABELS = {
  apartment: 'דירה',
  studio: 'סטודיו',
  penthouse: 'פנטהאוז',
  house: 'בית פרטי',
  room: 'חדר',
};

export default function ListingPage() {
  const { id } = useParams();
  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showPhone, setShowPhone] = useState(false);

  useEffect(() => {
    fetch(`/api/listings/${id}`)
      .then(r => {
        if (!r.ok) throw new Error('המודעה לא נמצאה');
        return r.json();
      })
      .then(setListing)
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="page-loading"><div className="spinner" /><p>טוען מודעה...</p></div>;
  if (error) return <div className="page-error">⚠️ {error} <Link to="/">חזרה לדף הבית</Link></div>;
  if (!listing) return null;

  return (
    <div className="listing-page">
      <Link to="/" className="back-link">← חזרה לחיפוש</Link>

      <div className="listing-layout">
        <div className="listing-main">
          {/* Image */}
          <div className="listing-image-placeholder">
            <div className="listing-icon">🏠</div>
            <span className="listing-type-badge">{TYPE_LABELS[listing.type] || listing.type}</span>
          </div>

          {/* Title & Price */}
          <div className="listing-header-card">
            <div className="listing-title-row">
              <h1>{listing.title}</h1>
              <div className="listing-price">
                <span className="price-amount">₪{listing.price.toLocaleString()}</span>
                <span className="price-label">לחודש</span>
              </div>
            </div>
            <p className="listing-address-full">📍 {listing.address}</p>
            <div className="posted-info">
              <span title={formatFullDate(listing.postedAt)}>
                🕐 פורסם {formatRelativeTime(listing.postedAt)}
              </span>
              <span className="posted-full">({formatFullDate(listing.postedAt)})</span>
            </div>
          </div>

          {/* Specs */}
          <div className="listing-specs-card">
            <h2>פרטי הנכס</h2>
            <div className="specs-grid">
              <div className="spec-item">
                <span className="spec-icon">🛏</span>
                <span className="spec-label">חדרים</span>
                <span className="spec-value">{listing.rooms}</span>
              </div>
              <div className="spec-item">
                <span className="spec-icon">📐</span>
                <span className="spec-label">שטח</span>
                <span className="spec-value">{listing.size} מ"ר</span>
              </div>
              <div className="spec-item">
                <span className="spec-icon">🏢</span>
                <span className="spec-label">קומה</span>
                <span className="spec-value">{listing.floor}</span>
              </div>
              <div className="spec-item">
                <span className="spec-icon">🚗</span>
                <span className="spec-label">חניה</span>
                <span className="spec-value">{listing.parking ? 'כן' : 'לא'}</span>
              </div>
              <div className="spec-item">
                <span className="spec-icon">🛗</span>
                <span className="spec-label">מעלית</span>
                <span className="spec-value">{listing.elevator ? 'כן' : 'לא'}</span>
              </div>
              <div className="spec-item">
                <span className="spec-icon">🛋</span>
                <span className="spec-label">ריהוט</span>
                <span className="spec-value">{listing.furnished ? 'מרוהטת' : 'ריקה'}</span>
              </div>
              {listing.availableFrom && (
                <div className="spec-item">
                  <span className="spec-icon">📅</span>
                  <span className="spec-label">כניסה</span>
                  <span className="spec-value">
                    {new Date(listing.availableFrom).toLocaleDateString('he-IL')}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Description */}
          {listing.description && (
            <div className="listing-desc-card">
              <h2>תיאור</h2>
              <p>{listing.description}</p>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="listing-sidebar">
          {/* Owner Info */}
          <div className="owner-card">
            <h3>👤 בעל המודעה</h3>
            <p className="owner-name">{listing.ownerName}</p>
            <div className="owner-actions">
              <a href={`mailto:${listing.ownerEmail}`} className="btn-email">
                ✉️ {listing.ownerEmail}
              </a>
              {showPhone ? (
                <a href={`tel:${listing.ownerPhone}`} className="btn-phone revealed">
                  📞 {listing.ownerPhone}
                </a>
              ) : (
                <button className="btn-phone" onClick={() => setShowPhone(true)}>
                  📞 הצג מספר טלפון
                </button>
              )}
            </div>
          </div>

          {/* Contact Form */}
          <ContactForm listingId={listing.id} ownerName={listing.ownerName} />
        </div>
      </div>
    </div>
  );
}
