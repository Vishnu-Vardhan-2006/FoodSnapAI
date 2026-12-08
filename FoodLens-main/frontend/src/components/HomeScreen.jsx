import React from 'react';
import { Camera, Upload, Sparkles, Layers, Zap, ShieldCheck, ChevronRight } from 'lucide-react';

export default function HomeScreen({ onOpenCamera, onOpenUpload }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
      {/* Hero Section */}
      <div className="glass-panel" style={{
        padding: '48px 36px',
        textAlign: 'center',
        position: 'relative',
        overflow: 'hidden',
        background: 'linear-gradient(135deg, rgba(18, 25, 41, 0.9) 0%, rgba(10, 14, 23, 0.95) 100%)',
      }}>
        {/* Glow backdrop decorative circle */}
        <div style={{
          position: 'absolute',
          top: '-50%',
          left: '50%',
          transform: 'translateX(-50%)',
          width: '500px',
          height: '300px',
          background: 'radial-gradient(ellipse, rgba(16, 185, 129, 0.25) 0%, rgba(56, 189, 248, 0.05) 50%, transparent 70%)',
          pointerEvents: 'none',
          filter: 'blur(40px)',
        }} />

        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          padding: '8px 18px',
          borderRadius: '30px',
          background: 'rgba(16, 185, 129, 0.12)',
          border: '1px solid rgba(16, 185, 129, 0.3)',
          color: '#34d399',
          fontSize: '0.88rem',
          fontWeight: 600,
          marginBottom: '24px'
        }}>
          <Sparkles size={16} />
          <span>AI-Powered Nutritional Vision</span>
        </div>

        <h2 style={{
          fontSize: 'clamp(2.2rem, 5vw, 3.4rem)',
          fontWeight: 800,
          lineHeight: 1.15,
          letterSpacing: '-0.03em',
          marginBottom: '20px',
          background: 'linear-gradient(180deg, #ffffff 0%, #cbd5e1 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
        }}>
          Scan Your Meals.<br />
          <span style={{
            background: 'linear-gradient(90deg, #10b981 0%, #38bdf8 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}>
            Instant Calorie & Macro AI.
          </span>
        </h2>

        <p style={{
          fontSize: '1.1rem',
          color: '#94a3b8',
          maxWidth: '640px',
          margin: '0 auto 36px',
          lineHeight: 1.6
        }}>
          Capture or upload any food photo. FoodLens uses deep instance segmentation (YOLOv11-seg) to identify ingredients, estimate portion sizes, and calculate accurate macronutrients.
        </p>

        {/* Action Buttons */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '16px',
          flexWrap: 'wrap'
        }}>
          <button onClick={onOpenCamera} className="btn-primary" style={{ fontSize: '1.1rem', padding: '16px 36px' }}>
            <Camera size={22} />
            <span>Open Camera</span>
          </button>

          <button onClick={onOpenUpload} className="btn-secondary" style={{ fontSize: '1.1rem', padding: '16px 36px' }}>
            <Upload size={22} />
            <span>Upload Image</span>
          </button>
        </div>
      </div>

      {/* Feature Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
        gap: '20px'
      }}>
        <div className="glass-card" style={{ padding: '24px' }}>
          <div style={{
            width: '48px',
            height: '48px',
            borderRadius: '14px',
            background: 'rgba(16, 185, 129, 0.15)',
            color: '#10b981',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '16px'
          }}>
            <Layers size={24} />
          </div>
          <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '8px', color: '#f8fafc' }}>
            103 Food Categories
          </h3>
          <p style={{ fontSize: '0.9rem', color: '#94a3b8', lineHeight: 1.5 }}>
            Trained on FoodSeg103 dataset to recognize complex multi-item meals, salads, grains, proteins, and desserts.
          </p>
        </div>

        <div className="glass-card" style={{ padding: '24px' }}>
          <div style={{
            width: '48px',
            height: '48px',
            borderRadius: '14px',
            background: 'rgba(56, 189, 248, 0.15)',
            color: '#38bdf8',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '16px'
          }}>
            <Zap size={24} />
          </div>
          <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '8px', color: '#f8fafc' }}>
            Instance Segmentation
          </h3>
          <p style={{ fontSize: '0.9rem', color: '#94a3b8', lineHeight: 1.5 }}>
            Generates precise pixel-level mask overlays for each individual food item on your plate.
          </p>
        </div>

        <div className="glass-card" style={{ padding: '24px' }}>
          <div style={{
            width: '48px',
            height: '48px',
            borderRadius: '14px',
            background: 'rgba(139, 92, 246, 0.15)',
            color: '#8b5cf6',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '16px'
          }}>
            <ShieldCheck size={24} />
          </div>
          <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '8px', color: '#f8fafc' }}>
            Mathematical Precision
          </h3>
          <p style={{ fontSize: '0.9rem', color: '#94a3b8', lineHeight: 1.5 }}>
            Nutritional totals strictly follow the 4-4-9 Atwater energy standard to ensure consistent, accurate reporting.
          </p>
        </div>
      </div>
    </div>
  );
}
