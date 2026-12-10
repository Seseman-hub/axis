
import type { AppState } from './state';

export type AppAction =
  | { type: 'SET_THEME'; payload: AppState['theme'] }
  | { type: 'SET_ACCENT_COLOR'; payload: string }
  | { type: 'SET_PANEL_WIDTH'; payload: number }
  | { type: 'TOGGLE_SIDEBAR' };

export function appReducer(
  state: AppState,
  action: AppAction
): AppState {
  switch (action.type) {
    case 'SET_THEME':
      return { ...state, theme: action.payload };

    case 'SET_ACCENT_COLOR':
      return { ...state, accentColor: action.payload };

    case 'SET_PANEL_WIDTH':
      return { ...state, panelWidth: action.payload };

    case 'TOGGLE_SIDEBAR':
      return { ...state, sidebarVisible: !state.sidebarVisible };

    default:
      return state;
  }
}
