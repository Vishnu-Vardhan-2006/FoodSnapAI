import React, { useRef, useState, useEffect } from 'react';
import { Camera, RefreshCw, Check, X, SwitchCamera, AlertCircle } from 'lucide-react';

export default function CameraView({ onCapture, onClose }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  const [stream, setStream] = useState(null);
  const [capturedImage, setCapturedImage] = useState(null);
  const [facingMode, setFacingMode] = useState('environment'); // default to rear camera on mobile
  const [errorMsg, setErrorMsg] = useState(null);

  // Start camera stream
  const startCamera = async (mode) => {
    setErrorMsg(null);
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
    }

    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: mode,
          width: { ideal: 1280 },
          height: { ideal: 720 }
        },
        audio: false
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err) {
      console.warn("Could not open camera with facingMode:", mode, err);
      // Fallback try simple video true
      try {
        const fallbackStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
        setStream(fallbackStream);
        if (videoRef.current) {
          videoRef.current.srcObject = fallbackStream;
        }
      } catch (fallbackErr) {
        console.error("Camera access failed:", fallbackErr);
        setErrorMsg("Unable to access camera. Please allow camera permissions in your browser.");
      }
    }
  };

  useEffect(() => {
    startCamera(facingMode);
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [facingMode]);

  // Flip camera toggle
  const toggleCamera = () => {
    setFacingMode(prev => prev === 'user' ? 'environment' : 'user');
  };

  // Capture snapshot from canvas
  const handleSnap = () => {
    if (!videoRef.current) return;
    const video = videoRef.current;
    const canvas = canvasRef.current || document.createElement('canvas');
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;

    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
    setCapturedImage(dataUrl);

    // Pause video stream view
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
    }
  };

  // Retake photo
  const handleRetake = () => {
    setCapturedImage(null);
    startCamera(facingMode);
  };

  // Confirm photo & send to analyzer
  const handleConfirm = () => {
    if (capturedImage) {
      // Convert dataUrl to blob/file
      fetch(capturedImage)
        .then(res => res.blob())
        .then(blob => {
          const file = new File([blob], "camera_food_capture.jpg", { type: "image/jpeg" });
          onCapture(file, capturedImage);
        });
    }
  };

  return (
    <div className="glass-panel" style={{ padding: '24px', maxWidth: '700px', margin: '0 auto' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
        <h3 style={{ fontSize: '1.25rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Camera size={20} color="#10b981" />
          <span>FoodLens Camera</span>
        </h3>
        <button onClick={onClose} className="btn-secondary" style={{ padding: '6px 12px', fontSize: '0.85rem' }}>
          <X size={16} /> Close
        </button>
      </div>

      {errorMsg ? (
        <div style={{
          padding: '32px 24px',
          textAlign: 'center',
          background: 'rgba(239, 68, 68, 0.1)',
          border: '1px solid rgba(239, 68, 68, 0.25)',
          borderRadius: '16px',
          color: '#f87171'
        }}>
          <AlertCircle size={40} style={{ marginBottom: '12px' }} />
          <p style={{ fontWeight: 600, marginBottom: '8px' }}>Camera Permission Required</p>
          <p style={{ fontSize: '0.9rem', color: '#cbd5e1' }}>{errorMsg}</p>
        </div>
      ) : (
        <div style={{ position: 'relative', borderRadius: '16px', overflow: 'hidden', background: '#000', aspectRatio: '4/3', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {!capturedImage ? (
            <>
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
              {/* Overlay camera framing guidelines */}
              <div style={{
                position: 'absolute',
                top: '15%',
                left: '15%',
                right: '15%',
                bottom: '15%',
                border: '2px dashed rgba(255, 255, 255, 0.4)',
                borderRadius: '20px',
                pointerEvents: 'none'
              }} />

              {/* Flip camera button */}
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
                  width: '40px',
                  height: '40px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer'
                }}
              >
                <SwitchCamera size={20} />
              </button>
            </>
          ) : (
            <img
              src={capturedImage}
              alt="Captured food preview"
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          )}
        </div>
      )}

      {/* Hidden Canvas */}
      <canvas ref={canvasRef} style={{ display: 'none' }} />

      {/* Controls */}
      {!errorMsg && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '16px', marginTop: '24px' }}>
          {!capturedImage ? (
            <button onClick={handleSnap} className="btn-primary" style={{ padding: '16px 32px', fontSize: '1.1rem' }}>
              <Camera size={20} />
              <span>Capture Photo</span>
            </button>
          ) : (
            <>
              <button onClick={handleRetake} className="btn-secondary">
                <RefreshCw size={18} />
                <span>Retake</span>
              </button>

              <button onClick={handleConfirm} className="btn-primary">
                <Check size={18} />
                <span>Use Photo & Analyze</span>
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
