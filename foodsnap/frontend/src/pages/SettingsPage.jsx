import React, { useState, useEffect } from 'react';
import { Settings, Save, CheckCircle2, AlertCircle, RefreshCw, Sun, Moon } from 'lucide-react';
import { profileAPI } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';

export default function SettingsPage() {
  const { user } = useAuth();
  const { theme, setTheme } = useTheme();

  const [age, setAge] = useState(25);
  const [gender, setGender] = useState('male');
  const [heightCm, setHeightCm] = useState(175);
  const [weightKg, setWeightKg] = useState(70);
  const [activityLevel, setActivityLevel] = useState('moderate');
  const [goal, setGoal] = useState('maintain_weight');

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await profileAPI.getProfile();
        if (res.profile) {
          setAge(res.profile.age);
          setGender(res.profile.gender);
          setHeightCm(res.profile.heightCm);
          setWeightKg(res.profile.weightKg);
          setActivityLevel(res.profile.activityLevel);
          setGoal(res.profile.goal);
        }
      } catch (err) {
        console.error('Profile fetch error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleUpdate = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSuccessMsg(null);
    setError(null);

    try {
      const res = await profileAPI.updateProfile({
        age,
        gender,
        heightCm,
        weightKg,
        activityLevel,
        goal,
      });

      if (res.success) {
        setSuccessMsg('Profile and personalized nutrition plan recalculated successfully!');
      }
    } catch (err) {
      setError(err.message || 'Error updating settings');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px', maxWidth: '780px' }}>
      <div>
        <h1 style={{ fontSize: '1.9rem', fontWeight: 800, color: '#f8fafc' }}>
          Profile & Target Settings
        </h1>
        <p style={{ fontSize: '0.9rem', color: '#94a3b8' }}>
          Update your biometric data to recalculate your personalized BMR/TDEE nutrition plan.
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

      {error && (
        <div style={{
          padding: '12px 16px',
          borderRadius: '12px',
          background: 'rgba(239, 68, 68, 0.12)',
          border: '1px solid rgba(239, 68, 68, 0.25)',
          color: '#f87171',
          fontSize: '0.88rem',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}

      {/* Theme Settings (Light Mode & Dark Mode) */}
      <div className="glass-panel" style={{ padding: '24px 28px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '14px' }}>
          <div>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#f8fafc' }}>
              Appearance
            </h3>
            <p style={{ fontSize: '0.85rem', color: '#94a3b8', marginTop: '2px' }}>
              Select your interface theme preference across the application.
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <button
              type="button"
              onClick={() => setTheme('light')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 20px',
                borderRadius: '12px',
                fontSize: '0.9rem',
                fontWeight: 600,
                cursor: 'pointer',
                border: theme === 'light' ? '2px solid #10b981' : '1px solid rgba(255, 255, 255, 0.15)',
                background: theme === 'light' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(255, 255, 255, 0.04)',
                color: theme === 'light' ? '#10b981' : '#94a3b8',
                transition: 'all 0.2s ease',
              }}
            >
              <Sun size={18} />
              <span>Light Mode</span>
            </button>

            <button
              type="button"
              onClick={() => setTheme('dark')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 20px',
                borderRadius: '12px',
                fontSize: '0.9rem',
                fontWeight: 600,
                cursor: 'pointer',
                border: theme === 'dark' ? '2px solid #10b981' : '1px solid rgba(255, 255, 255, 0.15)',
                background: theme === 'dark' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(255, 255, 255, 0.04)',
                color: theme === 'dark' ? '#10b981' : '#94a3b8',
                transition: 'all 0.2s ease',
              }}
            >
              <Moon size={18} />
              <span>Dark Mode</span>
            </button>
          </div>
        </div>
      </div>

      <form onSubmit={handleUpdate} className="glass-panel" style={{ padding: '32px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#cbd5e1', marginBottom: '6px' }}>
              Full Name
            </label>
            <input
              type="text"
              disabled
              value={user?.name || ''}
              className="input-field"
              style={{ opacity: 0.7, cursor: 'not-allowed' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#cbd5e1', marginBottom: '6px' }}>
              Account Email
            </label>
            <input
              type="email"
              disabled
              value={user?.email || ''}
              className="input-field"
              style={{ opacity: 0.7, cursor: 'not-allowed' }}
            />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#cbd5e1', marginBottom: '6px' }}>
              Age (years)
            </label>
            <input
              type="number"
              required
              min="12"
              max="120"
              value={age}
              onChange={(e) => setAge(e.target.value)}
              className="input-field"
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#cbd5e1', marginBottom: '6px' }}>
              Biological Gender
            </label>
            <select
              value={gender}
              onChange={(e) => setGender(e.target.value)}
              className="input-field"
            >
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other / Neutral</option>
            </select>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#cbd5e1', marginBottom: '6px' }}>
              Height (cm)
            </label>
            <input
              type="number"
              required
              min="50"
              max="280"
              value={heightCm}
              onChange={(e) => setHeightCm(e.target.value)}
              className="input-field"
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#cbd5e1', marginBottom: '6px' }}>
              Current Weight (kg)
            </label>
            <input
              type="number"
              required
              min="25"
              max="350"
              value={weightKg}
              onChange={(e) => setWeightKg(e.target.value)}
              className="input-field"
            />
          </div>
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#cbd5e1', marginBottom: '6px' }}>
            Activity Level
          </label>
          <select
            value={activityLevel}
            onChange={(e) => setActivityLevel(e.target.value)}
            className="input-field"
          >
            <option value="sedentary">Sedentary (Desk job, minimal activity)</option>
            <option value="light">Light (Light training 1-3 days/week)</option>
            <option value="moderate">Moderate (Moderate exercise 3-5 days/week)</option>
            <option value="very_active">Very Active (Hard training 6-7 days/week)</option>
          </select>
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#cbd5e1', marginBottom: '6px' }}>
            Dietary Goal
          </label>
          <select
            value={goal}
            onChange={(e) => setGoal(e.target.value)}
            className="input-field"
          >
            <option value="lose_weight">Lose Weight (-500 kcal deficit)</option>
            <option value="maintain_weight">Maintain Weight (Caloric balance)</option>
            <option value="gain_weight">Gain Weight / Muscle (+400 kcal surplus)</option>
          </select>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="btn-primary"
          style={{ padding: '14px 28px', marginTop: '10px', alignSelf: 'flex-start' }}
        >
          <Save size={18} />
          <span>{saving ? 'Recalculating Plan...' : 'Save & Recalculate Target'}</span>
        </button>
      </form>
    </div>
  );
}
