
import {
  createContext,
  useContext,
  useEffect,
  useReducer,
  type Dispatch,
  type ReactNode
} from 'react';

import { appReducer, type AppAction } from './reducer';
import { initialAppState, type AppState } from './state';

interface AppContextValue {
  state: AppState;
  dispatch: Dispatch<AppAction>;
}

const AppContext = createContext<AppContextValue | null>(null);

function loadState(): AppState {
  try {
    const saved = localStorage.getItem('axis-settings');
    return saved ? { ...initialAppState, ...JSON.parse(saved) } : initialAppState;
  } catch {
    return initialAppState;
  }
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialAppState, loadState);

  useEffect(() => {
    localStorage.setItem('axis-settings', JSON.stringify(state));
  }, [state]);

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);

  if (!context) {
    throw new Error('useApp must be used inside AppProvider.');
  }

  return context;
}
