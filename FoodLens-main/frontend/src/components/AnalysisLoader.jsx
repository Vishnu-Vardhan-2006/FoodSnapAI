import React, { useState, useEffect } from 'react';
import { Sparkles, Cpu, Layers, Activity } from 'lucide-react';

const STEPS = [
  "Uploading image to FoodLens server...",
  "Loading YOLOv11-seg model...",
  "Performing instance segmentation on 103 food classes...",
  "Extracting bounding boxes & mask area ratios...",
  "Estimating portion mass & 4-4-9 Atwater macros...",
  "Generating final annotated analysis..."
];

export default function AnalysisLoader({ previewUrl }) {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentStepIndex((prev) => (prev < STEPS.length - 1 ? prev + 1 : prev));
    }, 600);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="glass-panel" style={{ padding: '36px 24px', maxWidth: '640px', margin: '0 auto', textAlign: 'center' }}>
      <div style={{
        position: 'relative',
        width: '100%',
        maxWidth: '420px',
        height: '280px',
        margin: '0 auto 28px',
        borderRadius: '20px',
        overflow: 'hidden',
        border: '1px solid rgba(16, 185, 129, 0.3)',
        boxShadow: '0 0 30px rgba(16, 185, 129, 0.2)'
      }}>
        {previewUrl && (
          <img
            src={previewUrl}
            alt="Scanning image"
            style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'brightness(0.85)' }}
          />
        )}
        {/* Animated Laser Scan Line */}
        <div className="scanning-line" />

        {/* High Tech Grid Overlay */}
        <div style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: 'linear-gradient(rgba(16, 185, 129, 0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(16, 185, 129, 0.1) 1px, transparent 1px)',
          backgroundSize: '24px 24px',
          pointerEvents: 'none'
        }} />
      </div>

      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', color: '#10b981', marginBottom: '12px' }}>
        <Cpu size={22} className="animate-spin" />
        <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Analyzing Food Image...</h3>
      </div>

      <p style={{ fontSize: '0.95rem', color: '#34d399', fontWeight: 600, minHeight: '24px', marginBottom: '24px' }}>
        {STEPS[currentStepIndex]}
      </p>

      {/* Progress Dots */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
        {STEPS.map((_, idx) => (
          <div
            key={idx}
            style={{
              width: idx === currentStepIndex ? '24px' : '8px',
              height: '8px',
              borderRadius: '4px',
              background: idx <= currentStepIndex ? '#10b981' : 'rgba(255, 255, 255, 0.15)',
              transition: 'all 0.3s ease'
            }}
          />
        ))}
      </div>
    </div>
  );
}
