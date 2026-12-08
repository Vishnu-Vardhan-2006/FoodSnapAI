import React from 'react';
import { AlertTriangle, RefreshCw, X, Camera } from 'lucide-react';

export default function NoFoodModal({ message, previewUrl, onTryAgain }) {
  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      zIndex: 100,
      background: 'rgba(5, 8, 15, 0.85)',
      backdropFilter: 'blur(12px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px'
    }}>
      <div className="glass-panel" style={{
        maxWidth: '520px',
        width: '100%',
        padding: '32px 28px',
        textAlign: 'center',
        border: '1px solid rgba(239, 68, 68, 0.3)',
        boxShadow: '0 0 40px rgba(239, 68, 68, 0.25)',
        animation: 'fadeIn 0.25s ease-out'
      }}>
        {/* Warning Icon Badge */}
        <div style={{
          width: '72px',
          height: '72px',
          borderRadius: '24px',
          background: 'rgba(239, 68, 68, 0.15)',
          border: '1px solid rgba(239, 68, 68, 0.3)',
          color: '#ef4444',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 20px'
        }}>
          <AlertTriangle size={36} />
        </div>

        {/* Thumbnail Preview of Non-Food Image */}
        {previewUrl && (
          <div style={{
            width: '120px',
            height: '120px',
            borderRadius: '16px',
            overflow: 'hidden',
            margin: '0 auto 20px',
            border: '2px solid rgba(255, 255, 255, 0.1)',
            background: '#000'
          }}>
            <img src={previewUrl} alt="Uploaded non-food image" style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.8 }} />
          </div>
        )}

        <h3 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#f8fafc', marginBottom: '10px' }}>
          No Food Detected
        </h3>

        <p style={{ fontSize: '0.95rem', color: '#cbd5e1', lineHeight: 1.6, marginBottom: '28px' }}>
          {message || "We couldn't recognize any food items in this photo. FoodLens is designed specifically to analyze food, meals, and ingredients."}
        </p>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '14px' }}>
          <button
            onClick={onTryAgain}
            className="btn-primary"
            style={{
              padding: '14px 28px',
              fontSize: '1rem',
              background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
              boxShadow: '0 4px 20px rgba(239, 68, 68, 0.35)'
            }}
          >
            <RefreshCw size={18} />
            <span>Try Another Photo</span>
          </button>
        </div>
      </div>
    </div>
  );
}
