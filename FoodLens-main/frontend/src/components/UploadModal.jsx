import React, { useState, useRef } from 'react';
import { Upload, Image as ImageIcon, X, ArrowRight, Check } from 'lucide-react';

export default function UploadModal({ onUpload, onClose }) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

  const handleFileSelect = (file) => {
    if (!file || !file.type.startsWith('image/')) return;
    setSelectedFile(file);
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  const handleSubmit = () => {
    if (selectedFile && previewUrl) {
      onUpload(selectedFile, previewUrl);
    }
  };

  return (
    <div className="glass-panel" style={{ padding: '28px', maxWidth: '640px', margin: '0 auto' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
        <h3 style={{ fontSize: '1.25rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Upload size={20} color="#38bdf8" />
          <span>Upload Food Image</span>
        </h3>
        <button onClick={onClose} className="btn-secondary" style={{ padding: '6px 12px', fontSize: '0.85rem' }}>
          <X size={16} /> Close
        </button>
      </div>

      {!previewUrl ? (
        <div
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          style={{
            border: `2px dashed ${isDragging ? '#10b981' : 'rgba(255, 255, 255, 0.18)'}`,
            background: isDragging ? 'rgba(16, 185, 129, 0.08)' : 'rgba(255, 255, 255, 0.02)',
            borderRadius: '20px',
            padding: '48px 24px',
            textAlign: 'center',
            cursor: 'pointer',
            transition: 'all 0.2s ease'
          }}
        >
          <input
            type="file"
            ref={fileInputRef}
            onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
            accept="image/*"
            style={{ display: 'none' }}
          />

          <div style={{
            width: '64px',
            height: '64px',
            borderRadius: '20px',
            background: 'rgba(56, 189, 248, 0.12)',
            color: '#38bdf8',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 16px'
          }}>
            <ImageIcon size={32} />
          </div>

          <p style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '6px' }}>
            Click or drag food image here
          </p>
          <p style={{ fontSize: '0.85rem', color: '#64748b' }}>
            Supports JPG, PNG, WEBP, HEIC (Up to 15MB)
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div style={{
            position: 'relative',
            borderRadius: '16px',
            overflow: 'hidden',
            maxHeight: '360px',
            background: '#000',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <img src={previewUrl} alt="Selected preview" style={{ maxWidth: '100%', maxHeight: '360px', objectFit: 'contain' }} />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
            <button
              onClick={() => { setSelectedFile(null); setPreviewUrl(null); }}
              className="btn-secondary"
              style={{ padding: '12px 20px' }}
            >
              Choose Different Image
            </button>

            <button
              onClick={handleSubmit}
              className="btn-primary"
              style={{ padding: '12px 24px' }}
            >
              <Check size={18} />
              <span>Analyze Food</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
