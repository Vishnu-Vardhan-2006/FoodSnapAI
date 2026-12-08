import React, { useState, useEffect } from 'react';
import { PieChart, Droplets, Flame, Calendar, Activity } from 'lucide-react';
import { dailyAPI } from '../services/api.js';

export default function DailyNutritionPage() {
  const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDaily = async () => {
      setLoading(true);
      try {
        const res = await dailyAPI.getDailySummary(selectedDate);
        if (res.success) {
          setData(res);
        }
      } catch (err) {
        console.error('Daily fetch error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDaily();
  }, [selectedDate]);

  const summary = data?.summary || {};

  const nutrients = [
    { name: 'Calories', consumed: summary.consumedCalories || 0, target: summary.calorieTarget || 2000, unit: 'kcal', color: '#10b981' },
    { name: 'Protein', consumed: summary.consumedProtein || 0, target: summary.proteinTarget || 120, unit: 'g', color: '#38bdf8' },
    { name: 'Carbohydrates', consumed: summary.consumedCarbs || 0, target: summary.carbsTarget || 250, unit: 'g', color: '#f59e0b' },
    { name: 'Fat', consumed: summary.consumedFat || 0, target: summary.fatTarget || 65, unit: 'g', color: '#ec4899' },
    { name: 'Dietary Fiber', consumed: summary.consumedFiber || 0, target: summary.fiberTarget || 28, unit: 'g', color: '#10b981' },
    { name: 'Water', consumed: ((summary.waterMl || 0) / 1000).toFixed(2), target: ((summary.waterTargetMl || 2500) / 1000).toFixed(1), unit: 'L', color: '#06b6d4' },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '1.9rem', fontWeight: 800, color: '#f8fafc' }}>
            Daily Nutrition Breakdown
          </h1>
          <p style={{ fontSize: '0.9rem', color: '#94a3b8' }}>
            Monitor macronutrient and micronutrient budget fulfillment.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(255,255,255,0.05)', padding: '6px 14px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)' }}>
          <Calendar size={16} color="#10b981" />
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            style={{ background: 'none', border: 'none', color: '#fff', fontSize: '0.88rem', outline: 'none' }}
          />
        </div>
      </div>

      {/* Grid of Nutrients */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
        {nutrients.map((n) => {
          const pct = Math.min(100, Math.round((Number(n.consumed) / (Number(n.target) || 1)) * 100));

          return (
            <div key={n.name} className="glass-panel" style={{ padding: '24px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
                <span style={{ fontSize: '1rem', fontWeight: 700, color: '#f8fafc' }}>{n.name}</span>
                <span style={{ fontSize: '0.85rem', fontWeight: 700, color: n.color }}>{pct}%</span>
              </div>

              <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px', marginBottom: '14px' }}>
                <span style={{ fontSize: '2rem', fontWeight: 800, color: '#ffffff' }}>{n.consumed}</span>
                <span style={{ fontSize: '0.95rem', color: '#94a3b8' }}>/ {n.target} {n.unit}</span>
              </div>

              <div style={{ width: '100%', height: '8px', background: 'rgba(255,255,255,0.08)', borderRadius: '4px', overflow: 'hidden' }}>
                <div style={{ width: `${pct}%`, height: '100%', background: n.color, borderRadius: '4px' }} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
