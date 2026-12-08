import React, { useRef, useState, useEffect } from 'react';
import { Camera, SwitchCamera, RefreshCw, Check, X, AlertCircle } from 'lucide-react';

export default function CameraModal({ onCapture, onClose }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  const [stream, setStream] = useState(null);
  const [capturedImage, setCapturedImage] = useState(null);
  const [facingMode, setFacingMode] = useState('environment'); // default to rear camera on phones
  const [errorMsg, setErrorMsg] = useState(null);

  const startCamera = async (mode) => {
    setErrorMsg(null);
    if (stream) {
      stream.getTracks().forEach((t) => t.stop());
    }

    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: mode,
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch {
      // Fallback to simple video
      try {
        const fallbackStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
        setStream(fallbackStream);
        if (videoRef.current) {
          videoRef.current.srcObject = fallbackStream;
        }
      } catch (err) {
        setErrorMsg('Unable to access camera. Please allow camera permissions in your browser.');
      }
    }
  };

  useEffect(() => {
    startCamera(facingMode);
    return () => {
      if (stream) {
        stream.getTracks().forEach((t) => t.stop());
      }
    };
  }, [facingMode]);

  const toggleCamera = () => {
    setFacingMode((prev) => (prev === 'user' ? 'environment' : 'user'));
  };

  const handleSnap = () => {
    if (!videoRef.current) return;
    const video = videoRef.current;
    const canvas = canvasRef.current || document.createElement('canvas');
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;

    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
    setCapturedImage(dataUrl);

    if (stream) {
      stream.getTracks().forEach((t) => t.stop());
    }
  };

  const handleRetake = () => {
    setCapturedImage(null);
    startCamera(facingMode);
  };

  const handleConfirm = () => {
    if (capturedImage) {
      fetch(capturedImage)
        .then((res) => res.blob())
        .then((blob) => {
          const file = new File([blob], 'food_camera_snap.jpg', { type: 'image/jpeg' });
          onCapture(file, capturedImage);
          onClose();
        });
    }
  };

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      zIndex: 90,
      background: 'rgba(5, 8, 15, 0.9)',
      backdropFilter: 'blur(16px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '16px',
    }}>
      <div className="glass-panel" style={{
        maxWidth: '680px',
        width: '100%',
        padding: '24px',
        position: 'relative',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px', color: '#f8fafc' }}>
            <Camera size={20} color="#10b981" />
            <span>FoodSnap Camera</span>
          </h3>
          <button onClick={onClose} className="btn-secondary" style={{ padding: '6px 12px', fontSize: '0.82rem' }}>
            <X size={16} /> Close
          </button>
        </div>

        {errorMsg ? (
          <div style={{
            padding: '32px 20px',
            textAlign: 'center',
            background: 'rgba(239, 68, 68, 0.1)',
            border: '1px solid rgba(239, 68, 68, 0.3)',
            borderRadius: '16px',
            color: '#f87171'
          }}>
            <AlertCircle size={40} style={{ marginBottom: '12px' }} />
            <p style={{ fontWeight: 600, marginBottom: '6px' }}>Camera Access Required</p>
            <p style={{ fontSize: '0.9rem', color: '#cbd5e1' }}>{errorMsg}</p>
          </div>
        ) : (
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
            {!capturedImage ? (
              <>
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
                {/* Guidelines frame */}
                <div style={{
                  position: 'absolute',
                  inset: '12%',
                  border: '2px dashed rgba(255, 255, 255, 0.35)',
                  borderRadius: '16px',
                  pointerEvents: 'none'
                }} />

                {/* Flip camera */}
                <button
                  onClick={toggleCamera}
                  style={{
                    position: 'absolute',
                    top: '16px',
                    right: '16px',
                    background: 'rgba(0,0,0,0.5)',
                    border: '1px solid rgba(255,255,255,0.2)',
                    color: '#fff',
                    borderRadius: '50%',
                    width: '38px',
                    height: '38px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer'
                  }}
                >
                  <SwitchCamera size={18} />
                </button>
              </>
            ) : (
              <img src={capturedImage} alt="Captured preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            )}
          </div>
        )}

        <canvas ref={canvasRef} style={{ display: 'none' }} />

        {/* Controls */}
        {!errorMsg && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '14px', marginTop: '20px' }}>
            {!capturedImage ? (
              <button onClick={handleSnap} className="btn-primary" style={{ padding: '14px 32px', fontSize: '1rem' }}>
                <Camera size={18} />
                <span>Capture Meal Photo</span>
              </button>
            ) : (
              <>
                <button onClick={handleRetake} className="btn-secondary" style={{ padding: '12px 20px' }}>
                  <RefreshCw size={16} />
                  <span>Retake</span>
                </button>
                <button onClick={handleConfirm} className="btn-primary" style={{ padding: '12px 24px' }}>
                  <Check size={16} />
                  <span>Use Photo</span>
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
