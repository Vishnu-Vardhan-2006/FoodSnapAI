import React, { useState, useEffect } from 'react';
import { History, Calendar, Flame, UtensilsCrossed, ChevronDown, Droplets, Footprints } from 'lucide-react';
import { historyAPI } from '../services/api.js';

export default function HistoryPage() {
  const [timeframe, setTimeframe] = useState('weekly'); // 'daily' | 'weekly' | 'monthly'
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchHistory = async (tf) => {
    setLoading(true);
    try {
      const res = await historyAPI.getHistory(tf);
      if (res.success) {
        setData(res);
      }
    } catch (err) {
      console.error('History fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory(timeframe);
  }, [timeframe]);

  const timeline = data?.timeline || [];
  const stats = data?.stats || {};

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '1.9rem', fontWeight: 800, color: '#f8fafc' }}>
            Nutrition & Meal History
          </h1>
          <p style={{ fontSize: '0.9rem', color: '#94a3b8' }}>
            Review past caloric intake, macronutrient trends, and recorded meals.
          </p>
        </div>

        {/* Timeframe switch */}
        <div style={{ display: 'flex', background: 'rgba(255, 255, 255, 0.05)', padding: '4px', borderRadius: '12px', border: '1px solid rgba(255, 255, 255, 0.1)' }}>
          {['daily', 'weekly', 'monthly'].map((tf) => (
            <button
              key={tf}
              onClick={() => setTimeframe(tf)}
              style={{
                padding: '8px 18px',
                borderRadius: '8px',
                border: 'none',
                background: timeframe === tf ? '#10b981' : 'transparent',
                color: timeframe === tf ? '#fff' : '#94a3b8',
                fontWeight: 600,
                fontSize: '0.85rem',
                cursor: 'pointer',
                textTransform: 'capitalize'
              }}
            >
              {tf}
            </button>
          ))}
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
        <div className="glass-panel" style={{ padding: '20px' }}>
          <p style={{ fontSize: '0.78rem', color: '#94a3b8', fontWeight: 700 }}>AVERAGE DAILY INTAKE</p>
          <h3 style={{ fontSize: '1.8rem', fontWeight: 800, color: '#10b981', marginTop: '4px' }}>
            {stats.avgCalories || 0} <span style={{ fontSize: '0.9rem', color: '#94a3b8' }}>kcal</span>
          </h3>
        </div>

        <div className="glass-panel" style={{ padding: '20px' }}>
          <p style={{ fontSize: '0.78rem', color: '#94a3b8', fontWeight: 700 }}>DAILY TARGET</p>
          <h3 style={{ fontSize: '1.8rem', fontWeight: 800, color: '#f8fafc', marginTop: '4px' }}>
            {stats.targetCalories || 2000} <span style={{ fontSize: '0.9rem', color: '#94a3b8' }}>kcal</span>
          </h3>
        </div>

        <div className="glass-panel" style={{ padding: '20px' }}>
          <p style={{ fontSize: '0.78rem', color: '#94a3b8', fontWeight: 700 }}>HIGHEST INTAKE DAY</p>
          <h3 style={{ fontSize: '1.8rem', fontWeight: 800, color: '#f59e0b', marginTop: '4px' }}>
            {stats.highestDay?.calories || 0} <span style={{ fontSize: '0.9rem', color: '#94a3b8' }}>kcal</span>
          </h3>
          <p style={{ fontSize: '0.75rem', color: '#64748b' }}>{stats.highestDay?.date || 'N/A'}</p>
        </div>

        <div className="glass-panel" style={{ padding: '20px' }}>
          <p style={{ fontSize: '0.78rem', color: '#94a3b8', fontWeight: 700 }}>TOTAL MEALS LOGGED</p>
          <h3 style={{ fontSize: '1.8rem', fontWeight: 800, color: '#38bdf8', marginTop: '4px' }}>
            {stats.totalMealsLogged || 0}
          </h3>
        </div>
      </div>

      {/* Timeline Entries */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {timeline.map((entry) => (
          <div key={entry.date} className="glass-panel" style={{ padding: '24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', borderBottom: '1px solid rgba(255,255,255,0.06)', paddingBottom: '16px' }}>
              <div>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#f8fafc' }}>
                  {entry.dayName}
                </h3>
                <p style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
                  P: {entry.protein}g • C: {entry.carbs}g • F: {entry.fat}g • Water: {(entry.waterMl / 1000).toFixed(1)}L • Steps: {entry.steps}
                </p>
              </div>

              <div style={{ textAlign: 'right' }}>
                <span style={{ fontSize: '1.4rem', fontWeight: 800, color: entry.calories > 0 ? '#10b981' : '#64748b' }}>
                  {entry.calories} kcal
                </span>
                <p style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                  Target: {entry.targetCalories} kcal
                </p>
              </div>
            </div>

            {/* Meals under this date */}
            {entry.meals.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '16px' }}>
                {entry.meals.map((m) => (
                  <div
                    key={m._id}
                    className="glass-card"
                    style={{
                      padding: '12px 16px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      fontSize: '0.88rem'
                    }}
                  >
                    <div>
                      <strong style={{ color: '#34d399', marginRight: '8px' }}>{m.mealType}:</strong>
                      <span style={{ color: '#e2e8f0' }}>{m.name}</span>
                    </div>
                    <span style={{ fontWeight: 700, color: '#f8fafc' }}>{m.totalCalories} kcal</span>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ color: '#64748b', fontSize: '0.82rem', marginTop: '14px', fontStyle: 'italic' }}>
                No specific meals recorded for this date.
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
