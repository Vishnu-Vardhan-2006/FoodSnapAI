import React, { createContext, useContext, useState, useCallback } from 'react';

const NotificationContext = createContext();

export function NotificationProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const [calorieExceeded, setCalorieExceeded] = useState(null);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback((toast) => {
    const id = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
    const next = {
      id,
      type: toast.type || 'info',
      title: toast.title || '',
      message: toast.message || '',
    };
    setToasts((prev) => [...prev.slice(-3), next]);
    window.setTimeout(() => dismissToast(id), toast.duration || 7000);
    return id;
  }, [dismissToast]);

  const applyCalorieAlert = useCallback((alert, options = {}) => {
    if (!alert) return;
    if (alert.type === 'exceeded') {
      setCalorieExceeded(alert);
      const key = `foodsnap_cal_exceeded_${alert.calorieTarget}_${alert.consumedCalories || alert.exceededBy}`;
      const alreadyShown = typeof sessionStorage !== 'undefined' && sessionStorage.getItem(key);
      if (options.force || !alreadyShown) {
        if (typeof sessionStorage !== 'undefined') sessionStorage.setItem(key, '1');
        pushToast({
          type: 'warning',
          title: alert.title || 'Daily calorie limit exceeded',
          message: alert.message,
          duration: 9000,
        });
        if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
          try {
            new Notification(alert.title || 'Daily calorie limit exceeded', {
              body: alert.message,
            });
          } catch {
            // ignore browser notification failures
          }
        }
      }
    } else {
      setCalorieExceeded(null);
    }
  }, [pushToast]);

  return (
    <NotificationContext.Provider
      value={{ toasts, pushToast, dismissToast, calorieExceeded, applyCalorieAlert, setCalorieExceeded }}
    >
      {children}
      <div
        style={{
          position: 'fixed',
          top: '84px',
          right: '24px',
          zIndex: 200,
          display: 'flex',
          flexDirection: 'column',
          gap: '10px',
          maxWidth: '380px',
          width: 'calc(100vw - 48px)',
        }}
      >
        {toasts.map((toast) => {
          const isWarn = toast.type === 'warning';
          return (
            <div
              key={toast.id}
              className="glass-panel"
              style={{
                padding: '14px 16px',
                border: isWarn ? '1px solid rgba(239, 68, 68, 0.45)' : '1px solid rgba(16, 185, 129, 0.35)',
                background: isWarn ? 'rgba(127, 29, 29, 0.92)' : 'rgba(6, 78, 59, 0.92)',
                color: '#fff',
                boxShadow: '0 12px 32px rgba(0,0,0,0.35)',
              }}
            >
              <div style={{ fontWeight: 800, fontSize: '0.92rem', marginBottom: '4px' }}>
                {isWarn ? '⚠️ ' : ''}{toast.title}
              </div>
              <div style={{ fontSize: '0.84rem', lineHeight: 1.45, opacity: 0.95 }}>
                {toast.message}
              </div>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                style={{
                  marginTop: '8px',
                  background: 'transparent',
                  border: 'none',
                  color: '#fff',
                  cursor: 'pointer',
                  fontSize: '0.78rem',
                  fontWeight: 600,
                }}
              >
                Dismiss
              </button>
            </div>
          );
        })}
      </div>
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const ctx = useContext(NotificationContext);
  if (!ctx) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return ctx;
}
