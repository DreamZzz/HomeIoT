import React, { createContext, useContext, useEffect, useMemo, useRef } from 'react';
import { selectAdapter } from './selectAdapter';
import { EVENTS } from './events';

const AnalyticsContext = createContext({
  track: () => {},
  identify: () => {},
  reset: () => {},
});

export const AnalyticsProvider = ({ children }) => {
  const adapterRef = useRef(null);

  if (!adapterRef.current) {
    adapterRef.current = selectAdapter();
  }

  useEffect(() => {
    Promise.resolve(adapterRef.current.init?.()).catch((error) => {
      console.warn('[analytics] init failed:', error?.message || error);
    });
  }, []);

  const value = useMemo(() => {
    const wrap = (methodName, label) => async (...args) => {
      try {
        return await adapterRef.current?.[methodName]?.(...args);
      } catch (error) {
        console.warn(`[analytics] ${label} failed:`, error?.message || error);
        return undefined;
      }
    };

    return {
      track: wrap('track', 'track'),
      identify: wrap('identify', 'identify'),
      reset: wrap('reset', 'reset'),
    };
  }, []);

  return (
    <AnalyticsContext.Provider value={value}>
      {children}
    </AnalyticsContext.Provider>
  );
};

export const useAnalytics = () => useContext(AnalyticsContext);

export { EVENTS };
export default AnalyticsProvider;
