import React, { useState } from 'react';
import Header from './components/Header.jsx';
import HomeScreen from './components/HomeScreen.jsx';
import CameraView from './components/CameraView.jsx';
import UploadModal from './components/UploadModal.jsx';
import AnalysisLoader from './components/AnalysisLoader.jsx';
import ResultsDashboard from './components/ResultsDashboard.jsx';
import NoFoodModal from './components/NoFoodModal.jsx';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState('home'); // 'home' | 'camera' | 'upload' | 'analyzing' | 'results'
  const [selectedImageFile, setSelectedImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [errorAlert, setErrorAlert] = useState(null);
  const [noFoodError, setNoFoodError] = useState(null);

  const resetAll = () => {
    setCurrentScreen('home');
    setSelectedImageFile(null);
    setPreviewUrl(null);
    setAnalysisResult(null);
    setErrorAlert(null);
    setNoFoodError(null);
  };

  const handleStartAnalysis = async (file, localPreviewUrl) => {
    setSelectedImageFile(file);
    setPreviewUrl(localPreviewUrl);
    setCurrentScreen('analyzing');
    setErrorAlert(null);
    setNoFoodError(null);

    const formData = new FormData();
    formData.append('image', file);

    try {
      const response = await fetch('/predict', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`Server returned status ${response.status}`);
      }

      const data = await response.json();
      
      if (data.status === 'no_food_detected') {
        setCurrentScreen('home');
        setNoFoodError(data.message || "No food detected in this image. Please upload a clear photo of food.");
        return;
      }

      if (data.status === 'error') {
        throw new Error(data.message || 'Error processing image');
      }

      setAnalysisResult(data);
      setCurrentScreen('results');
    } catch (err) {
      console.error("Prediction API error:", err);
      setErrorAlert(err.message || "Failed to analyze image. Please ensure the backend is running.");
      setCurrentScreen('home');
    }
  };

  return (
    <div className="app-container">
      <Header onReset={resetAll} currentScreen={currentScreen} />

      {/* No Food Detected Popup Modal */}
      {noFoodError && (
        <NoFoodModal
          message={noFoodError}
          previewUrl={previewUrl}
          onTryAgain={resetAll}
        />
      )}

      {errorAlert && (
        <div style={{
          padding: '16px 20px',
          borderRadius: '16px',
          background: 'rgba(239, 68, 68, 0.15)',
          border: '1px solid rgba(239, 68, 68, 0.3)',
          color: '#f87171',
          marginBottom: '24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          <span>⚠️ {errorAlert}</span>
          <button
            onClick={() => setErrorAlert(null)}
            style={{ background: 'none', border: 'none', color: '#f87171', cursor: 'pointer', fontWeight: 700 }}
          >
            ✕
          </button>
        </div>
      )}

      {currentScreen === 'home' && (
        <HomeScreen
          onOpenCamera={() => setCurrentScreen('camera')}
          onOpenUpload={() => setCurrentScreen('upload')}
        />
      )}

      {currentScreen === 'camera' && (
        <CameraView
          onCapture={(file, url) => handleStartAnalysis(file, url)}
          onClose={() => setCurrentScreen('home')}
        />
      )}

      {currentScreen === 'upload' && (
        <UploadModal
          onUpload={(file, url) => handleStartAnalysis(file, url)}
          onClose={() => setCurrentScreen('home')}
        />
      )}

      {currentScreen === 'analyzing' && (
        <AnalysisLoader previewUrl={previewUrl} />
      )}

      {currentScreen === 'results' && (
        <ResultsDashboard
          data={analysisResult}
          originalImageUrl={previewUrl}
          onReset={resetAll}
        />
      )}
    </div>
  );
}
