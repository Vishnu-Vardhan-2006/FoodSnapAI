import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { UtensilsCrossed, Plus, Calendar, Trash2, Camera, Clock, Edit2, CheckCircle2, AlertCircle, TrendingUp, Sparkles, AlertTriangle } from 'lucide-react';
import { mealAPI, dailyAPI } from '../services/api.js';
import MealModal from '../components/MealModal.jsx';
import { useNotifications } from '../context/NotificationContext.jsx';

export default function MealsPage() {
  const navigate = useNavigate();
  const { applyCalorieAlert } = useNotifications();
  const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [meals, setMeals] = useState([]);
  const [dailyGoal, setDailyGoal] = useState(2000);
  const [dailyAlert, setDailyAlert] = useState(null);
  const [loading, setLoading] = useState(true);

  // Modal states
  const [mealModalOpen, setMealModalOpen] = useState(false);
  const [editingMeal, setEditingMeal] = useState(null);
  const [defaultSlot, setDefaultSlot] = useState('Meal 1 (Breakfast)');

  const fetchMeals = async (date) => {
    setLoading(true);
    try {
      const [mealRes, dailyRes] = await Promise.all([
        mealAPI.getMeals(date),
        dailyAPI.getDailySummary(date),
      ]);
      if (mealRes.success) {
        setMeals(mealRes.meals || []);
      }
      if (dailyRes && dailyRes.success) {
        setDailyGoal(dailyRes.summary?.calorieTarget || 2000);
        setDailyAlert(dailyRes.alert || null);
        applyCalorieAlert(dailyRes.alert);
      }
    } catch (err) {
      console.error('Fetch meals error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMeals(selectedDate);
  }, [selectedDate]);

  const handleOpenAdd = (slot = 'Meal 1 (Breakfast)') => {
    setEditingMeal(null);
    setDefaultSlot(slot);
    setMealModalOpen(true);
  };

  const handleOpenEdit = (meal) => {
    setEditingMeal(meal);
    setDefaultSlot(meal.mealType || 'Meal 1 (Breakfast)');
    setMealModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this meal record?')) return;
    try {
      await mealAPI.deleteMeal(id);
      await fetchMeals(selectedDate);
    } catch (err) {
      alert(err.message || 'Error deleting meal');
    }
  };

  const handleMealSaved = async (res) => {
    await fetchMeals(selectedDate);
    if (res?.calorieAlert) {
      applyCalorieAlert(res.calorieAlert, { force: true });
    }
  };

  const mealSlots = [
    {
      id: 'meal_1',
      title: 'Meal 1 (Breakfast)',
      filter: (m) => m.mealType?.toLowerCase().includes('meal 1') || m.mealType?.toLowerCase().includes('breakfast'),
    },
    {
      id: 'meal_2',
      title: 'Meal 2 (Lunch)',
      filter: (m) => m.mealType?.toLowerCase().includes('meal 2') || m.mealType?.toLowerCase().includes('lunch'),
    },
    {
      id: 'meal_3',
      title: 'Meal 3 (Snack)',
      filter: (m) => m.mealType?.toLowerCase().includes('meal 3') || m.mealType?.toLowerCase().includes('snack'),
    },
    {
      id: 'meal_4',
      title: 'Meal 4 (Dinner)',
      filter: (m) => m.mealType?.toLowerCase().includes('meal 4') || m.mealType?.toLowerCase().includes('dinner'),
    },
  ];

  const additionalMeals = meals.filter(
    (m) => !mealSlots.some((slot) => slot.filter(m))
  );

  const totalDayCalories = meals.reduce((acc, m) => acc + (Number(m.totalCalories) || 0), 0);
  const totalDayProtein = Math.round(meals.reduce((acc, m) => acc + (Number(m.totalProtein) || 0), 0) * 10) / 10;
  const totalDayCarbs = Math.round(meals.reduce((acc, m) => acc + (Number(m.totalCarbs) || 0), 0) * 10) / 10;
  const totalDayFat = Math.round(meals.reduce((acc, m) => acc + (Number(m.totalFat) || 0), 0) * 10) / 10;
  const totalDayFiber = Math.round(meals.reduce((acc, m) => acc + (Number(m.totalFiber) || 0), 0) * 10) / 10;

  const isExceeded = totalDayCalories > dailyGoal;
  const isBelow = totalDayCalories < dailyGoal;
  const isGoalMet = totalDayCalories === dailyGoal && totalDayCalories > 0;
  const diffCalories = Math.abs(totalDayCalories - dailyGoal);
  const caloriePct = Math.round((totalDayCalories / (dailyGoal || 1)) * 100);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '1.9rem', fontWeight: 800, color: '#f8fafc' }}>
            Daily Meal Journal
          </h1>
          <p style={{ fontSize: '0.9rem', color: '#94a3b8' }}>
            Track and manage breakfast, lunch, snacks, dinner, and additional meals.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(255,255,255,0.05)', padding: '6px 14px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)' }}>
            <Calendar size={16} color="#10b981" />
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              style={{ background: 'none', border: 'none', color: '#fff', fontSize: '0.88rem', outline: 'none' }}
            />
          </div>

          <button
            onClick={() => handleOpenAdd('Meal 1 (Breakfast)')}
            className="btn-primary"
            style={{ padding: '10px 18px', fontSize: '0.88rem' }}
          >
            <Plus size={16} />
            <span>Add Meal</span>
          </button>

          <button onClick={() => navigate('/scanner')} className="btn-secondary" style={{ padding: '10px 18px', fontSize: '0.88rem' }}>
            <Camera size={16} />
            <span>Scan Food</span>
          </button>
        </div>
      </div>

      {/* CALORIE TRACKING ALERTS (Exceed vs Below Goal) */}
      {isExceeded ? (
        <div style={{
          padding: '16px 22px',
          borderRadius: '16px',
          background: 'linear-gradient(90deg, rgba(239, 68, 68, 0.18) 0%, rgba(245, 158, 11, 0.12) 100%)',
          border: '1px solid rgba(239, 68, 68, 0.4)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '12px',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{
              width: '40px',
              height: '40px',
              borderRadius: '12px',
              background: 'rgba(239, 68, 68, 0.25)',
              color: '#f87171',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0
            }}>
              <AlertCircle size={22} />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '0.98rem', fontWeight: 800, color: '#f87171' }}>
                  Calorie Goal Exceeded
                </span>
                <span style={{ fontSize: '0.72rem', padding: '2px 8px', borderRadius: '10px', background: 'rgba(239, 68, 68, 0.2)', color: '#fca5a5', fontWeight: 700 }}>
                  +{diffCalories} kcal over goal
                </span>
              </div>
              <p style={{ fontSize: '0.86rem', color: '#cbd5e1', marginTop: '2px' }}>
                Your total recorded intake ({totalDayCalories} kcal) exceeds your daily calorie goal of {dailyGoal} kcal by {diffCalories} kcal.
              </p>
            </div>
          </div>
        </div>
      ) : isBelow ? (
        <div style={{
          padding: '16px 22px',
          borderRadius: '16px',
          background: 'linear-gradient(90deg, rgba(16, 185, 129, 0.14) 0%, rgba(6, 182, 212, 0.1) 100%)',
          border: '1px solid rgba(16, 185, 129, 0.35)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '12px',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{
              width: '40px',
              height: '40px',
              borderRadius: '12px',
              background: 'rgba(16, 185, 129, 0.2)',
              color: '#34d399',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0
            }}>
              <TrendingUp size={22} />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '0.98rem', fontWeight: 800, color: '#34d399' }}>
                  Below Calorie Goal
                </span>
                <span style={{ fontSize: '0.72rem', padding: '2px 8px', borderRadius: '10px', background: 'rgba(16, 185, 129, 0.2)', color: '#6ee7b7', fontWeight: 700 }}>
                  {diffCalories} kcal remaining
                </span>
              </div>
              <p style={{ fontSize: '0.86rem', color: '#cbd5e1', marginTop: '2px' }}>
                Your total recorded intake ({totalDayCalories} kcal) is below your daily calorie goal of {dailyGoal} kcal. You have {diffCalories} kcal remaining.
              </p>
            </div>
          </div>
        </div>
      ) : isGoalMet ? (
        <div style={{
          padding: '16px 22px',
          borderRadius: '16px',
          background: 'linear-gradient(90deg, rgba(16, 185, 129, 0.2) 0%, rgba(5, 150, 105, 0.15) 100%)',
          border: '1px solid rgba(16, 185, 129, 0.45)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '12px',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{
              width: '40px',
              height: '40px',
              borderRadius: '12px',
              background: 'rgba(16, 185, 129, 0.3)',
              color: '#34d399',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0
            }}>
              <CheckCircle2 size={22} />
            </div>
            <div>
              <span style={{ fontSize: '0.98rem', fontWeight: 800, color: '#34d399' }}>
                Daily Calorie Goal Reached! 🎯
              </span>
              <p style={{ fontSize: '0.86rem', color: '#cbd5e1', marginTop: '2px' }}>
                Great pacing! Your total intake ({totalDayCalories} kcal) matches your daily calorie goal of {dailyGoal} kcal.
              </p>
            </div>
          </div>
        </div>
      ) : null}

      {/* Day summary banner */}
      <div className="glass-panel" style={{
        padding: '22px 28px',
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
        background: 'linear-gradient(90deg, rgba(16, 185, 129, 0.15) 0%, rgba(18, 25, 41, 0.85) 100%)',
        border: '1px solid rgba(16, 185, 129, 0.3)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <span style={{ fontSize: '0.78rem', color: '#34d399', fontWeight: 700, textTransform: 'uppercase' }}>
              TOTAL RECORDED INTAKE FOR {selectedDate}
            </span>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginTop: '2px' }}>
              <h3 style={{ fontSize: '2rem', fontWeight: 800, color: '#fff' }}>
                {totalDayCalories}
              </h3>
              <span style={{ fontSize: '1rem', color: '#94a3b8', fontWeight: 600 }}>
                / {dailyGoal} kcal ({caloriePct}% of goal)
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '20px', fontSize: '0.88rem', color: '#cbd5e1' }}>
            <div>Protein: <strong style={{ color: '#38bdf8' }}>{totalDayProtein}g</strong></div>
            <div>Carbs: <strong style={{ color: '#f59e0b' }}>{totalDayCarbs}g</strong></div>
            <div>Fat: <strong style={{ color: '#ec4899' }}>{totalDayFat}g</strong></div>
            {totalDayFiber > 0 && <div>Fiber: <strong style={{ color: '#10b981' }}>{totalDayFiber}g</strong></div>}
            <div style={{ color: '#94a3b8' }}>• {meals.length} {meals.length === 1 ? 'meal' : 'meals'}</div>
          </div>
        </div>

        {/* Calorie Goal Progress Bar */}
        <div style={{ width: '100%', height: '8px', background: 'rgba(255,255,255,0.08)', borderRadius: '4px', overflow: 'hidden' }}>
          <div style={{
            width: `${Math.min(100, caloriePct)}%`,
            height: '100%',
            background: isExceeded
              ? 'linear-gradient(90deg, #f59e0b 0%, #ef4444 100%)'
              : 'linear-gradient(90deg, #10b981 0%, #34d399 100%)',
            borderRadius: '4px',
            transition: 'width 0.4s ease'
          }} />
        </div>
      </div>

      {/* 4 Standard Meal Slots: Meal 1, Meal 2, Meal 3, Meal 4 */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {mealSlots.map((slot) => {
          const slotMeals = meals.filter(slot.filter);
          const slotCalories = slotMeals.reduce((acc, m) => acc + (Number(m.totalCalories) || 0), 0);

          return (
            <div key={slot.id} className="glass-panel" style={{ padding: '24px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#f8fafc' }}>
                    {slot.title}
                  </h3>
                  <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
                    ({slotMeals.length} logged)
                  </span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <span style={{ fontSize: '1.05rem', fontWeight: 800, color: slotCalories > 0 ? '#10b981' : '#64748b' }}>
                    {slotCalories} kcal
                  </span>
                  <button
                    onClick={() => handleOpenAdd(slot.title)}
                    className="btn-secondary"
                    style={{ padding: '6px 12px', fontSize: '0.78rem' }}
                  >
                    <Plus size={14} /> Add
                  </button>
                </div>
              </div>

              {slotMeals.length === 0 ? (
                <p style={{ color: '#64748b', fontSize: '0.88rem', fontStyle: 'italic' }}>
                  No meals logged for this category on {selectedDate}.
                </p>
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
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <h4 style={{ fontSize: '0.98rem', fontWeight: 700, color: '#f8fafc' }}>{meal.name}</h4>
                          {meal.timestamp && (
                            <span style={{ fontSize: '0.72rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: '3px' }}>
                              <Clock size={11} />
                              {new Date(meal.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          )}
                        </div>
                        <p style={{ fontSize: '0.8rem', color: '#94a3b8', marginTop: '2px' }}>
                          {meal.items?.map((i) => `${i.name} (${i.portionGrams}g)`).join(', ') || 'No item details'}
                        </p>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                        <div style={{ textAlign: 'right' }}>
                          <span style={{ fontSize: '1.05rem', fontWeight: 700, color: '#10b981' }}>
                            {meal.totalCalories} kcal
                          </span>
                          <p style={{ fontSize: '0.72rem', color: '#94a3b8' }}>
                            P: {meal.totalProtein}g • C: {meal.totalCarbs}g • F: {meal.totalFat}g
                          </p>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <button
                            onClick={() => handleOpenEdit(meal)}
                            title="Edit meal"
                            style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: '6px' }}
                          >
                            <Edit2 size={16} />
                          </button>

                          <button
                            onClick={() => handleDelete(meal._id)}
                            title="Delete meal"
                            style={{ background: 'none', border: 'none', color: '#f87171', cursor: 'pointer', padding: '6px' }}
                          >
                            <Trash2 size={16} />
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

        {/* Additional Meals Slot */}
        {additionalMeals.length > 0 && (
          <div className="glass-panel" style={{ padding: '24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#f8fafc' }}>
                Additional Meals & Snacks
              </h3>
              <button
                onClick={() => handleOpenAdd('Additional Meal')}
                className="btn-secondary"
                style={{ padding: '6px 12px', fontSize: '0.78rem' }}
              >
                <Plus size={14} /> Add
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
                    <h4 style={{ fontSize: '0.98rem', fontWeight: 700, color: '#f8fafc' }}>{meal.name}</h4>
                    <p style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
                      {meal.items?.map((i) => `${i.name} (${i.portionGrams}g)`).join(', ') || 'No item details'}
                    </p>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <div style={{ textAlign: 'right' }}>
                      <span style={{ fontSize: '1.05rem', fontWeight: 700, color: '#10b981' }}>
                        {meal.totalCalories} kcal
                      </span>
                      <p style={{ fontSize: '0.72rem', color: '#94a3b8' }}>
                        P: {meal.totalProtein}g • C: {meal.totalCarbs}g • F: {meal.totalFat}g
                      </p>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <button
                        onClick={() => handleOpenEdit(meal)}
                        title="Edit meal"
                        style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: '6px' }}
                      >
                        <Edit2 size={16} />
                      </button>

                      <button
                        onClick={() => handleDelete(meal._id)}
                        title="Delete meal"
                        style={{ background: 'none', border: 'none', color: '#f87171', cursor: 'pointer', padding: '6px' }}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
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
