import React from 'react';
import { Camera, Sparkles, Utensils } from 'lucide-react';

export default function Header({ onReset, currentScreen }) {
  return (
    <header style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '16px 24px',
      marginBottom: '32px',
      background: 'rgba(18, 25, 41, 0.6)',
      backdropFilter: 'blur(12px)',
      borderRadius: '20px',
      border: '1px solid rgba(255, 255, 255, 0.08)'
    }}>
      <div 
        onClick={onReset} 
        style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }}
      >
        <div style={{
          width: '42px',
          height: '42px',
          borderRadius: '12px',
          background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 4px 16px rgba(16, 185, 129, 0.4)'
        }}>
          <Utensils size={22} color="#ffffff" />
        </div>
        <div>
          <h1 style={{ fontSize: '1.4rem', fontWeight: 800, letterSpacing: '-0.02em', background: 'linear-gradient(90deg, #ffffff, #94a3b8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            FoodLens <span style={{ fontSize: '0.75rem', padding: '3px 8px', borderRadius: '20px', background: 'rgba(16, 185, 129, 0.2)', color: '#34d399', border: '1px solid rgba(16, 185, 129, 0.3)', fontWeight: 600, verticalAlign: 'middle', marginLeft: '6px' }}>AI 2.0</span>
          </h1>
          <p style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 500 }}>Instance Segmentation & Calorie Estimator</p>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          padding: '6px 14px',
          borderRadius: '20px',
          background: 'rgba(56, 189, 248, 0.1)',
          border: '1px solid rgba(56, 189, 248, 0.25)',
          color: '#38bdf8',
          fontSize: '0.82rem',
          fontWeight: 600
        }}>
          <Sparkles size={14} />
          <span>YOLOv11-seg (FoodSeg103)</span>
        </div>

        {currentScreen !== 'home' && (
          <button 
            onClick={onReset}
            className="btn-secondary"
            style={{ padding: '8px 16px', fontSize: '0.85rem' }}
          >
            New Scan
          </button>
        )}
      </div>
    </header>
  );
}
