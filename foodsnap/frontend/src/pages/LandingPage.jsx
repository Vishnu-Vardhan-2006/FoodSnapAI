import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Sparkles,
  Camera,
  Activity,
  Footprints,
  TrendingUp,
  ShieldCheck,
  ArrowRight,
  Utensils,
  CheckCircle2
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

export default function LandingPage() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)', display: 'flex', flexDirection: 'column' }}>
      {/* Top Navbar */}
      <header style={{
        padding: '20px 32px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderBottom: '1px solid rgba(255, 255, 255, 0.06)',
        backdropFilter: 'blur(12px)',
        position: 'sticky',
        top: 0,
        zIndex: 50
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            width: '38px',
            height: '38px',
            borderRadius: '12px',
            background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 4px 16px rgba(16, 185, 129, 0.4)'
          }}>
            <Utensils size={20} color="#ffffff" />
          </div>
          <span style={{ fontSize: '1.35rem', fontWeight: 800, letterSpacing: '-0.02em', color: '#f8fafc' }}>
            FoodSnap <span style={{ fontSize: '0.75rem', color: '#34d399', fontWeight: 700 }}>AI</span>
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          {isAuthenticated ? (
            <button onClick={() => navigate('/dashboard')} className="btn-primary">
              <span>Go to Dashboard</span>
              <ArrowRight size={16} />
            </button>
          ) : (
            <>
              <button onClick={() => navigate('/login')} className="btn-secondary" style={{ padding: '9px 20px', fontSize: '0.9rem' }}>
                Login
              </button>
              <button onClick={() => navigate('/register')} className="btn-primary" style={{ padding: '9px 20px', fontSize: '0.9rem' }}>
                Get Started
              </button>
            </>
          )}
        </div>
      </header>

      {/* Hero Section */}
      <section style={{
        padding: '80px 24px 60px',
        textAlign: 'center',
        maxWidth: '920px',
        margin: '0 auto',
        position: 'relative'
      }}>
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          padding: '8px 18px',
          borderRadius: '30px',
          background: 'rgba(16, 185, 129, 0.1)',
          border: '1px solid rgba(16, 185, 129, 0.25)',
          color: '#34d399',
          fontSize: '0.88rem',
          fontWeight: 600,
          marginBottom: '28px'
        }}>
          <Sparkles size={16} />
          <span>Next-Generation Visual Nutrition Intelligence</span>
        </div>

        <h1 style={{
          fontSize: 'clamp(2.5rem, 6vw, 4.2rem)',
          fontWeight: 800,
          lineHeight: 1.15,
          letterSpacing: '-0.03em',
          marginBottom: '24px',
          color: '#f8fafc'
        }}>
          Understand your food.<br />
          <span style={{
            background: 'linear-gradient(90deg, #10b981 0%, #06b6d4 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}>
            Track your nutrition. Reach your goal.
          </span>
        </h1>

        <p style={{
          fontSize: '1.18rem',
          color: '#94a3b8',
          maxWidth: '680px',
          margin: '0 auto 40px',
          lineHeight: 1.6
        }}>
          AI-powered food recognition and personalized nutrition tracking. Point your camera at any meal to identify ingredients, estimate calories, and stay aligned with your daily macro targets.
        </p>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '16px', flexWrap: 'wrap' }}>
          <button
            onClick={() => navigate(isAuthenticated ? '/dashboard' : '/register')}
            className="btn-primary"
            style={{ padding: '16px 36px', fontSize: '1.05rem' }}
          >
            <span>Start Free Today</span>
            <ArrowRight size={18} />
          </button>
          {!isAuthenticated && (
            <button
              onClick={() => navigate('/login')}
              className="btn-secondary"
              style={{ padding: '16px 32px', fontSize: '1.05rem' }}
            >
              Sign In to Your Account
            </button>
          )}
        </div>
      </section>

      {/* Feature Cards Grid */}
      <section style={{ maxWidth: '1200px', margin: '40px auto 80px', padding: '0 24px', width: '100%' }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '20px'
        }}>
          <div className="glass-card" style={{ padding: '28px 24px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: 'rgba(16, 185, 129, 0.15)', color: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px' }}>
              <Camera size={24} />
            </div>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '8px', color: '#f8fafc' }}>
              AI Food Detection
            </h3>
            <p style={{ fontSize: '0.88rem', color: '#94a3b8', lineHeight: 1.5 }}>
              Deep learning instance segmentation powered by YOLOv11 trained on 103 diverse food classes.
            </p>
          </div>

          <div className="glass-card" style={{ padding: '28px 24px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: 'rgba(6, 182, 212, 0.15)', color: '#06b6d4', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px' }}>
              <Activity size={24} />
            </div>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '8px', color: '#f8fafc' }}>
              Calorie & Macro Tracking
            </h3>
            <p style={{ fontSize: '0.88rem', color: '#94a3b8', lineHeight: 1.5 }}>
              Strict 4-4-9 Atwater energy calculation ensures macros always match total caloric intake.
            </p>
          </div>

          <div className="glass-card" style={{ padding: '28px 24px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: 'rgba(139, 92, 246, 0.15)', color: '#8b5cf6', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px' }}>
              <ShieldCheck size={24} />
            </div>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '8px', color: '#f8fafc' }}>
              Personalized Nutrition
            </h3>
            <p style={{ fontSize: '0.88rem', color: '#94a3b8', lineHeight: 1.5 }}>
              Mifflin-St Jeor BMR/TDEE calculations tailored to your age, gender, height, weight, and goals.
            </p>
          </div>

          <div className="glass-card" style={{ padding: '28px 24px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: 'rgba(249, 115, 22, 0.15)', color: '#f97316', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px' }}>
              <Footprints size={24} />
            </div>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '8px', color: '#f8fafc' }}>
              Step & Water Tracking
            </h3>
            <p style={{ fontSize: '0.88rem', color: '#94a3b8', lineHeight: 1.5 }}>
              Stay active with daily step goal tracking and single-tap hydration logging (+250ml, +500ml).
            </p>
          </div>

          <div className="glass-card" style={{ padding: '28px 24px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: 'rgba(59, 130, 246, 0.15)', color: '#3b82f6', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px' }}>
              <TrendingUp size={24} />
            </div>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '8px', color: '#f8fafc' }}>
              Progress Analytics
            </h3>
            <p style={{ fontSize: '0.88rem', color: '#94a3b8', lineHeight: 1.5 }}>
              Visual daily, weekly, and monthly trends with weight progress tracking and smart intake feedback.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer style={{
        marginTop: 'auto',
        padding: '24px',
        textAlign: 'center',
        borderTop: '1px solid rgba(255, 255, 255, 0.06)',
        color: '#64748b',
        fontSize: '0.85rem'
      }}>
        <p>© 2026 FoodSnap AI. All rights reserved. Precision food recognition and nutritional analytics.</p>
      </footer>
    </div>
  );
}
