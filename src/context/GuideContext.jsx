import { createContext, useContext, useRef, useState, useCallback } from 'react';

const GuideContext = createContext(null);
const STORAGE_KEY = 'miconsulta_guias_omitidas';

function leerOmitidas() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function guardarOmitidas(lista) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(lista));
}

export function GuideProvider({ children }) {
  const stepsRef = useRef({});
  const [currentPageKey, setCurrentPageKey] = useState(null);
  const [activeGuideKey, setActiveGuideKey] = useState(null);
  const [stepIndex, setStepIndex] = useState(0);

  const registerSteps = useCallback((key, steps) => {
    stepsRef.current[key] = steps || [];
  }, []);

  const startGuide = useCallback((key) => {
    const steps = stepsRef.current[key] || [];
    if (steps.length === 0) return;
    if (leerOmitidas().includes(key)) return;
    setActiveGuideKey(key);
    setStepIndex(0);
  }, []);

  const replay = useCallback((key) => {
    const nuevas = leerOmitidas().filter((k) => k !== key);
    guardarOmitidas(nuevas);
    setActiveGuideKey(key);
    setStepIndex(0);
  }, []);

  const next = useCallback(() => {
    setActiveGuideKey((key) => {
      const steps = stepsRef.current[key] || [];
      setStepIndex((i) => {
        if (i + 1 >= steps.length) return i;
        return i + 1;
      });
      return key;
    });
  }, []);

  const skipAll = useCallback(() => {
    setActiveGuideKey((key) => {
      if (key) {
        guardarOmitidas(Array.from(new Set([...leerOmitidas(), key])));
      }
      return null;
    });
  }, []);

  const finalizar = useCallback(() => setActiveGuideKey(null), []);

  const steps = activeGuideKey ? stepsRef.current[activeGuideKey] || [] : [];
  const currentStep = steps[stepIndex] || null;
  const esUltimoPaso = stepIndex + 1 >= steps.length;

  return (
    <GuideContext.Provider
      value={{
        registerSteps,
        startGuide,
        replay,
        next: esUltimoPaso ? finalizar : next,
        skipAll,
        currentPageKey,
        setCurrentPageKey,
        activeGuideKey,
        currentStep,
        stepIndex,
        totalSteps: steps.length,
        esUltimoPaso,
      }}
    >
      {children}
    </GuideContext.Provider>
  );
}

export function useGuide() {
  const ctx = useContext(GuideContext);
  if (!ctx) throw new Error('useGuide debe usarse dentro de <GuideProvider>');
  return ctx;
}
