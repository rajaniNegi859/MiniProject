import { createContext, useCallback, useEffect, useMemo, useState } from 'react';

export const UIContext = createContext(null);

const STORAGE_KEY = 'votingapp-darkmode';

const getInitialDarkMode = () => {
  if (typeof window === 'undefined') return false;
  const stored = window.localStorage.getItem(STORAGE_KEY);
  if (stored === 'true') return true;
  if (stored === 'false') return false;
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
};

export const UIProvider = ({ children }) => {
  const [darkMode, setDarkMode] = useState(getInitialDarkMode);
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    window.localStorage.setItem(STORAGE_KEY, String(darkMode));
  }, [darkMode]);

  const addToast = useCallback((message, type = 'info') => {
    const id = crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, message, type }]);

    window.setTimeout(() => {
      setToasts((prev) => prev.filter((toast) => toast.id !== id));
    }, 4000);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  const toggleDarkMode = useCallback(() => {
    setDarkMode((prev) => !prev);
  }, []);

  const value = useMemo(
    () => ({
      darkMode,
      toggleDarkMode,
      toasts,
      addToast,
      removeToast
    }),
    [darkMode, toggleDarkMode, toasts, addToast, removeToast]
  );

  return <UIContext.Provider value={value}>{children}</UIContext.Provider>;
};
