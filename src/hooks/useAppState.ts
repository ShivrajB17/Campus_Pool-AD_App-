import { useContext } from 'react';
import { AppContext, AppContextValue } from '../context/AppContext';

export function useAppState(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useAppState must be used within AppProvider');
  }
  return ctx;
}
