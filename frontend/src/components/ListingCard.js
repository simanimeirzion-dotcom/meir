import React from 'react';
import { Link } from 'react-router-dom';
import { formatRelativeTime } from '../utils/time';
import './ListingCard.css';

function getUrgencyBadge(postedAt) {
  const diffHours = (Date.now() - new Date(postedAt)) / 3600000;
  if (diffHours < 24) return { label: 'חדש!', className: 'badge-new' };
  if (diffHours < 48) return { label: 'דחוף', className: 'badge-urgent' };
  return null;
}

const TYPE_LABELS = {
  apartment: 'דירה',
  studio: 'סטודיו',
  penthouse: 'פנטהאוז',
  house: 'בית פרטי',
  room: 'חדר',
};

export default function ListingCard({ listing }) {
  const urgency = getUrgencyBadge(listing.postedAt);
  return (
    <Link to={`/listing/${listing.id}`} className="listing-card">
      <div className="card-image-placeholder">
        <span className="card-type-badge">{TYPE_LABELS[listing.type] || listing.type}</span>
        {urgency && <span className={`urgency-badge ${urgency.className}`}>{urgency.label}</span>}
        <div className="card-icon">🏠</div>
      </div>
      <div className="card-body">
        <div className="card-header">
          <h3 className="card-title">{listing.title}</h3>
          <span className="card-price">₪{listing.price.toLocaleString()}<span className="per-month">/חודש</span></span>
        </div>
        <p className="card-address">📍 {listing.address}</p>
        <div className="card-specs">
          <span>🛏 {listing.rooms} חדרים</span>
          <span>📐 {listing.size} מ"ר</span>
          <span>🏢 קומה {listing.floor}</span>
          {listing.parking && <span>🚗 חניה</span>}
          {listing.furnished && <span>🛋 מרוהטת</span>}
        </div>
        <div className="card-footer">
          <span className="card-owner">👤 {listing.ownerName}</span>
          <span className="card-time">🕐 {formatRelativeTime(listing.postedAt)}</span>
        </div>
      </div>
    </Link>
  );
}
