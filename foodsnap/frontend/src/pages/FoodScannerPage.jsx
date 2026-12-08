import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Camera,
  Upload,
  Sparkles,
  Layers,
  Eye,
  Check,
  RefreshCw,
  Plus,
  Minus,
  Utensils,
  Clock,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { foodAPI, mealAPI } from '../services/api.js';
import CameraModal from '../components/CameraModal.jsx';
import NoFoodModal from '../components/NoFoodModal.jsx';
import { useNotifications } from '../context/NotificationContext.jsx';

export default function FoodScannerPage() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const { applyCalorieAlert } = useNotifications();

  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [cameraOpen, setCameraOpen] = useState(false);

  const [analyzing, setAnalyzing] = useState(false);
  const [scanStep, setScanStep] = useState(0);

  // Results state
  const [analysisResult, setAnalysisResult] = useState(null);
  const [itemsList, setItemsList] = useState([]);
  const [activeTab, setActiveTab] = useState('annotated'); // 'annotated' | 'original'
  const [mealType, setMealType] = useState('Meal 2 (Lunch)');
  const [savingMeal, setSavingMeal] = useState(false);

  // Non-Food rejection modal state
  const [noFoodError, setNoFoodError] = useState(null);

  const SCAN_STEPS = [
    'Uploading image to FoodSnap AI...',
    'Validating food presence & context...',
    'Running YOLOv11 instance segmentation...',
    'Extracting bounding masks & portion estimation...',
    'Calculating 4-4-9 Atwater nutritional profile...',
  ];

  const handleFileSelect = (file) => {
    if (!file || !file.type.startsWith('image/')) return;
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setAnalysisResult(null);
    setNoFoodError(null);
  };

  const handleCameraCapture = (file, url) => {
    setSelectedFile(file);
    setPreviewUrl(url);
    setAnalysisResult(null);
    setNoFoodError(null);
  };

  const handleAnalyze = async () => {
    if (!selectedFile) return;

    setAnalyzing(true);
    setScanStep(0);
    setNoFoodError(null);

    const stepInterval = setInterval(() => {
      setScanStep((prev) => (prev < SCAN_STEPS.length - 1 ? prev + 1 : prev));
    }, 600);

    const formData = new FormData();
    formData.append('image', selectedFile);

    try {
      const res = await foodAPI.analyze(formData);
      clearInterval(stepInterval);

      // NON-FOOD VALIDATION CHECK
      if (!res.is_food || !res.items?.length) {
        setNoFoodError(res.message || 'Please upload a valid food image.');
        setAnalysisResult(null);
        setItemsList([]);
        setAnalyzing(false);
        return;
      }

      setAnalysisResult(res);
      setItemsList(res.items || []);
      setAnalyzing(false);
    } catch (err) {
      clearInterval(stepInterval);
      setAnalyzing(false);
      setNoFoodError(err.message || 'Please upload a valid food image.');
    }
  };

  // Adjust portion grams for an item
  const handlePortionChange = (index, delta) => {
    const updated = [...itemsList];
    const currentGrams = updated[index].portionGrams || 100;
    const newGrams = Math.max(10, currentGrams + delta);

    const basePer100g = {
      p: (updated[index].protein / currentGrams) * 100,
      c: (updated[index].carbs / currentGrams) * 100,
      f: (updated[index].fat / currentGrams) * 100,
      fiber: (updated[index].fiber / currentGrams) * 100,
    };

    const factor = newGrams / 100.0;
    const p = Math.round(basePer100g.p * factor * 10) / 10;
    const c = Math.round(basePer100g.c * factor * 10) / 10;
    const f = Math.round(basePer100g.f * factor * 10) / 10;
    const fiber = Math.round(basePer100g.fiber * factor * 10) / 10;
    const calories = Math.round(p * 4 + c * 4 + f * 9);

    updated[index] = {
      ...updated[index],
      portionGrams: newGrams,
      calories,
      protein: p,
      carbs: c,
      fat: f,
      fiber,
    };

    setItemsList(updated);
  };

  // Compute live meal totals from itemsList
  const liveTotals = itemsList.reduce(
    (acc, curr) => ({
      calories: acc.calories + (curr.calories || 0),
      protein: Math.round((acc.protein + (curr.protein || 0)) * 10) / 10,
      carbs: Math.round((acc.carbs + (curr.carbs || 0)) * 10) / 10,
      fat: Math.round((acc.fat + (curr.fat || 0)) * 10) / 10,
      fiber: Math.round((acc.fiber + (curr.fiber || 0)) * 10) / 10,
      mass: acc.mass + (curr.portionGrams || 0),
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0, mass: 0 }
  );

  const handleSaveMeal = async () => {
    if (itemsList.length === 0) return;
    setSavingMeal(true);

    try {
      const saved = await mealAPI.addMeal({
        name: `${mealType} (${itemsList.map((i) => i.name || i.class_name).slice(0, 2).join(', ')})`,
        mealType,
        items: itemsList.map((i) => ({
          ...i,
          name: i.name || i.class_name,
          portionGrams: i.portionGrams || i.estimated_portion_grams || 100,
        })),
        imageUrl: previewUrl,
        annotatedImageUrl: analysisResult?.annotated_image,
        isAiDetected: true,
      });

      applyCalorieAlert(saved.calorieAlert, { force: true });
      navigate('/dashboard');
    } catch (err) {
      alert(err.message || 'Error saving meal');
    } finally {
      setSavingMeal(false);
    }
  };

  const handleReset = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    setAnalysisResult(null);
    setItemsList([]);
    setNoFoodError(null);
  };

  return (
    <div style={{ maxWidth: '960px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '28px' }}>
      {/* Header */}
      <div>
        <h1 style={{ fontSize: '1.9rem', fontWeight: 800, color: '#f8fafc', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span>AI Food Scanner</span>
          <span style={{ fontSize: '0.75rem', padding: '3px 8px', borderRadius: '12px', background: 'rgba(16, 185, 129, 0.2)', color: '#34d399', fontWeight: 700 }}>
            YOLOv11-seg
          </span>
        </h1>
        <p style={{ fontSize: '0.9rem', color: '#94a3b8' }}>
          Upload or capture an image of your meal to identify ingredients and calculate estimated nutrition.
        </p>
      </div>

      {/* Non-Food Warning Modal */}
      {noFoodError && (
        <NoFoodModal
          message={noFoodError}
          previewUrl={previewUrl}
          onUploadAnother={() => {
            setNoFoodError(null);
            fileInputRef.current?.click();
          }}
          onTryCamera={() => {
            setNoFoodError(null);
            setCameraOpen(true);
          }}
          onClose={() => setNoFoodError(null)}
        />
      )}

      {/* Camera Capture Modal */}
      {cameraOpen && (
        <CameraModal
          onCapture={handleCameraCapture}
          onClose={() => setCameraOpen(false)}
        />
      )}

      {/* STEP 1: Image Selection Interface (Upload or Camera) */}
      {!previewUrl && !analyzing && !analysisResult && (
        <div className="glass-panel" style={{ padding: '48px 32px', textAlign: 'center' }}>
          <div style={{
            width: '64px',
            height: '64px',
            borderRadius: '20px',
            background: 'rgba(16, 185, 129, 0.12)',
            color: '#10b981',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 20px'
          }}>
            <Camera size={32} />
          </div>

          <h3 style={{ fontSize: '1.4rem', fontWeight: 700, color: '#f8fafc', marginBottom: '8px' }}>
            Analyze Your Food
          </h3>
          <p style={{ fontSize: '0.9rem', color: '#94a3b8', maxWidth: '480px', margin: '0 auto 32px' }}>
            Snap a fresh photo using your device camera or upload an existing image file (JPG, PNG, WEBP).
          </p>

          <input
            type="file"
            ref={fileInputRef}
            onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
            accept="image/jpeg,image/png,image/webp,image/jpg"
            style={{ display: 'none' }}
          />

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '16px', flexWrap: 'wrap' }}>
            <button onClick={() => fileInputRef.current?.click()} className="btn-primary" style={{ padding: '14px 28px' }}>
              <Upload size={18} />
              <span>Upload Image</span>
            </button>

            <button onClick={() => setCameraOpen(true)} className="btn-secondary" style={{ padding: '14px 28px' }}>
              <Camera size={18} />
              <span>Open Camera</span>
            </button>
          </div>

          <p style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '28px' }}>
            Supports JPG, JPEG, PNG, WEBP • Max size: 15MB
          </p>
        </div>
      )}

      {/* STEP 2: Image Preview & Confirmation */}
      {previewUrl && !analyzing && !analysisResult && (
        <div className="glass-panel" style={{ padding: '28px', maxWidth: '640px', margin: '0 auto', width: '100%' }}>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#f8fafc', marginBottom: '16px' }}>
            Image Preview
          </h3>

          <div style={{
            position: 'relative',
            borderRadius: '16px',
            overflow: 'hidden',
            background: '#000',
            aspectRatio: '4/3',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 8px 30px rgba(0,0,0,0.5)'
          }}>
            <img src={previewUrl} alt="Selected food" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '14px', marginTop: '20px' }}>
            <button onClick={handleReset} className="btn-secondary">
              <RefreshCw size={16} />
              <span>Change Image</span>
            </button>

            <button onClick={handleAnalyze} className="btn-primary" style={{ padding: '14px 28px', fontSize: '1rem' }}>
              <Sparkles size={18} />
              <span>Analyze Food</span>
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: High-Tech Scanning Loader */}
      {analyzing && (
        <div className="glass-panel" style={{ padding: '40px 24px', maxWidth: '580px', margin: '0 auto', textAlign: 'center', width: '100%' }}>
          <div style={{
            position: 'relative',
            width: '100%',
            maxWidth: '380px',
            height: '240px',
            margin: '0 auto 24px',
            borderRadius: '16px',
            overflow: 'hidden',
            border: '1px solid rgba(16, 185, 129, 0.3)',
            boxShadow: '0 0 30px rgba(16, 185, 129, 0.2)'
          }}>
            <img src={previewUrl} alt="Scanning" style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'brightness(0.8)' }} />
            <div className="scanning-line" />
          </div>

          <h3 style={{ fontSize: '1.3rem', fontWeight: 700, color: '#f8fafc', marginBottom: '8px' }}>
            Analyzing Your Food...
          </h3>

          <p style={{ fontSize: '0.92rem', color: '#34d399', fontWeight: 600, minHeight: '24px', marginBottom: '24px' }}>
            {SCAN_STEPS[scanStep]}
          </p>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
            {SCAN_STEPS.map((_, idx) => (
              <div
                key={idx}
                style={{
                  width: idx === scanStep ? '22px' : '8px',
                  height: '8px',
                  borderRadius: '4px',
                  background: idx <= scanStep ? '#10b981' : 'rgba(255, 255, 255, 0.15)',
                  transition: 'all 0.3s ease'
                }}
              />
            ))}
          </div>
        </div>
      )}

      {/* STEP 4: Detection Results & Portion Adjustments */}
      {analysisResult && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Top Banner with Inference Time and Reset */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '14px' }}>
            <div>
              <span style={{ fontSize: '0.8rem', color: '#10b981', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                DETECTION COMPLETE
              </span>
              <h2 style={{ fontSize: '1.7rem', fontWeight: 800, color: '#f8fafc' }}>
                Estimated Nutrition
              </h2>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              {analysisResult.inference_time && (
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '6px 12px',
                  borderRadius: '10px',
                  background: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  color: '#94a3b8',
                  fontSize: '0.8rem'
                }}>
                  <Clock size={14} color="#38bdf8" />
                  <span>{analysisResult.inference_time}</span>
                </div>
              )}

              <button onClick={handleReset} className="btn-secondary" style={{ padding: '8px 16px', fontSize: '0.85rem' }}>
                <RefreshCw size={14} />
                <span>Scan Another</span>
              </button>
            </div>
          </div>

          {/* Grid: Image Overlay + Macro Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
            
            {/* Image viewer with toggle */}
            <div className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase' }}>
                  Segmentation Overlay
                </span>

                <div style={{ display: 'flex', background: 'rgba(0,0,0,0.4)', padding: '3px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.08)' }}>
                  <button
                    onClick={() => setActiveTab('annotated')}
                    style={{
                      padding: '5px 12px',
                      borderRadius: '8px',
                      border: 'none',
                      background: activeTab === 'annotated' ? '#10b981' : 'transparent',
                      color: activeTab === 'annotated' ? '#fff' : '#94a3b8',
                      fontSize: '0.78rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px'
                    }}
                  >
                    <Layers size={13} /> AI Overlay
                  </button>

                  <button
                    onClick={() => setActiveTab('original')}
                    style={{
                      padding: '5px 12px',
                      borderRadius: '8px',
                      border: 'none',
                      background: activeTab === 'original' ? '#10b981' : 'transparent',
                      color: activeTab === 'original' ? '#fff' : '#94a3b8',
                      fontSize: '0.78rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px'
                    }}
                  >
                    <Eye size={13} /> Original
                  </button>
                </div>
              </div>

              <div style={{
                position: 'relative',
                borderRadius: '16px',
                overflow: 'hidden',
                background: '#000',
                aspectRatio: '4/3',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}>
                <img
                  src={activeTab === 'annotated' && analysisResult.annotated_image ? analysisResult.annotated_image : previewUrl}
                  alt="Food detection overlay"
                  style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                />
              </div>
            </div>

            {/* Calculated Macros & Meal Type Selector */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              
              <div className="glass-panel" style={{
                padding: '24px',
                background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.12) 0%, rgba(18, 25, 41, 0.9) 100%)',
                border: '1px solid rgba(16, 185, 129, 0.3)'
              }}>
                <p style={{ fontSize: '0.8rem', fontWeight: 700, color: '#34d399', textTransform: 'uppercase' }}>
                  ESTIMATED MEAL ENERGY
                </p>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px', margin: '6px 0 16px' }}>
                  <span style={{ fontSize: '2.8rem', fontWeight: 800, color: '#ffffff' }}>{liveTotals.calories}</span>
                  <span style={{ fontSize: '1.1rem', color: '#94a3b8', fontWeight: 600 }}>kcal</span>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px' }}>
                  <div style={{ background: 'rgba(255,255,255,0.04)', padding: '10px 8px', borderRadius: '10px', textAlign: 'center' }}>
                    <p style={{ fontSize: '0.7rem', color: '#38bdf8', fontWeight: 700 }}>PROTEIN</p>
                    <p style={{ fontSize: '1.1rem', fontWeight: 700, color: '#fff' }}>{liveTotals.protein}g</p>
                  </div>
                  <div style={{ background: 'rgba(255,255,255,0.04)', padding: '10px 8px', borderRadius: '10px', textAlign: 'center' }}>
                    <p style={{ fontSize: '0.7rem', color: '#f59e0b', fontWeight: 700 }}>CARBS</p>
                    <p style={{ fontSize: '1.1rem', fontWeight: 700, color: '#fff' }}>{liveTotals.carbs}g</p>
                  </div>
                  <div style={{ background: 'rgba(255,255,255,0.04)', padding: '10px 8px', borderRadius: '10px', textAlign: 'center' }}>
                    <p style={{ fontSize: '0.7rem', color: '#ec4899', fontWeight: 700 }}>FAT</p>
                    <p style={{ fontSize: '1.1rem', fontWeight: 700, color: '#fff' }}>{liveTotals.fat}g</p>
                  </div>
                  <div style={{ background: 'rgba(255,255,255,0.04)', padding: '10px 8px', borderRadius: '10px', textAlign: 'center' }}>
                    <p style={{ fontSize: '0.7rem', color: '#10b981', fontWeight: 700 }}>FIBER</p>
                    <p style={{ fontSize: '1.1rem', fontWeight: 700, color: '#fff' }}>{liveTotals.fiber}g</p>
                  </div>
                </div>
              </div>

              {/* Meal Type Selection & Save Button */}
              <div className="glass-panel" style={{ padding: '20px' }}>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#cbd5e1', marginBottom: '8px' }}>
                  Assign to Meal Category:
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '8px', marginBottom: '16px' }}>
                  {['Meal 1 (Breakfast)', 'Meal 2 (Lunch)', 'Meal 3 (Snack)', 'Meal 4 (Dinner)', 'Additional Meal'].map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setMealType(type)}
                      style={{
                        padding: '10px 8px',
                        borderRadius: '10px',
                        border: mealType === type ? '1px solid #10b981' : '1px solid rgba(255,255,255,0.1)',
                        background: mealType === type ? 'rgba(16, 185, 129, 0.2)' : 'rgba(255,255,255,0.03)',
                        color: mealType === type ? '#34d399' : '#94a3b8',
                        fontWeight: 600,
                        fontSize: '0.8rem',
                        cursor: 'pointer'
                      }}
                    >
                      {type}
                    </button>
                  ))}
                </div>

                <button
                  onClick={handleSaveMeal}
                  disabled={savingMeal}
                  className="btn-primary"
                  style={{ width: '100%', padding: '14px', fontSize: '1rem' }}
                >
                  <Check size={18} />
                  <span>{savingMeal ? 'Logging to Daily Tracker...' : 'Save & Log Meal'}</span>
                </button>
              </div>

            </div>

          </div>

          {/* Detected Items & Manual Portion Adjuster Table */}
          <div className="glass-panel" style={{ padding: '24px' }}>
            <div style={{ marginBottom: '16px' }}>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#f8fafc' }}>
                Detected Ingredients & Portion Adjustment
              </h3>
              <p style={{ fontSize: '0.82rem', color: '#94a3b8' }}>
                Adjust portion grams using the [+] and [-] controls to calibrate estimated calorie calculations.
              </p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {itemsList.map((item, idx) => (
                <div
                  key={idx}
                  className="glass-card"
                  style={{
                    padding: '16px 20px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '14px'
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontSize: '1rem', fontWeight: 700, color: '#f8fafc', textTransform: 'capitalize' }}>
                        {item.name || item.class_name}
                      </span>
                      {item.confidence && (
                        <span style={{ fontSize: '0.72rem', padding: '2px 8px', borderRadius: '10px', background: 'rgba(56, 189, 248, 0.15)', color: '#38bdf8' }}>
                          {Math.round(item.confidence * 100)}% match
                        </span>
                      )}
                    </div>
                    <p style={{ fontSize: '0.78rem', color: '#94a3b8', marginTop: '2px' }}>
                      P: {item.protein}g • C: {item.carbs}g • F: {item.fat}g • {item.calories} kcal
                    </p>
                  </div>

                  {/* Portion Adjuster Controls: [-] 150g [+] */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <button
                      onClick={() => handlePortionChange(idx, -25)}
                      style={{
                        width: '32px',
                        height: '32px',
                        borderRadius: '8px',
                        background: 'rgba(255,255,255,0.08)',
                        border: '1px solid rgba(255,255,255,0.15)',
                        color: '#fff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer'
                      }}
                    >
                      <Minus size={14} />
                    </button>

                    <span style={{ fontSize: '0.95rem', fontWeight: 700, minWidth: '60px', textAlign: 'center' }}>
                      {item.portionGrams} g
                    </span>

                    <button
                      onClick={() => handlePortionChange(idx, 25)}
                      style={{
                        width: '32px',
                        height: '32px',
                        borderRadius: '8px',
                        background: 'rgba(255,255,255,0.08)',
                        border: '1px solid rgba(255,255,255,0.15)',
                        color: '#fff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer'
                      }}
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}
    </div>
  );
}
