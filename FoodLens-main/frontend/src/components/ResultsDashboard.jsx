import React, { useState } from 'react';
import { RefreshCw, Eye, Layers, Flame, Scale, Clock, ListChecks, CheckCircle2, ChevronDown, PieChart } from 'lucide-react';

export default function ResultsDashboard({ data, originalImageUrl, onReset }) {
  const [activeTab, setActiveTab] = useState('annotated'); // 'annotated' | 'original'

  if (!data) return null;

  const {
    calories,
    protein,
    carbs,
    fat,
    estimated_foodmass,
    list_of_ingredients,
    inference_time,
    annotated_image,
    detected_items = []
  } = data;

  // Extract numeric macro values for visual progress bar
  const pVal = parseFloat(protein) || 0;
  const cVal = parseFloat(carbs) || 0;
  const fVal = parseFloat(fat) || 0;
  const pCal = pVal * 4;
  const cCal = cVal * 4;
  const fCal = fVal * 9;
  const totalCal = pCal + cCal + fCal || 1;

  const pPct = Math.round((pCal / totalCal) * 100);
  const cPct = Math.round((cCal / totalCal) * 100);
  const fPct = Math.min(100, Math.max(0, 100 - pPct - cPct));

  const ingredientsList = typeof list_of_ingredients === 'string'
    ? list_of_ingredients.split(',').map(s => s.trim()).filter(Boolean)
    : (Array.isArray(list_of_ingredients) ? list_of_ingredients : []);

  const imageToShow = (activeTab === 'annotated' && annotated_image)
    ? (annotated_image.startsWith('data:') ? annotated_image : `data:image/jpeg;base64,${annotated_image}`)
    : originalImageUrl;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
      {/* Top Banner / Controls */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h2 style={{ fontSize: '1.8rem', fontWeight: 800, color: '#f8fafc', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span>Analysis Results</span>
            <span style={{ fontSize: '0.8rem', padding: '4px 10px', borderRadius: '12px', background: 'rgba(16, 185, 129, 0.15)', color: '#34d399', border: '1px solid rgba(16, 185, 129, 0.3)' }}>
              Completed
            </span>
          </h2>
          <p style={{ fontSize: '0.88rem', color: '#94a3b8' }}>FoodLens AI Segmentation & Nutritional Assessment</p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          {inference_time && (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '8px 14px',
              borderRadius: '12px',
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              color: '#cbd5e1',
              fontSize: '0.85rem',
              fontWeight: 600
            }}>
              <Clock size={16} color="#38bdf8" />
              <span>Inference Time: {inference_time}</span>
            </div>
          )}

          <button onClick={onReset} className="btn-primary" style={{ padding: '10px 20px', fontSize: '0.95rem' }}>
            <RefreshCw size={16} />
            <span>Try Another Image</span>
          </button>
        </div>
      </div>

      {/* Main Grid: Left Image Viewer, Right Macro Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px' }}>
        
        {/* Image Card & Overlay Toggle */}
        <div className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '0.9rem', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Detected Segmentation
            </span>

            {/* Toggle Switch */}
            <div style={{
              display: 'flex',
              background: 'rgba(0, 0, 0, 0.4)',
              padding: '4px',
              borderRadius: '12px',
              border: '1px solid rgba(255, 255, 255, 0.08)'
            }}>
              <button
                onClick={() => setActiveTab('annotated')}
                style={{
                  padding: '6px 14px',
                  borderRadius: '8px',
                  border: 'none',
                  background: activeTab === 'annotated' ? '#10b981' : 'transparent',
                  color: activeTab === 'annotated' ? '#fff' : '#94a3b8',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                <Layers size={14} /> AI Overlay
              </button>

              <button
                onClick={() => setActiveTab('original')}
                style={{
                  padding: '6px 14px',
                  borderRadius: '8px',
                  border: 'none',
                  background: activeTab === 'original' ? '#10b981' : 'transparent',
                  color: activeTab === 'original' ? '#fff' : '#94a3b8',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                <Eye size={14} /> Original
              </button>
            </div>
          </div>

          <div style={{
            borderRadius: '16px',
            overflow: 'hidden',
            background: '#000',
            aspectRatio: '4/3',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
            position: 'relative'
          }}>
            {imageToShow ? (
              <img
                src={imageToShow}
                alt="Food detection result"
                style={{ width: '100%', height: '100%', objectFit: 'contain' }}
              />
            ) : (
              <p style={{ color: '#64748b' }}>No image preview</p>
            )}
          </div>
        </div>

        {/* Nutrition Summary Cards */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          
          {/* Main Calorie Header Card */}
          <div className="glass-panel" style={{
            padding: '24px',
            background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.15) 0%, rgba(18, 25, 41, 0.8) 100%)',
            border: '1px solid rgba(16, 185, 129, 0.3)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <p style={{ fontSize: '0.85rem', fontWeight: 600, color: '#34d399', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Total Estimated Energy
                </p>
                <h3 style={{ fontSize: '2.4rem', fontWeight: 800, color: '#ffffff', lineHeight: 1.2 }}>
                  {calories}
                </h3>
              </div>

              <div style={{
                width: '56px',
                height: '56px',
                borderRadius: '16px',
                background: 'rgba(16, 185, 129, 0.2)',
                color: '#10b981',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <Flame size={32} />
              </div>
            </div>

            {/* Macro Distribution Bar */}
            <div style={{ marginTop: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: '#94a3b8', marginBottom: '8px' }}>
                <span>Macro Energy Ratio</span>
                <span style={{ fontWeight: 600, color: '#cbd5e1' }}>4-4-9 Atwater Formula</span>
              </div>
              <div style={{ display: 'flex', height: '10px', borderRadius: '5px', overflow: 'hidden', background: 'rgba(255,255,255,0.08)' }}>
                <div style={{ width: `${pPct}%`, background: '#38bdf8' }} title={`Protein: ${pPct}%`} />
                <div style={{ width: `${cPct}%`, background: '#f59e0b' }} title={`Carbs: ${cPct}%`} />
                <div style={{ width: `${fPct}%`, background: '#ec4899' }} title={`Fat: ${fPct}%`} />
              </div>

              <div style={{ display: 'flex', gap: '16px', marginTop: '10px', fontSize: '0.78rem', color: '#cbd5e1' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#38bdf8' }} /> Protein ({pPct}%)
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#f59e0b' }} /> Carbs ({cPct}%)
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#ec4899' }} /> Fat ({fPct}%)
                </span>
              </div>
            </div>
          </div>

          {/* 4 Grid Cards: Mass, Protein, Carbs, Fat */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '14px' }}>
            
            <div className="glass-card" style={{ padding: '16px 20px' }}>
              <p style={{ fontSize: '0.78rem', fontWeight: 600, color: '#94a3b8' }}>ESTIMATED MASS</p>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px', marginTop: '4px' }}>
                <span style={{ fontSize: '1.5rem', fontWeight: 700, color: '#f8fafc' }}>{estimated_foodmass}</span>
                <Scale size={16} color="#94a3b8" />
              </div>
            </div>

            <div className="glass-card" style={{ padding: '16px 20px', borderLeft: '4px solid #38bdf8' }}>
              <p style={{ fontSize: '0.78rem', fontWeight: 600, color: '#38bdf8' }}>PROTEIN</p>
              <div style={{ marginTop: '4px' }}>
                <span style={{ fontSize: '1.5rem', fontWeight: 700, color: '#f8fafc' }}>{protein}</span>
              </div>
            </div>

            <div className="glass-card" style={{ padding: '16px 20px', borderLeft: '4px solid #f59e0b' }}>
              <p style={{ fontSize: '0.78rem', fontWeight: 600, color: '#f59e0b' }}>CARBOHYDRATES</p>
              <div style={{ marginTop: '4px' }}>
                <span style={{ fontSize: '1.5rem', fontWeight: 700, color: '#f8fafc' }}>{carbs}</span>
              </div>
            </div>

            <div className="glass-card" style={{ padding: '16px 20px', borderLeft: '4px solid #ec4899' }}>
              <p style={{ fontSize: '0.78rem', fontWeight: 600, color: '#ec4899' }}>TOTAL FAT</p>
              <div style={{ marginTop: '4px' }}>
                <span style={{ fontSize: '1.5rem', fontWeight: 700, color: '#f8fafc' }}>{fat}</span>
              </div>
            </div>

          </div>

        </div>

      </div>

      {/* Detected Ingredients Section */}
      <div className="glass-panel" style={{ padding: '24px' }}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px', color: '#f8fafc' }}>
          <ListChecks size={20} color="#10b981" />
          <span>Detected Ingredients ({ingredientsList.length})</span>
        </h3>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
          {ingredientsList.map((ing, idx) => (
            <div
              key={idx}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '8px 16px',
                borderRadius: '20px',
                background: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                color: '#e2e8f0',
                fontSize: '0.9rem',
                fontWeight: 500
              }}
            >
              <CheckCircle2 size={15} color="#34d399" />
              <span>{ing}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Per-Item Segmentation Breakdown Table */}
      {detected_items.length > 0 && (
        <div className="glass-panel" style={{ padding: '24px', overflowX: 'auto' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '16px', color: '#f8fafc' }}>
            Segmented Items Detail
          </h3>

          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem', color: '#cbd5e1' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.1)', textAlign: 'left' }}>
                <th style={{ padding: '10px', color: '#94a3b8' }}>Item Name</th>
                <th style={{ padding: '10px', color: '#94a3b8' }}>Confidence</th>
                <th style={{ padding: '10px', color: '#94a3b8' }}>Estimated Mass</th>
                <th style={{ padding: '10px', color: '#94a3b8' }}>Calories</th>
                <th style={{ padding: '10px', color: '#94a3b8' }}>Protein</th>
                <th style={{ padding: '10px', color: '#94a3b8' }}>Carbs</th>
                <th style={{ padding: '10px', color: '#94a3b8' }}>Fat</th>
              </tr>
            </thead>
            <tbody>
              {detected_items.map((item, idx) => (
                <tr key={idx} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.05)' }}>
                  <td style={{ padding: '12px 10px', fontWeight: 600, color: '#f8fafc' }}>{item.class_name}</td>
                  <td style={{ padding: '12px 10px', color: '#38bdf8' }}>{Math.round((item.confidence || 0) * 100)}%</td>
                  <td style={{ padding: '12px 10px' }}>{item.mass_g}g</td>
                  <td style={{ padding: '12px 10px', color: '#34d399', fontWeight: 600 }}>{item.calories} kcal</td>
                  <td style={{ padding: '12px 10px' }}>{item.protein_g}g</td>
                  <td style={{ padding: '12px 10px' }}>{item.carbs_g}g</td>
                  <td style={{ padding: '12px 10px' }}>{item.fat_g}g</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
