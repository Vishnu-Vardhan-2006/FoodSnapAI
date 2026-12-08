import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Flame,
  Droplets,
  Footprints,
  Camera,
  Plus,
  UtensilsCrossed,
  Utensils,
  Sparkles,
  ArrowRight,
  TrendingUp,
  AlertCircle,
  Clock,
  Trash2,
  Edit2,
  CheckCircle2,
  Info,
  Calendar,
} from 'lucide-react';
import { dailyAPI, mealAPI, stepAPI } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useNotifications } from '../context/NotificationContext.jsx';
import MealModal from '../components/MealModal.jsx';

export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { applyCalorieAlert } = useNotifications();

  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [stepData, setStepData] = useState(null);
  const [error, setError] = useState(null);
  const [waterLoading, setWaterLoading] = useState(false);

  // Meal modal states
  const [mealModalOpen, setMealModalOpen] = useState(false);
  const [editingMeal, setEditingMeal] = useState(null);
  const [defaultSlot, setDefaultSlot] = useState('Meal 1 (Breakfast)');

  // Notification toast for meal operations & target alerts
  const [alertToast, setAlertToast] = useState(null);

  const today = new Date().toISOString().split('T')[0];

  const fetchDashboardData = async () => {
    try {
      const [dailyRes, stepsRes] = await Promise.all([
        dailyAPI.getDailySummary(today),
        stepAPI.getSteps(today),
      ]);

      if (dailyRes.success) {
        setData(dailyRes);
        applyCalorieAlert(dailyRes.alert);
      }
      if (stepsRes.success) {
        setStepData(stepsRes);
      }
    } catch (err) {
      console.error('Dashboard load error:', err);
      setError(err.message || 'Unable to load dashboard data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleAddWater = async (amountMl) => {
    setWaterLoading(true);
    try {
      await dailyAPI.logWater(amountMl, today);
      await fetchDashboardData();
    } catch (err) {
      console.error('Water log error:', err);
    } finally {
      setWaterLoading(false);
    }
  };

  const handleOpenAddMeal = (slot = 'Meal 1 (Breakfast)') => {
    setEditingMeal(null);
    setDefaultSlot(slot);
    setMealModalOpen(true);
  };

  const handleOpenEditMeal = (meal) => {
    setEditingMeal(meal);
    setDefaultSlot(meal.mealType || 'Meal 1 (Breakfast)');
    setMealModalOpen(true);
  };

  const handleDeleteMeal = async (mealId) => {
    if (!window.confirm('Are you sure you want to delete this meal record?')) return;
    try {
      await mealAPI.deleteMeal(mealId);
      await fetchDashboardData();
      triggerAlertToast('Meal record deleted and daily calories recalculated.');
    } catch (err) {
      alert(err.message || 'Error deleting meal');
    }
  };

  const handleMealSaved = async (res) => {
    await fetchDashboardData();
      if (res?.calorieAlert?.type === 'exceeded') {
      applyCalorieAlert(res.calorieAlert, { force: true });
    } else {
      triggerAlertToast('Meal saved successfully! Daily nutritional totals updated.');
    }
  };

  const triggerAlertToast = (message) => {
    setAlertToast(message);
    setTimeout(() => {
      setAlertToast(null);
    }, 4500);
  };

  const summary = data?.summary || {};
  const alertInfo = data?.alert || {};
  const feedback = data?.feedback;
  const recentMeals = data?.recentMeals || [];

  // Group meals into standardized slots: Meal 1, Meal 2, Meal 3, Meal 4, and Additional Meals
  const mealSlots = [
    {
      id: 'meal_1',
      slotName: 'Meal 1 (Breakfast)',
      shortTitle: 'Meal 1',
      subtitle: 'Breakfast / Morning Fuel',
      filter: (m) => m.mealType?.toLowerCase().includes('meal 1') || m.mealType?.toLowerCase().includes('breakfast'),
    },
    {
      id: 'meal_2',
      slotName: 'Meal 2 (Lunch)',
      shortTitle: 'Meal 2',
      subtitle: 'Lunch / Mid-Day Meal',
      filter: (m) => m.mealType?.toLowerCase().includes('meal 2') || m.mealType?.toLowerCase().includes('lunch'),
    },
    {
      id: 'meal_3',
      slotName: 'Meal 3 (Snack)',
      shortTitle: 'Meal 3',
      subtitle: 'Snack / Afternoon Refreshment',
      filter: (m) => m.mealType?.toLowerCase().includes('meal 3') || m.mealType?.toLowerCase().includes('snack'),
    },
    {
      id: 'meal_4',
      slotName: 'Meal 4 (Dinner)',
      shortTitle: 'Meal 4',
      subtitle: 'Dinner / Evening Meal',
      filter: (m) => m.mealType?.toLowerCase().includes('meal 4') || m.mealType?.toLowerCase().includes('dinner'),
    },
  ];

  // Any meals that do not match the 4 standard slots become "Additional Meals"
  const additionalMeals = recentMeals.filter(
    (m) =>
      !mealSlots.some((slot) => slot.filter(m))
  );

  const getGreeting = () => {
    const hr = new Date().getHours();
    if (hr < 12) return 'Good Morning';
    if (hr < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
      {/* Toast Notification Banner */}
      {alertToast && (
        <div style={{
          position: 'fixed',
          top: '85px',
          right: '32px',
          zIndex: 100,
          background: 'rgba(16, 185, 129, 0.95)',
          color: '#ffffff',
          padding: '12px 20px',
          borderRadius: '12px',
          boxShadow: '0 8px 24px rgba(0, 0, 0, 0.4)',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          fontWeight: 600,
          fontSize: '0.9rem',
          animation: 'fadeIn 0.3s ease',
        }}>
          <CheckCircle2 size={18} />
          <span>{alertToast}</span>
        </div>
      )}

      {/* Greeting & Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '1.9rem', fontWeight: 800, color: '#f8fafc', letterSpacing: '-0.02em' }}>
            {getGreeting()}, {user?.name?.split(' ')[0] || 'Friend'} 👋
          </h1>
          <p style={{ fontSize: '0.9rem', color: '#94a3b8' }}>
            Here is your daily nutritional breakdown and activity overview.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button
            onClick={() => handleOpenAddMeal('Meal 1 (Breakfast)')}
            className="btn-secondary"
            style={{ padding: '12px 20px', fontSize: '0.92rem' }}
          >
            <Plus size={18} />
            <span>Add Meal</span>
          </button>

          <button onClick={() => navigate('/scanner')} className="btn-primary" style={{ padding: '12px 22px' }}>
            <Camera size={18} />
            <span>Scan Food</span>
          </button>
        </div>
      </div>

      {/* INTELLIGENT CALORIE ALERTS BANNER */}
      {alertInfo?.title && (
        <div style={{
          padding: '18px 22px',
          borderRadius: '16px',
          background:
            alertInfo.type === 'target_reached'
              ? 'linear-gradient(90deg, rgba(16, 185, 129, 0.2) 0%, rgba(5, 150, 105, 0.15) 100%)'
              : alertInfo.type === 'exceeded'
              ? 'linear-gradient(90deg, rgba(245, 158, 11, 0.18) 0%, rgba(239, 68, 68, 0.12) 100%)'
              : 'linear-gradient(90deg, rgba(16, 185, 129, 0.12) 0%, rgba(6, 182, 212, 0.08) 100%)',
          border:
            alertInfo.type === 'target_reached'
              ? '1px solid rgba(16, 185, 129, 0.45)'
              : alertInfo.type === 'exceeded'
              ? '1px solid rgba(245, 158, 11, 0.4)'
              : '1px solid rgba(16, 185, 129, 0.3)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '14px',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div style={{
              width: '42px',
              height: '42px',
              borderRadius: '12px',
              background:
                alertInfo.type === 'target_reached'
                  ? 'rgba(16, 185, 129, 0.3)'
                  : alertInfo.type === 'exceeded'
                  ? 'rgba(245, 158, 11, 0.25)'
                  : 'rgba(16, 185, 129, 0.2)',
              color:
                alertInfo.type === 'target_reached'
                  ? '#34d399'
                  : alertInfo.type === 'exceeded'
                  ? '#fbbf24'
                  : '#10b981',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}>
              {alertInfo.type === 'target_reached' ? (
                <CheckCircle2 size={24} />
              ) : alertInfo.type === 'exceeded' ? (
                <AlertCircle size={24} />
              ) : (
                <Sparkles size={24} />
              )}
            </div>

            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{
                  fontSize: '0.98rem',
                  fontWeight: 800,
                  color:
                    alertInfo.type === 'target_reached'
                      ? '#34d399'
                      : alertInfo.type === 'exceeded'
                      ? '#fbbf24'
                      : '#34d399',
                }}>
                  {alertInfo.title}
                </span>
                <span style={{
                  fontSize: '0.68rem',
                  padding: '2px 8px',
                  borderRadius: '10px',
                  background: 'rgba(255, 255, 255, 0.08)',
                  color: '#94a3b8',
                }}>
                  Live Alert
                </span>
              </div>
              <p style={{ fontSize: '0.88rem', color: '#cbd5e1', marginTop: '2px', lineHeight: 1.45 }}>
                {alertInfo.message}
              </p>
            </div>
          </div>

          <div style={{ fontSize: '0.72rem', color: '#94a3b8', fontStyle: 'italic', display: 'flex', alignItems: 'center', gap: '5px' }}>
            <Info size={13} />
            <span>Approximate nutritional estimates</span>
          </div>
        </div>
      )}

      {/* Primary Cards: Calorie Ring & Macro Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
        {/* Main Calorie Card */}
        <div className="glass-panel" style={{
          padding: '24px',
          background: 'linear-gradient(135deg, rgba(18, 25, 41, 0.9) 0%, rgba(16, 185, 129, 0.08) 100%)',
          border: '1px solid rgba(16, 185, 129, 0.3)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <p style={{ fontSize: '0.8rem', fontWeight: 700, color: '#34d399', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                TODAY'S CALORIES
              </p>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginTop: '6px' }}>
                <span style={{ fontSize: '2.6rem', fontWeight: 800, color: '#ffffff', lineHeight: 1 }}>
                  {summary.consumedCalories || 0}
                </span>
                <span style={{ fontSize: '1rem', color: '#94a3b8', fontWeight: 600 }}>
                  / {summary.calorieTarget || 2000} kcal
                </span>
              </div>
            </div>

            <div style={{
              width: '54px',
              height: '54px',
              borderRadius: '16px',
              background: 'rgba(16, 185, 129, 0.2)',
              color: '#10b981',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <Flame size={28} />
            </div>
          </div>

          <div style={{ marginTop: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', color: '#94a3b8', marginBottom: '8px' }}>
              <span>
                Remaining: <strong style={{ color: '#f8fafc' }}>{summary.remainingCalories || 0} kcal</strong>
                {summary.exceededBy > 0 && (
                  <span style={{ color: '#f59e0b', marginLeft: '6px' }}>
                    (+{summary.exceededBy} kcal over)
                  </span>
                )}
              </span>
              <span>{summary.caloriePct || 0}% Target</span>
            </div>
            <div style={{ width: '100%', height: '10px', background: 'rgba(255,255,255,0.08)', borderRadius: '5px', overflow: 'hidden' }}>
              <div style={{
                width: `${Math.min(100, summary.caloriePct || 0)}%`,
                height: '100%',
                background:
                  (summary.caloriePct || 0) > 100
                    ? 'linear-gradient(90deg, #f59e0b 0%, #ef4444 100%)'
                    : 'linear-gradient(90deg, #10b981 0%, #34d399 100%)',
                borderRadius: '5px',
                transition: 'width 0.4s ease'
              }} />
            </div>
          </div>
        </div>

        {/* 4 Macros Breakdown Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '14px' }}>
          {/* Protein */}
          <div className="glass-card" style={{ padding: '18px 20px', borderLeft: '4px solid #38bdf8' }}>
            <p style={{ fontSize: '0.78rem', color: '#38bdf8', fontWeight: 700 }}>PROTEIN</p>
            <p style={{ fontSize: '1.5rem', fontWeight: 800, color: '#f8fafc', margin: '4px 0' }}>
              {summary.consumedProtein || 0} <span style={{ fontSize: '0.85rem', color: '#94a3b8' }}>/ {summary.proteinTarget || 120}g</span>
            </p>
            <div style={{ width: '100%', height: '6px', background: 'rgba(255,255,255,0.08)', borderRadius: '3px', overflow: 'hidden', marginTop: '8px' }}>
              <div style={{ width: `${Math.min(100, summary.proteinPct || 0)}%`, height: '100%', background: '#38bdf8' }} />
            </div>
          </div>

          {/* Carbs */}
          <div className="glass-card" style={{ padding: '18px 20px', borderLeft: '4px solid #f59e0b' }}>
            <p style={{ fontSize: '0.78rem', color: '#f59e0b', fontWeight: 700 }}>CARBOHYDRATES</p>
            <p style={{ fontSize: '1.5rem', fontWeight: 800, color: '#f8fafc', margin: '4px 0' }}>
              {summary.consumedCarbs || 0} <span style={{ fontSize: '0.85rem', color: '#94a3b8' }}>/ {summary.carbsTarget || 250}g</span>
            </p>
            <div style={{ width: '100%', height: '6px', background: 'rgba(255,255,255,0.08)', borderRadius: '3px', overflow: 'hidden', marginTop: '8px' }}>
              <div style={{ width: `${Math.min(100, summary.carbsPct || 0)}%`, height: '100%', background: '#f59e0b' }} />
            </div>
          </div>

          {/* Fat */}
          <div className="glass-card" style={{ padding: '18px 20px', borderLeft: '4px solid #ec4899' }}>
            <p style={{ fontSize: '0.78rem', color: '#ec4899', fontWeight: 700 }}>TOTAL FAT</p>
            <p style={{ fontSize: '1.5rem', fontWeight: 800, color: '#f8fafc', margin: '4px 0' }}>
              {summary.consumedFat || 0} <span style={{ fontSize: '0.85rem', color: '#94a3b8' }}>/ {summary.fatTarget || 65}g</span>
            </p>
            <div style={{ width: '100%', height: '6px', background: 'rgba(255,255,255,0.08)', borderRadius: '3px', overflow: 'hidden', marginTop: '8px' }}>
              <div style={{ width: `${Math.min(100, summary.fatPct || 0)}%`, height: '100%', background: '#ec4899' }} />
            </div>
          </div>

          {/* Fiber */}
          <div className="glass-card" style={{ padding: '18px 20px', borderLeft: '4px solid #10b981' }}>
            <p style={{ fontSize: '0.78rem', color: '#10b981', fontWeight: 700 }}>DIETARY FIBER</p>
            <p style={{ fontSize: '1.5rem', fontWeight: 800, color: '#f8fafc', margin: '4px 0' }}>
              {summary.consumedFiber || 0} <span style={{ fontSize: '0.85rem', color: '#94a3b8' }}>/ {summary.fiberTarget || 28}g</span>
            </p>
            <div style={{ width: '100%', height: '6px', background: 'rgba(255,255,255,0.08)', borderRadius: '3px', overflow: 'hidden', marginTop: '8px' }}>
              <div style={{ width: `${Math.min(100, Math.round(((summary.consumedFiber || 0) / (summary.fiberTarget || 28)) * 100))}%`, height: '100%', background: '#10b981' }} />
            </div>
          </div>
        </div>
      </div>

      {/* Secondary Row: Water Tracker & Steps Tracker */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
        {/* Water Intake Widget */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'rgba(6, 182, 212, 0.15)', color: '#06b6d4', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Droplets size={22} />
              </div>
              <div>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#f8fafc' }}>Hydration Tracker</h3>
                <p style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Target: {((summary.waterTargetMl || 2500) / 1000).toFixed(1)} Liters</p>
              </div>
            </div>
            <span style={{ fontSize: '1.4rem', fontWeight: 800, color: '#06b6d4' }}>
              {((summary.waterMl || 0) / 1000).toFixed(2)} L
            </span>
          </div>

          <div style={{ width: '100%', height: '8px', background: 'rgba(255,255,255,0.08)', borderRadius: '4px', overflow: 'hidden', marginBottom: '16px' }}>
            <div style={{ width: `${summary.waterPct || 0}%`, height: '100%', background: '#06b6d4' }} />
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              onClick={() => handleAddWater(250)}
              disabled={waterLoading}
              className="btn-secondary"
              style={{ flex: 1, padding: '10px 12px', fontSize: '0.85rem' }}
            >
              +250 ml
            </button>
            <button
              onClick={() => handleAddWater(500)}
              disabled={waterLoading}
              className="btn-secondary"
              style={{ flex: 1, padding: '10px 12px', fontSize: '0.85rem' }}
            >
              +500 ml
            </button>
            <button
              onClick={() => handleAddWater(750)}
              disabled={waterLoading}
              className="btn-secondary"
              style={{ flex: 1, padding: '10px 12px', fontSize: '0.85rem' }}
            >
              +750 ml
            </button>
          </div>
        </div>

        {/* Steps Tracker Widget */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'rgba(249, 115, 22, 0.15)', color: '#f97316', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Footprints size={22} />
              </div>
              <div>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#f8fafc' }}>Daily Steps</h3>
                <p style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Goal: {stepData?.targetSteps || 8000} steps</p>
              </div>
            </div>
            <span style={{ fontSize: '1.4rem', fontWeight: 800, color: '#f97316' }}>
              {stepData?.steps || 0}
            </span>
          </div>

          <div style={{ width: '100%', height: '8px', background: 'rgba(255,255,255,0.08)', borderRadius: '4px', overflow: 'hidden', marginBottom: '16px' }}>
            <div style={{ width: `${stepData?.percentage || 0}%`, height: '100%', background: '#f97316' }} />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '0.85rem', color: '#94a3b8' }}>{stepData?.percentage || 0}% Completed</span>
            <button
              onClick={() => navigate('/steps')}
              className="btn-secondary"
              style={{ padding: '8px 16px', fontSize: '0.85rem' }}
            >
              Update Steps
            </button>
          </div>
        </div>
      </div>

      {/* DAILY MEALS SECTION (Meal 1, Meal 2, Meal 3, Meal 4, Additional Meals) */}
      <div className="glass-panel" style={{ padding: '28px 24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', marginBottom: '24px' }}>
          <div>
            <h3 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#f8fafc', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <UtensilsCrossed size={22} color="#10b981" />
              <span>Daily Meals Journal ({recentMeals.length} recorded)</span>
            </h3>
            <p style={{ fontSize: '0.85rem', color: '#94a3b8', marginTop: '2px' }}>
              Complete meal tracking for Meal 1, Meal 2, Meal 3, Meal 4, and additional food entries.
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <button
              onClick={() => handleOpenAddMeal('Meal 1 (Breakfast)')}
              className="btn-primary"
              style={{ padding: '10px 18px', fontSize: '0.88rem' }}
            >
              <Plus size={16} />
              <span>Log Meal</span>
            </button>

            <button
              onClick={() => navigate('/scanner')}
              className="btn-secondary"
              style={{ padding: '10px 18px', fontSize: '0.88rem' }}
            >
              <Camera size={16} />
              <span>Scan Food</span>
            </button>
          </div>
        </div>

        {/* 4 Standard Meal Slots */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {mealSlots.map((slot) => {
            const slotMeals = recentMeals.filter(slot.filter);
            const slotCalories = slotMeals.reduce((acc, m) => acc + (m.totalCalories || 0), 0);

            return (
              <div
                key={slot.id}
                style={{
                  borderRadius: '16px',
                  background: 'rgba(255, 255, 255, 0.02)',
                  border: '1px solid rgba(255, 255, 255, 0.06)',
                  padding: '20px',
                }}
              >
                {/* Slot Header */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span style={{
                      padding: '4px 10px',
                      borderRadius: '8px',
                      background: slotMeals.length > 0 ? 'rgba(16, 185, 129, 0.15)' : 'rgba(255, 255, 255, 0.06)',
                      color: slotMeals.length > 0 ? '#34d399' : '#94a3b8',
                      fontSize: '0.8rem',
                      fontWeight: 700,
                    }}>
                      {slot.shortTitle}
                    </span>
                    <div>
                      <h4 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#f8fafc' }}>{slot.slotName}</h4>
                      <p style={{ fontSize: '0.75rem', color: '#64748b' }}>{slot.subtitle}</p>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                    <span style={{ fontSize: '1rem', fontWeight: 800, color: slotCalories > 0 ? '#10b981' : '#64748b' }}>
                      {slotCalories} kcal
                    </span>
                    <button
                      onClick={() => handleOpenAddMeal(slot.slotName)}
                      className="btn-secondary"
                      style={{ padding: '6px 12px', fontSize: '0.78rem' }}
                      title={`Add entry to ${slot.shortTitle}`}
                    >
                      <Plus size={14} /> Add
                    </button>
                  </div>
                </div>

                {/* Slot Items */}
                {slotMeals.length === 0 ? (
                  <div style={{
                    padding: '16px',
                    borderRadius: '12px',
                    background: 'rgba(255, 255, 255, 0.015)',
                    border: '1px dashed rgba(255, 255, 255, 0.08)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '10px',
                  }}>
                    <span style={{ fontSize: '0.85rem', color: '#64748b', fontStyle: 'italic' }}>
                      No {slot.shortTitle.toLowerCase()} logged yet today.
                    </span>
                    <button
                      onClick={() => handleOpenAddMeal(slot.slotName)}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: '#10b981',
                        fontSize: '0.82rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px',
                      }}
                    >
                      <Plus size={14} /> Log {slot.shortTitle}
                    </button>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {slotMeals.map((meal) => (
                      <div
                        key={meal._id}
                        className="glass-card"
                        style={{
                          padding: '14px 18px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          flexWrap: 'wrap',
                          gap: '12px',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          <div style={{
                            width: '36px',
                            height: '36px',
                            borderRadius: '10px',
                            background: 'rgba(16, 185, 129, 0.12)',
                            color: '#10b981',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                          }}>
                            <Utensils size={18} />
                          </div>

                          <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <h5 style={{ fontSize: '0.96rem', fontWeight: 700, color: '#f8fafc' }}>
                                {meal.name}
                              </h5>
                              {meal.timestamp && (
                                <span style={{ fontSize: '0.72rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: '3px' }}>
                                  <Clock size={11} />
                                  {new Date(meal.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
                              )}
                            </div>
                            <p style={{ fontSize: '0.78rem', color: '#94a3b8', marginTop: '2px' }}>
                              {meal.items?.map((i) => `${i.name} (${i.portionGrams}g)`).join(', ') || 'No item details'}
                            </p>
                          </div>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '18px' }}>
                          <div style={{ textAlign: 'right' }}>
                            <p style={{ fontSize: '1.05rem', fontWeight: 800, color: '#10b981' }}>
                              {meal.totalCalories} kcal
                            </p>
                            <p style={{ fontSize: '0.72rem', color: '#94a3b8' }}>
                              P: {meal.totalProtein}g • C: {meal.totalCarbs}g • F: {meal.totalFat}g
                              {meal.totalFiber > 0 && ` • Fib: ${meal.totalFiber}g`}
                            </p>
                          </div>

                          {/* Action Buttons: Edit & Delete */}
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <button
                              onClick={() => handleOpenEditMeal(meal)}
                              title="Edit meal"
                              style={{
                                background: 'rgba(255, 255, 255, 0.05)',
                                border: '1px solid rgba(255, 255, 255, 0.1)',
                                color: '#cbd5e1',
                                cursor: 'pointer',
                                padding: '6px',
                                borderRadius: '8px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                              }}
                            >
                              <Edit2 size={15} />
                            </button>

                            <button
                              onClick={() => handleDeleteMeal(meal._id)}
                              title="Delete meal"
                              style={{
                                background: 'rgba(239, 68, 68, 0.1)',
                                border: '1px solid rgba(239, 68, 68, 0.2)',
                                color: '#f87171',
                                cursor: 'pointer',
                                padding: '6px',
                                borderRadius: '8px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                              }}
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}

          {/* Additional Meals Slot (Meal 5 / Custom) */}
          {additionalMeals.length > 0 && (
            <div
              style={{
                borderRadius: '16px',
                background: 'rgba(255, 255, 255, 0.02)',
                border: '1px solid rgba(255, 255, 255, 0.06)',
                padding: '20px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span style={{
                    padding: '4px 10px',
                    borderRadius: '8px',
                    background: 'rgba(139, 92, 246, 0.15)',
                    color: '#a78bfa',
                    fontSize: '0.8rem',
                    fontWeight: 700,
                  }}>
                    Additional
                  </span>
                  <div>
                    <h4 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#f8fafc' }}>Additional Meals & Snacks</h4>
                    <p style={{ fontSize: '0.75rem', color: '#64748b' }}>Extra nourishment recorded today</p>
                  </div>
                </div>

                <button
                  onClick={() => handleOpenAddMeal('Additional Meal')}
                  className="btn-secondary"
                  style={{ padding: '6px 12px', fontSize: '0.78rem' }}
                >
                  <Plus size={14} /> Add Extra
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {additionalMeals.map((meal) => (
                  <div
                    key={meal._id}
                    className="glass-card"
                    style={{
                      padding: '14px 18px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      flexWrap: 'wrap',
                      gap: '12px',
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <h5 style={{ fontSize: '0.96rem', fontWeight: 700, color: '#f8fafc' }}>
                          {meal.name}
                        </h5>
                        <span style={{ fontSize: '0.72rem', color: '#64748b' }}>
                          {meal.timestamp && new Date(meal.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <p style={{ fontSize: '0.78rem', color: '#94a3b8', marginTop: '2px' }}>
                        {meal.items?.map((i) => `${i.name} (${i.portionGrams}g)`).join(', ') || 'No item details'}
                      </p>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '18px' }}>
                      <div style={{ textAlign: 'right' }}>
                        <p style={{ fontSize: '1.05rem', fontWeight: 800, color: '#10b981' }}>
                          {meal.totalCalories} kcal
                        </p>
                        <p style={{ fontSize: '0.72rem', color: '#94a3b8' }}>
                          P: {meal.totalProtein}g • C: {meal.totalCarbs}g • F: {meal.totalFat}g
                        </p>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <button
                          onClick={() => handleOpenEditMeal(meal)}
                          title="Edit meal"
                          style={{
                            background: 'rgba(255, 255, 255, 0.05)',
                            border: '1px solid rgba(255, 255, 255, 0.1)',
                            color: '#cbd5e1',
                            cursor: 'pointer',
                            padding: '6px',
                            borderRadius: '8px',
                          }}
                        >
                          <Edit2 size={15} />
                        </button>

                        <button
                          onClick={() => handleDeleteMeal(meal._id)}
                          title="Delete meal"
                          style={{
                            background: 'rgba(239, 68, 68, 0.1)',
                            border: '1px solid rgba(239, 68, 68, 0.2)',
                            color: '#f87171',
                            cursor: 'pointer',
                            padding: '6px',
                            borderRadius: '8px',
                          }}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Add / Edit Meal Modal */}
      <MealModal
        isOpen={mealModalOpen}
        onClose={() => setMealModalOpen(false)}
        initialData={editingMeal}
        defaultMealType={defaultSlot}
        onSaved={handleMealSaved}
      />
    </div>
  );
}
