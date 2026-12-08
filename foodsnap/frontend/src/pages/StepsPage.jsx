import React, { useState, useEffect } from 'react';
import { Footprints, Plus, Check, TrendingUp, Calendar } from 'lucide-react';
import { stepAPI } from '../services/api.js';

export default function StepsPage() {
  const [stepsInput, setStepsInput] = useState(2500);
  const [todayData, setTodayData] = useState(null);
  const [weeklyData, setWeeklyData] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchSteps = async () => {
    setLoading(true);
    try {
      const [todayRes, weeklyRes] = await Promise.all([
        stepAPI.getSteps(),
        stepAPI.getWeeklySteps(),
      ]);

      if (todayRes.success) setTodayData(todayRes);
      if (weeklyRes.success) setWeeklyData(weeklyRes.weekly || []);
    } catch (err) {
      console.error('Fetch steps error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSteps();
  }, []);

  const handleLog = async (mode = 'add') => {
    try {
      await stepAPI.logSteps(stepsInput, undefined, mode);
      await fetchSteps();
    } catch (err) {
      alert(err.message || 'Error updating steps');
    }
  };

  const steps = todayData?.steps || 0;
  const target = todayData?.targetSteps || 8000;
  const pct = Math.min(100, Math.round((steps / target) * 100));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px', maxWidth: '900px' }}>
      <div>
        <h1 style={{ fontSize: '1.9rem', fontWeight: 800, color: '#f8fafc' }}>
          Step Activity Tracking
        </h1>
        <p style={{ fontSize: '0.9rem', color: '#94a3b8' }}>
          Track daily movement to maintain cardiovascular fitness and energy expenditure.
        </p>
      </div>

      {/* Main Today's Card */}
      <div className="glass-panel" style={{
        padding: '32px',
        background: 'linear-gradient(135deg, rgba(249, 115, 22, 0.12) 0%, rgba(18, 25, 41, 0.9) 100%)',
        border: '1px solid rgba(249, 115, 22, 0.3)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '24px'
      }}>
        <div>
          <p style={{ fontSize: '0.8rem', fontWeight: 700, color: '#f97316', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            TODAY'S STEP COUNT
          </p>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', margin: '6px 0 10px' }}>
            <span style={{ fontSize: '3rem', fontWeight: 800, color: '#fff' }}>{steps.toLocaleString()}</span>
            <span style={{ fontSize: '1.1rem', color: '#94a3b8' }}>/ {target.toLocaleString()}</span>
          </div>
          <p style={{ fontSize: '0.9rem', color: '#cbd5e1' }}>
            {pct}% of your daily movement goal completed
          </p>
        </div>

        <div style={{
          width: '84px',
          height: '84px',
          borderRadius: '24px',
          background: 'rgba(249, 115, 22, 0.2)',
          color: '#f97316',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <Footprints size={44} />
        </div>
      </div>

      {/* Quick Add / Log Steps */}
      <div className="glass-panel" style={{ padding: '24px' }}>
        <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#f8fafc', marginBottom: '16px' }}>
          Log or Update Steps
        </h3>

        <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
          <input
            type="number"
            min="0"
            step="100"
            value={stepsInput}
            onChange={(e) => setStepsInput(Number(e.target.value))}
            className="input-field"
            style={{ maxWidth: '200px' }}
          />

          <button onClick={() => handleLog('add')} className="btn-primary" style={{ padding: '12px 24px' }}>
            <Plus size={16} />
            <span>Add to Today (+{stepsInput})</span>
          </button>

          <button onClick={() => handleLog('set')} className="btn-secondary" style={{ padding: '12px 24px' }}>
            <span>Set Total to {stepsInput}</span>
          </button>
        </div>
      </div>

      {/* 7-Day Weekly History Bar View */}
      <div className="glass-panel" style={{ padding: '24px' }}>
        <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#f8fafc', marginBottom: '20px' }}>
          7-Day Weekly Activity
        </h3>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '12px', textAlign: 'center' }}>
          {weeklyData.map((d) => (
            <div key={d.date} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '0.78rem', color: '#94a3b8', fontWeight: 600 }}>{d.day}</span>
              
              <div style={{
                width: '100%',
                maxWidth: '42px',
                height: '140px',
                background: 'rgba(255,255,255,0.04)',
                borderRadius: '8px',
                overflow: 'hidden',
                display: 'flex',
                alignItems: 'flex-end',
                position: 'relative'
              }}>
                <div style={{
                  width: '100%',
                  height: `${Math.min(100, Math.max(5, d.pct))}%`,
                  background: d.pct >= 100 ? '#10b981' : '#f97316',
                  borderRadius: '6px',
                  transition: 'height 0.4s ease'
                }} />
              </div>

              <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#f8fafc' }}>
                {d.steps > 999 ? `${(d.steps / 1000).toFixed(1)}k` : d.steps}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
