import React from 'react';
import { AlertTriangle, Upload, Camera, X } from 'lucide-react';

export default function NoFoodModal({ message, previewUrl, onUploadAnother, onTryCamera, onClose }) {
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
      padding: '20px',
    }}>
      <div className="glass-panel" style={{
        maxWidth: '500px',
        width: '100%',
        padding: '36px 30px',
        textAlign: 'center',
        border: '1px solid rgba(239, 68, 68, 0.35)',
        boxShadow: '0 0 50px rgba(239, 68, 68, 0.25)',
        position: 'relative'
      }}>
        <button
          onClick={onClose}
          style={{
            position: 'absolute',
            top: '16px',
            right: '16px',
            background: 'none',
            border: 'none',
            color: '#94a3b8',
            cursor: 'pointer'
          }}
        >
          <X size={20} />
        </button>

        {/* Warning Icon Badge */}
        <div style={{
          width: '68px',
          height: '68px',
          borderRadius: '22px',
          background: 'rgba(239, 68, 68, 0.15)',
          border: '1px solid rgba(239, 68, 68, 0.3)',
          color: '#ef4444',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 20px'
        }}>
          <AlertTriangle size={34} />
        </div>

        {/* Optional preview thumbnail */}
        {previewUrl && (
          <div style={{
            width: '110px',
            height: '110px',
            borderRadius: '16px',
            overflow: 'hidden',
            margin: '0 auto 20px',
            border: '2px solid rgba(255, 255, 255, 0.12)',
            background: '#000'
          }}>
            <img src={previewUrl} alt="Non-food input" style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.75 }} />
          </div>
        )}

        <h3 style={{ fontSize: '1.45rem', fontWeight: 800, color: '#f8fafc', marginBottom: '10px' }}>
          This item is not food
        </h3>

        <p style={{ fontSize: '0.95rem', color: '#cbd5e1', lineHeight: 1.6, marginBottom: '28px' }}>
          {message || 'Please upload a valid food image.'}
        </p>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '14px', flexWrap: 'wrap' }}>
          <button
            onClick={onUploadAnother}
            className="btn-primary"
            style={{
              padding: '12px 24px',
              fontSize: '0.92rem',
              background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
              boxShadow: '0 4px 16px rgba(239, 68, 68, 0.3)'
            }}
          >
            <Upload size={16} />
            <span>Upload Another Image</span>
          </button>

          <button
            onClick={onTryCamera}
            className="btn-secondary"
            style={{ padding: '12px 24px', fontSize: '0.92rem' }}
          >
            <Camera size={16} />
            <span>Try Camera</span>
          </button>
        </div>
      </div>
    </div>
  );
}
