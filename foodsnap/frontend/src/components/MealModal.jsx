import React, { useState, useEffect } from 'react';
import { X, Plus, Trash2, Utensils, Check, AlertCircle, Sparkles } from 'lucide-react';
import { mealAPI, foodAPI } from '../services/api.js';

export default function MealModal({ isOpen, onClose, initialData, defaultMealType, onSaved }) {
  if (!isOpen) return null;

  const isEdit = Boolean(initialData?._id);

  const [mealName, setMealName] = useState(initialData?.name || '');
  const [mealType, setMealType] = useState(initialData?.mealType || defaultMealType || 'Meal 1 (Breakfast)');
  const [date, setDate] = useState(initialData?.date || new Date().toISOString().split('T')[0]);
  const [items, setItems] = useState(
    initialData?.items?.length
      ? initialData.items
      : [
          {
            name: '',
            portionGrams: 150,
            calories: 0,
            protein: 0,
            carbs: 0,
            fat: 0,
            fiber: 0,
          },
        ]
  );

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [searchResults, setSearchResults] = useState([]);
  const [activeSearchIndex, setActiveSearchIndex] = useState(null);

  const MEAL_CATEGORIES = [
    'Meal 1 (Breakfast)',
    'Meal 2 (Lunch)',
    'Meal 3 (Snack)',
    'Meal 4 (Dinner)',
    'Additional Meal',
  ];

  // Auto-calculate item macros and calories based on food name and portion
  const handleItemNameChange = async (index, val) => {
    const updated = [...items];
    updated[index].name = val;
    setItems(updated);

    if (val.trim().length >= 2) {
      try {
        const res = await foodAPI.search(val);
        if (res.success && res.foods) {
          setSearchResults(res.foods.slice(0, 5));
          setActiveSearchIndex(index);
        }
      } catch (e) {
        // Silently ignore search error
      }
    } else {
      setSearchResults([]);
      setActiveSearchIndex(null);
    }
  };

  const handleSelectFood = (index, food) => {
    const updated = [...items];
    const grams = updated[index].portionGrams || food.servingGrams || 100;
    const factor = grams / 100.0;

    const p = Math.round((food.protein / (food.servingGrams || 100)) * 100 * factor * 10) / 10;
    const c = Math.round((food.carbs / (food.servingGrams || 100)) * 100 * factor * 10) / 10;
    const f = Math.round((food.fat / (food.servingGrams || 100)) * 100 * factor * 10) / 10;
    const fiber = Math.round((food.fiber / (food.servingGrams || 100)) * 100 * factor * 10) / 10;
    const cal = Math.round(p * 4 + c * 4 + f * 9);

    updated[index] = {
      name: food.name,
      portionGrams: grams,
      calories: cal,
      protein: p,
      carbs: c,
      fat: f,
      fiber: fiber,
    };

    setItems(updated);
    setSearchResults([]);
    setActiveSearchIndex(null);
  };

  const handlePortionChange = (index, grams) => {
    const g = Math.max(1, Number(grams) || 0);
    const updated = [...items];
    const oldGrams = updated[index].portionGrams || 100;
    const ratio = g / (oldGrams || 1);

    const p = Math.round((updated[index].protein * ratio) * 10) / 10;
    const c = Math.round((updated[index].carbs * ratio) * 10) / 10;
    const f = Math.round((updated[index].fat * ratio) * 10) / 10;
    const fiber = Math.round((updated[index].fiber * ratio) * 10) / 10;
    const cal = Math.round(p * 4 + c * 4 + f * 9);

    updated[index] = {
      ...updated[index],
      portionGrams: g,
      calories: cal > 0 ? cal : Math.round(updated[index].calories * ratio),
      protein: p,
      carbs: c,
      fat: f,
      fiber: fiber,
    };
    setItems(updated);
  };

  const handleFieldChange = (index, field, val) => {
    const updated = [...items];
    updated[index][field] = Number(val) || 0;
    // Auto-update calories using 4-4-9 if macro altered
    if (field === 'protein' || field === 'carbs' || field === 'fat') {
      const p = field === 'protein' ? Number(val) || 0 : updated[index].protein;
      const c = field === 'carbs' ? Number(val) || 0 : updated[index].carbs;
      const f = field === 'fat' ? Number(val) || 0 : updated[index].fat;
      updated[index].calories = Math.round(p * 4 + c * 4 + f * 9);
    }
    setItems(updated);
  };

  const addItemRow = () => {
    setItems([
      ...items,
      {
        name: '',
        portionGrams: 100,
        calories: 0,
        protein: 0,
        carbs: 0,
        fat: 0,
        fiber: 0,
      },
    ]);
  };

  const removeItemRow = (idx) => {
    if (items.length <= 1) return;
    setItems(items.filter((_, i) => i !== idx));
  };

  // Live Totals
  const totalCalories = items.reduce((sum, item) => sum + (Number(item.calories) || 0), 0);
  const totalProtein = Math.round(items.reduce((sum, item) => sum + (Number(item.protein) || 0), 0) * 10) / 10;
  const totalCarbs = Math.round(items.reduce((sum, item) => sum + (Number(item.carbs) || 0), 0) * 10) / 10;
  const totalFat = Math.round(items.reduce((sum, item) => sum + (Number(item.fat) || 0), 0) * 10) / 10;
  const totalFiber = Math.round(items.reduce((sum, item) => sum + (Number(item.fiber) || 0), 0) * 10) / 10;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return; // Guard against multiple clicks

    // Validation
    const validItems = items.filter((i) => i.name.trim().length > 0);
    if (validItems.length === 0) {
      setError('Please provide at least one food item with a name.');
      return;
    }

    setError(null);
    setSubmitting(true);

    try {
      const payload = {
        name: mealName.trim() || `${mealType} (${validItems.map((i) => i.name).slice(0, 2).join(', ')})`,
        mealType,
        date,
        items: validItems,
      };

      let res;
      if (isEdit) {
        res = await mealAPI.updateMeal(initialData._id, payload);
      } else {
        res = await mealAPI.addMeal(payload);
      }

      if (onSaved) onSaved(res);
      onClose();
    } catch (err) {
      console.error('Meal save error:', err);
      setError(err.message || 'Error saving meal.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      background: 'rgba(0, 0, 0, 0.75)',
      backdropFilter: 'blur(8px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 9999,
      padding: '20px',
    }}>
      <div className="glass-panel" style={{
        maxWidth: '680px',
        width: '100%',
        maxHeight: '90vh',
        overflowY: 'auto',
        padding: '32px 28px',
        background: '#0d1322',
        border: '1px solid rgba(16, 185, 129, 0.3)',
        boxShadow: '0 25px 60px rgba(0, 0, 0, 0.8)',
        position: 'relative',
      }}>
        {/* Close Button */}
        <button
          onClick={onClose}
          style={{
            position: 'absolute',
            top: '20px',
            right: '20px',
            background: 'none',
            border: 'none',
            color: '#94a3b8',
            cursor: 'pointer',
          }}
        >
          <X size={22} />
        </button>

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
          <div style={{
            width: '42px',
            height: '42px',
            borderRadius: '12px',
            background: 'rgba(16, 185, 129, 0.15)',
            color: '#10b981',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            <Utensils size={22} />
          </div>
          <div>
            <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#f8fafc' }}>
              {isEdit ? 'Edit Meal Record' : 'Log Daily Meal'}
            </h2>
            <p style={{ fontSize: '0.82rem', color: '#94a3b8' }}>
              Record nutritional data for accurate daily calorie totals.
            </p>
          </div>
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
            marginBottom: '18px',
          }}>
            <AlertCircle size={16} flexShrink={0} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          {/* Meal Details Row */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '14px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#cbd5e1', marginBottom: '6px' }}>
                Meal Slot / Category
              </label>
              <select
                value={mealType}
                onChange={(e) => setMealType(e.target.value)}
                className="input-field"
                style={{ fontSize: '0.88rem', padding: '10px 14px' }}
              >
                {MEAL_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#cbd5e1', marginBottom: '6px' }}>
                Meal Title (Optional)
              </label>
              <input
                type="text"
                placeholder="e.g. Scrambled Eggs & Toast"
                value={mealName}
                onChange={(e) => setMealName(e.target.value)}
                className="input-field"
                style={{ fontSize: '0.88rem', padding: '10px 14px' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#cbd5e1', marginBottom: '6px' }}>
                Date
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="input-field"
                style={{ fontSize: '0.88rem', padding: '10px 14px' }}
              />
            </div>
          </div>

          {/* Food Items List */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
              <span style={{ fontSize: '0.88rem', fontWeight: 700, color: '#f8fafc' }}>
                Food Items & Portions
              </span>
              <button
                type="button"
                onClick={addItemRow}
                style={{
                  background: 'rgba(16, 185, 129, 0.15)',
                  border: '1px solid rgba(16, 185, 129, 0.3)',
                  color: '#34d399',
                  borderRadius: '8px',
                  padding: '5px 12px',
                  fontSize: '0.78rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                }}
              >
                <Plus size={14} /> Add Another Item
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {items.map((item, idx) => (
                <div
                  key={idx}
                  style={{
                    padding: '14px',
                    borderRadius: '12px',
                    background: 'rgba(255, 255, 255, 0.03)',
                    border: '1px solid rgba(255, 255, 255, 0.08)',
                    position: 'relative',
                  }}
                >
                  <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr auto', gap: '10px', alignItems: 'center' }}>
                    {/* Item Name Input with Search dropdown */}
                    <div style={{ position: 'relative' }}>
                      <label style={{ display: 'block', fontSize: '0.72rem', color: '#94a3b8', marginBottom: '4px' }}>
                        Food Name
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Oatmeal, Apple, Chicken"
                        value={item.name}
                        onChange={(e) => handleItemNameChange(idx, e.target.value)}
                        className="input-field"
                        style={{ fontSize: '0.85rem', padding: '8px 12px' }}
                      />

                      {/* Dropdown search suggestions */}
                      {activeSearchIndex === idx && searchResults.length > 0 && (
                        <div style={{
                          position: 'absolute',
                          top: '100%',
                          left: 0,
                          right: 0,
                          background: '#1a2234',
                          border: '1px solid rgba(16, 185, 129, 0.4)',
                          borderRadius: '8px',
                          zIndex: 50,
                          marginTop: '4px',
                          boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
                        }}>
                          {searchResults.map((f, i) => (
                            <div
                              key={i}
                              onClick={() => handleSelectFood(idx, f)}
                              style={{
                                padding: '8px 12px',
                                fontSize: '0.82rem',
                                color: '#f8fafc',
                                cursor: 'pointer',
                                borderBottom: i < searchResults.length - 1 ? '1px solid rgba(255,255,255,0.06)' : 'none',
                                textTransform: 'capitalize',
                              }}
                              onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(16, 185, 129, 0.15)')}
                              onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                            >
                              <strong>{f.name}</strong> • {f.calories} kcal ({f.servingGrams}g)
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Portion Grams */}
                    <div>
                      <label style={{ display: 'block', fontSize: '0.72rem', color: '#94a3b8', marginBottom: '4px' }}>
                        Portion (g)
                      </label>
                      <input
                        type="number"
                        min="1"
                        max="2000"
                        value={item.portionGrams}
                        onChange={(e) => handlePortionChange(idx, e.target.value)}
                        className="input-field"
                        style={{ fontSize: '0.85rem', padding: '8px 12px' }}
                      />
                    </div>

                    {/* Calories */}
                    <div>
                      <label style={{ display: 'block', fontSize: '0.72rem', color: '#94a3b8', marginBottom: '4px' }}>
                        Calories (kcal)
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={item.calories}
                        onChange={(e) => handleFieldChange(idx, 'calories', e.target.value)}
                        className="input-field"
                        style={{ fontSize: '0.85rem', padding: '8px 12px', color: '#34d399', fontWeight: 700 }}
                      />
                    </div>

                    {/* Delete Item Row */}
                    <div style={{ paddingTop: '18px' }}>
                      <button
                        type="button"
                        onClick={() => removeItemRow(idx)}
                        disabled={items.length <= 1}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: items.length <= 1 ? '#475569' : '#f87171',
                          cursor: items.length <= 1 ? 'not-allowed' : 'pointer',
                          padding: '6px',
                        }}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>

                  {/* Secondary Row: Macros (P, C, F, Fiber) */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px', marginTop: '8px' }}>
                    <div>
                      <span style={{ fontSize: '0.68rem', color: '#38bdf8', fontWeight: 600 }}>Protein (g)</span>
                      <input
                        type="number"
                        step="0.1"
                        min="0"
                        value={item.protein}
                        onChange={(e) => handleFieldChange(idx, 'protein', e.target.value)}
                        className="input-field"
                        style={{ fontSize: '0.8rem', padding: '6px 8px', marginTop: '2px' }}
                      />
                    </div>

                    <div>
                      <span style={{ fontSize: '0.68rem', color: '#f59e0b', fontWeight: 600 }}>Carbs (g)</span>
                      <input
                        type="number"
                        step="0.1"
                        min="0"
                        value={item.carbs}
                        onChange={(e) => handleFieldChange(idx, 'carbs', e.target.value)}
                        className="input-field"
                        style={{ fontSize: '0.8rem', padding: '6px 8px', marginTop: '2px' }}
                      />
                    </div>

                    <div>
                      <span style={{ fontSize: '0.68rem', color: '#ec4899', fontWeight: 600 }}>Fat (g)</span>
                      <input
                        type="number"
                        step="0.1"
                        min="0"
                        value={item.fat}
                        onChange={(e) => handleFieldChange(idx, 'fat', e.target.value)}
                        className="input-field"
                        style={{ fontSize: '0.8rem', padding: '6px 8px', marginTop: '2px' }}
                      />
                    </div>

                    <div>
                      <span style={{ fontSize: '0.68rem', color: '#10b981', fontWeight: 600 }}>Fiber (g)</span>
                      <input
                        type="number"
                        step="0.1"
                        min="0"
                        value={item.fiber}
                        onChange={(e) => handleFieldChange(idx, 'fiber', e.target.value)}
                        className="input-field"
                        style={{ fontSize: '0.8rem', padding: '6px 8px', marginTop: '2px' }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Live Meal Totals Summary */}
          <div style={{
            padding: '14px 18px',
            borderRadius: '12px',
            background: 'linear-gradient(90deg, rgba(16, 185, 129, 0.12) 0%, rgba(6, 182, 212, 0.08) 100%)',
            border: '1px solid rgba(16, 185, 129, 0.25)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '12px',
          }}>
            <div>
              <span style={{ fontSize: '0.72rem', color: '#34d399', fontWeight: 700, textTransform: 'uppercase' }}>
                Estimated Meal Total
              </span>
              <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#ffffff' }}>
                {totalCalories} kcal
              </div>
            </div>

            <div style={{ fontSize: '0.8rem', color: '#94a3b8', display: 'flex', gap: '12px' }}>
              <span>P: <strong style={{ color: '#38bdf8' }}>{totalProtein}g</strong></span>
              <span>C: <strong style={{ color: '#f59e0b' }}>{totalCarbs}g</strong></span>
              <span>F: <strong style={{ color: '#ec4899' }}>{totalFat}g</strong></span>
              <span>Fiber: <strong style={{ color: '#10b981' }}>{totalFiber}g</strong></span>
            </div>
          </div>

          {/* Action Buttons */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '12px', marginTop: '8px' }}>
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="btn-secondary"
              style={{ padding: '12px 20px', fontSize: '0.9rem' }}
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={submitting}
              className="btn-primary"
              style={{ padding: '12px 28px', fontSize: '0.95rem' }}
            >
              <Check size={18} />
              <span>{submitting ? 'Saving to Database...' : isEdit ? 'Save Changes' : 'Log Meal'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
