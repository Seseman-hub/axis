export interface AppState {
  theme: 'dark' | 'light';
  accentColor: string;
  panelWidth: number;
  sidebarVisible: boolean;
}

export const initialAppState: AppState = {
  theme: 'dark',
  accentColor: '#64b5f6',
  panelWidth: 280,
  sidebarVisible: true,
};
