import { useApp } from './app/AppProvider';
import { ExpressionWorkspace } from './interface/ExpressionWorkspace';

const accentColors = [
  '#64b5f6',
  '#a78bfa',
  '#34d399',
  '#fbbf24',
  '#fb7185',
  '#22d3ee'
];

function App() {
  const { state, dispatch } = useApp();

  return (
    <div
      className="axis-app"
      data-theme={state.theme}
      style={{
        '--axis-accent': state.accentColor,
        '--axis-panel-width': `${state.panelWidth}px`
      } as React.CSSProperties}
    >
      <header className="axis-header">
        <div className="axis-brand">AXIS</div>

        <div className="axis-toolbar">
          <button
            type="button"
            onClick={() => dispatch({ type: 'TOGGLE_SIDEBAR' })}
          >
            {state.sidebarVisible ? 'Hide panel' : 'Show panel'}
          </button>

          <button
            type="button"
            onClick={() =>
              dispatch({
                type: 'SET_THEME',
                payload: state.theme === 'dark' ? 'light' : 'dark'
              })
            }
          >
            {state.theme === 'dark' ? 'Light mode' : 'Dark mode'}
          </button>
        </div>
      </header>

      <main className="axis-workspace">
        {state.sidebarVisible && (
          <aside className="axis-panel">
            <div className="axis-panel-heading">Settings</div>

            <div className="axis-panel-content">
              <label className="setting-label">Panel width</label>

              <input
                type="range"
                min="220"
                max="480"
                value={state.panelWidth}
                onChange={(event) =>
                  dispatch({
                    type: 'SET_PANEL_WIDTH',
                    payload: Number(event.target.value)
                  })
                }
              />

              <label className="setting-label">Accent color</label>

              <div className="accent-list">
                {accentColors.map((color) => (
                  <button
                    key={color}
                    type="button"
                    aria-label={`Choose ${color}`}
                    aria-pressed={state.accentColor === color}
                    className="accent-option"
                    style={{ background: color }}
                    onClick={() =>
                      dispatch({
                        type: 'SET_ACCENT_COLOR',
                        payload: color
                      })
                    }
                  />
                ))}
              </div>
            </div>
          </aside>
        )}

        <section className="axis-canvas">
          <ExpressionWorkspace />
        </section>
      </main>
    </div>
  );
}

export default App;