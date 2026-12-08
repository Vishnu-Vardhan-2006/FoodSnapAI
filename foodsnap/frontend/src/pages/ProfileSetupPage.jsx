import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Flame, Droplet, Footprints, ShieldCheck, ArrowRight, Activity, Sparkles, AlertCircle } from 'lucide-react';
import { profileAPI } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function ProfileSetupPage() {
  const { user, markProfileCompleted } = useAuth();
  const navigate = useNavigate();

  const [age, setAge] = useState(25);
  const [gender, setGender] = useState('male');
  const [heightCm, setHeightCm] = useState(175);
  const [weightKg, setWeightKg] = useState(70);
  const [activityLevel, setActivityLevel] = useState('moderate');
  const [goal, setGoal] = useState('maintain_weight');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [calculatedTarget, setCalculatedTarget] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await profileAPI.updateProfile({
        age,
        gender,
        heightCm,
        weightKg,
        activityLevel,
        goal,
      });

      if (res.success && res.nutritionTarget) {
        setCalculatedTarget(res.nutritionTarget);
        markProfileCompleted();
      }
    } catch (err) {
      setError(err.message || 'Error calculating personalized nutrition plan.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '32px 20px',
      background: 'var(--bg-primary)',
    }}>
      <div className="glass-panel" style={{
        maxWidth: '680px',
        width: '100%',
        padding: '40px 36px',
      }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '6px 14px',
            borderRadius: '20px',
            background: 'rgba(16, 185, 129, 0.1)',
            border: '1px solid rgba(16, 185, 129, 0.25)',
            color: '#34d399',
            fontSize: '0.8rem',
            fontWeight: 600,
            marginBottom: '16px'
          }}>
            <Sparkles size={14} />
            <span>Mifflin-St Jeor Science-Backed Formulation</span>
          </div>

          <h2 style={{ fontSize: '1.9rem', fontWeight: 800, color: '#f8fafc', marginBottom: '8px' }}>
            Personalized Nutrition Setup
          </h2>
          <p style={{ fontSize: '0.92rem', color: '#94a3b8', maxWidth: '500px', margin: '0 auto' }}>
            Welcome, {user?.name || 'Friend'}! Tell us a bit about your body and lifestyle so we can tailor your daily caloric and macro targets.
          </p>
        </div>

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
            gap: '8px',
            marginBottom: '24px'
          }}>
            <AlertCircle size={16} flexShrink={0} />
            <span>{error}</span>
          </div>
        )}

        {!calculatedTarget ? (
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px' }}>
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

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px' }}>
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
                <option value="sedentary">Sedentary (Desk job, little exercise)</option>
                <option value="light">Light (Light training 1-3 days/week)</option>
                <option value="moderate">Moderate (Moderate exercise 3-5 days/week)</option>
                <option value="very_active">Very Active (Heavy training 6-7 days/week)</option>
              </select>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#cbd5e1', marginBottom: '6px' }}>
                Primary Goal
              </label>
              <select
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
                className="input-field"
              >
                <option value="lose_weight">Lose Weight (-500 kcal deficit)</option>
                <option value="maintain_weight">Maintain Weight (Energy balance)</option>
                <option value="gain_weight">Gain Weight / Muscle (+400 kcal surplus)</option>
              </select>
            </div>

            <p style={{ fontSize: '0.78rem', color: '#64748b', lineHeight: 1.5, marginTop: '4px' }}>
              Note: Calculated targets are non-medical scientific estimates designed to assist your daily wellness tracking.
            </p>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary"
              style={{ width: '100%', padding: '16px', fontSize: '1.05rem', marginTop: '10px' }}
            >
              <Activity size={18} />
              <span>{loading ? 'Analyzing Metabolic Profile...' : 'Calculate My Plan'}</span>
            </button>
          </form>
        ) : (
          /* Calculated Plan Results Display */
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div style={{
              padding: '28px',
              borderRadius: '18px',
              background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.15) 0%, rgba(18, 25, 41, 0.9) 100%)',
              border: '1px solid rgba(16, 185, 129, 0.3)',
              textAlign: 'center'
            }}>
              <p style={{ fontSize: '0.82rem', fontWeight: 700, color: '#34d399', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                YOUR ESTIMATED DAILY TARGET
              </p>
              <h3 style={{ fontSize: '3rem', fontWeight: 800, color: '#ffffff', margin: '8px 0' }}>
                {calculatedTarget.dailyCalories} <span style={{ fontSize: '1.2rem', fontWeight: 600, color: '#94a3b8' }}>kcal / day</span>
              </h3>
              <p style={{ fontSize: '0.85rem', color: '#cbd5e1' }}>
                Estimated BMR: {calculatedTarget.bmr} kcal • TDEE: {calculatedTarget.tdee} kcal
              </p>
            </div>

            {/* Target Breakdown Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '14px' }}>
              <div className="glass-card" style={{ padding: '16px', textAlign: 'center', borderTop: '3px solid #38bdf8' }}>
                <p style={{ fontSize: '0.78rem', color: '#38bdf8', fontWeight: 600 }}>PROTEIN</p>
                <p style={{ fontSize: '1.4rem', fontWeight: 700, color: '#fff', marginTop: '4px' }}>{calculatedTarget.proteinGrams} g</p>
              </div>

              <div className="glass-card" style={{ padding: '16px', textAlign: 'center', borderTop: '3px solid #f59e0b' }}>
                <p style={{ fontSize: '0.78rem', color: '#f59e0b', fontWeight: 600 }}>CARBS</p>
                <p style={{ fontSize: '1.4rem', fontWeight: 700, color: '#fff', marginTop: '4px' }}>{calculatedTarget.carbsGrams} g</p>
              </div>

              <div className="glass-card" style={{ padding: '16px', textAlign: 'center', borderTop: '3px solid #ec4899' }}>
                <p style={{ fontSize: '0.78rem', color: '#ec4899', fontWeight: 600 }}>FAT</p>
                <p style={{ fontSize: '1.4rem', fontWeight: 700, color: '#fff', marginTop: '4px' }}>{calculatedTarget.fatGrams} g</p>
              </div>

              <div className="glass-card" style={{ padding: '16px', textAlign: 'center', borderTop: '3px solid #10b981' }}>
                <p style={{ fontSize: '0.78rem', color: '#10b981', fontWeight: 600 }}>FIBER</p>
                <p style={{ fontSize: '1.4rem', fontWeight: 700, color: '#fff', marginTop: '4px' }}>{calculatedTarget.fiberGrams} g</p>
              </div>

              <div className="glass-card" style={{ padding: '16px', textAlign: 'center', borderTop: '3px solid #06b6d4' }}>
                <p style={{ fontSize: '0.78rem', color: '#06b6d4', fontWeight: 600 }}>WATER</p>
                <p style={{ fontSize: '1.4rem', fontWeight: 700, color: '#fff', marginTop: '4px' }}>{calculatedTarget.waterLiters} L</p>
              </div>

              <div className="glass-card" style={{ padding: '16px', textAlign: 'center', borderTop: '3px solid #f97316' }}>
                <p style={{ fontSize: '0.78rem', color: '#f97316', fontWeight: 600 }}>STEPS</p>
                <p style={{ fontSize: '1.4rem', fontWeight: 700, color: '#fff', marginTop: '4px' }}>{calculatedTarget.targetSteps}</p>
              </div>
            </div>

            <button
              onClick={() => navigate('/dashboard')}
              className="btn-primary"
              style={{ width: '100%', padding: '16px', fontSize: '1.05rem', marginTop: '12px' }}
            >
              <span>Go to Your Dashboard</span>
              <ArrowRight size={18} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
