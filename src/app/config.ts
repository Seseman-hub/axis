export const AXIS_CONFIG = {
  name: 'AXIS',
  version: '0.1.0',
  description: 'A mathematical workspace.',

  appearance: {
    theme: 'dark',
    accentColor: '#64b5f6',
  },

  workspace: {
    defaultPanelWidth: 280,
    minimumPanelWidth: 220,
    maximumPanelWidth: 480,
  },

  mathematics: {
    angleUnit: 'radians',
    precision: 12,
  },
} as const;
