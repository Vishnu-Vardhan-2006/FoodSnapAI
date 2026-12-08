import React, { useState, useEffect } from 'react';
import { TrendingUp, Plus, Scale, Target, CheckCircle2 } from 'lucide-react';
import { progressAPI } from '../services/api.js';

export default function ProgressPage() {
  const [data, setData] = useState(null);
  const [newWeight, setNewWeight] = useState('');
  const [logging, setLogging] = useState(false);
  const [successMsg, setSuccessMsg] = useState(null);

  const fetchProgress = async () => {
    try {
      const res = await progressAPI.getTrends();
      if (res.success) {
        setData(res);
        if (res.currentWeightKg && !newWeight) {
          setNewWeight(res.currentWeightKg);
        }
      }
    } catch (err) {
      console.error('Fetch progress error:', err);
    }
  };

  useEffect(() => {
    fetchProgress();
  }, []);

  const handleLogWeight = async (e) => {
    e.preventDefault();
    if (!newWeight) return;
    setLogging(true);
    setSuccessMsg(null);

    try {
      await progressAPI.logWeight(newWeight);
      setSuccessMsg(`Logged new weight of ${newWeight} kg successfully.`);
      await fetchProgress();
    } catch (err) {
      alert(err.message || 'Error recording weight');
    } finally {
      setLogging(false);
    }
  };

  const weightHistory = data?.weightHistory || [];
  const currentWeight = data?.currentWeightKg || '—';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px', maxWidth: '960px' }}>
      <div>
        <h1 style={{ fontSize: '1.9rem', fontWeight: 800, color: '#f8fafc' }}>
          Progress & Trends
        </h1>
        <p style={{ fontSize: '0.9rem', color: '#94a3b8' }}>
          Long-term biometric consistency and bodyweight trajectory.
        </p>
      </div>

      {successMsg && (
        <div style={{
          padding: '12px 16px',
          borderRadius: '12px',
          background: 'rgba(16, 185, 129, 0.12)',
          border: '1px solid rgba(16, 185, 129, 0.3)',
          color: '#34d399',
          fontSize: '0.88rem',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <CheckCircle2 size={16} />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Metric Highlights */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '20px' }}>
        <div className="glass-panel" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <p style={{ fontSize: '0.8rem', color: '#94a3b8', fontWeight: 700 }}>CURRENT WEIGHT</p>
              <h3 style={{ fontSize: '2.5rem', fontWeight: 800, color: '#f8fafc', marginTop: '4px' }}>
                {currentWeight} <span style={{ fontSize: '1.1rem', color: '#94a3b8' }}>kg</span>
              </h3>
            </div>
            <div style={{ width: '50px', height: '50px', borderRadius: '14px', background: 'rgba(56, 189, 248, 0.15)', color: '#38bdf8', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Scale size={26} />
            </div>
          </div>
          <p style={{ fontSize: '0.82rem', color: '#64748b', marginTop: '12px' }}>
            Target Goal: <strong style={{ color: '#cbd5e1', textTransform: 'capitalize' }}>{data?.goal?.replace('_', ' ') || 'Maintain'}</strong>
          </p>
        </div>

        {/* Log weight form */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#f8fafc', marginBottom: '14px' }}>
            Check In / Log Weight
          </h3>
          <form onSubmit={handleLogWeight} style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <input
              type="number"
              step="0.1"
              required
              min="25"
              max="350"
              value={newWeight}
              onChange={(e) => setNewWeight(e.target.value)}
              placeholder="70.5"
              className="input-field"
              style={{ maxWidth: '140px' }}
            />
            <span style={{ color: '#94a3b8', fontWeight: 600 }}>kg</span>

            <button type="submit" disabled={logging} className="btn-primary" style={{ padding: '12px 20px', marginLeft: 'auto' }}>
              <span>{logging ? 'Saving...' : 'Log Weight'}</span>
            </button>
          </form>
        </div>
      </div>

      {/* Weight History Table / Trend Points */}
      <div className="glass-panel" style={{ padding: '24px' }}>
        <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#f8fafc', marginBottom: '16px' }}>
          Weight History Entries
        </h3>

        {weightHistory.length === 0 ? (
          <p style={{ color: '#64748b', fontStyle: 'italic' }}>No weight check-ins recorded yet.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {weightHistory.map((item, idx) => (
              <div
                key={idx}
                className="glass-card"
                style={{
                  padding: '14px 20px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between'
                }}
              >
                <span style={{ fontSize: '0.9rem', color: '#cbd5e1', fontWeight: 600 }}>{item.date}</span>
                <span style={{ fontSize: '1.1rem', fontWeight: 800, color: '#10b981' }}>{item.weightKg} kg</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
