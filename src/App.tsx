import { useEffect, useMemo, useRef, useState } from 'react';
import { compile } from 'mathjs';
import katex from 'katex';
import 'katex/dist/katex.min.css';
import './App.css';

type Expression = { id: number; value: string; color: string; visible: boolean };

const colors = ['#55aaff', '#ff6688', '#45d6a0', '#c28aff', '#ffbd59', '#54d9df'];

export default function App() {
  const [expressions, setExpressions] = useState<Expression[]>([
    { id: 1, value: 'sin(x)', color: colors[0], visible: true },
    { id: 2, value: 'cos(x)', color: colors[1], visible: true }
  ]);
  const [mode, setMode] = useState<'render' | 'raw'>('render');
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [accent, setAccent] = useState('#55aaff');
  const [glow, setGlow] = useState(true);
  const [coordinates, setCoordinates] = useState(true);
  const [cursor, setCursor] = useState<{ x: number; y: number } | null>(null);
  const [frequency, setFrequency] = useState(220);
  const [audioOn, setAudioOn] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [viewport, setViewport] = useState({ x: 0, y: 0 });
  const [showSettings, setShowSettings] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dragRef = useRef<{ x: number; y: number } | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const sampleCounter = useRef(0);
  const frequencyRef = useRef(frequency);

  const parsed = useMemo(() => expressions.map(expression => {
    try {
      return { ...expression, fn: compile(expression.value), error: '' };
    } catch (error) {
      return { ...expression, fn: null, error: 'Invalid expression' };
    }
  }), [expressions]);

  const activeFunctions = useRef(parsed.filter(item => item.visible && item.fn));
  activeFunctions.current = parsed.filter(item => item.visible && item.fn);
  frequencyRef.current = frequency;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const draw = () => {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (!width || !height) return;

      const dpr = window.devicePixelRatio || 1;
      canvas.width = width * dpr;
      canvas.height = height * dpr;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.scale(dpr, dpr);

      const dark = theme === 'dark';
      const background = dark ? '#101722' : '#f8fafc';
      const grid = dark ? '#263344' : '#dce3ec';
      const text = dark ? '#8292a8' : '#65758b';
      const axis = dark ? '#75869b' : '#718096';

      ctx.fillStyle = background;
      ctx.fillRect(0, 0, width, height);

      const xMin = viewport.x - 10 / zoom;
      const xMax = viewport.x + 10 / zoom;
      const yMin = viewport.y - 5 / zoom;
      const yMax = viewport.y + 5 / zoom;

      const px = (x: number) => (x - xMin) / (xMax - xMin) * width;
      const py = (y: number) => height - (y - yMin) / (yMax - yMin) * height;

      ctx.lineWidth = 1;
      ctx.strokeStyle = grid;
      ctx.fillStyle = text;
      ctx.font = '11px system-ui';

      for (let x = Math.ceil(xMin); x <= xMax; x++) {
        const xPos = px(x);
        ctx.beginPath();
        ctx.moveTo(xPos, 0);
        ctx.lineTo(xPos, height);
        ctx.stroke();
        if (x !== 0) ctx.fillText(String(x), xPos + 4, Math.max(13, py(0) + 15));
      }

      for (let y = Math.ceil(yMin); y <= yMax; y++) {
        const yPos = py(y);
        ctx.beginPath();
        ctx.moveTo(0, yPos);
        ctx.lineTo(width, yPos);
        ctx.stroke();
        if (y !== 0) ctx.fillText(String(y), px(0) + 7, yPos - 5);
      }

      ctx.strokeStyle = axis;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, py(0));
      ctx.lineTo(width, py(0));
      ctx.moveTo(px(0), 0);
      ctx.lineTo(px(0), height);
      ctx.stroke();

      for (const expression of parsed) {
        if (!expression.visible || !expression.fn) continue;

        ctx.save();
        ctx.strokeStyle = expression.color;
        ctx.lineWidth = 2.5;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';

        if (glow) {
          ctx.shadowColor = expression.color;
          ctx.shadowBlur = 13;
        }

        ctx.beginPath();
        let started = false;

        for (let i = 0; i <= width; i++) {
          const x = xMin + (i / width) * (xMax - xMin);
          try {
            const result = expression.fn.evaluate({ x });
            const y = typeof result === 'number' ? result : Number(result);
            if (!Number.isFinite(y) || Math.abs(y) > 100000) {
              started = false;
              continue;
            }
            const screenY = py(y);
            if (!started) {
              ctx.moveTo(i, screenY);
              started = true;
            } else {
              ctx.lineTo(i, screenY);
            }
          } catch {
            started = false;
          }
        }

        ctx.stroke();
        ctx.restore();
      }
    };

    draw();
    const observer = new ResizeObserver(draw);
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [parsed, theme, zoom, glow, viewport]);

  function updateExpression(id: number, value: string) {
    setExpressions(items => items.map(item => item.id === id ? { ...item, value } : item));
  }

  function addExpression() {
    setExpressions(items => [...items, {
      id: Date.now(),
      value: '',
      color: colors[items.length % colors.length],
      visible: true
    }]);
  }

  function toggleVisibility(id: number) {
    setExpressions(items => items.map(item => item.id === id ? { ...item, visible: !item.visible } : item));
  }

  function changeColor(id: number, color: string) {
    setExpressions(items => items.map(item => item.id === id ? { ...item, color } : item));
  }

  function handlePointerDown(event: React.PointerEvent<HTMLCanvasElement>) {
    dragRef.current = { x: event.clientX, y: event.clientY };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function handlePointerMove(event: React.PointerEvent<HTMLCanvasElement>) {
    const rect = event.currentTarget.getBoundingClientRect();

    if (dragRef.current) {
      const dx = event.clientX - dragRef.current.x;
      const dy = event.clientY - dragRef.current.y;

      setViewport(current => ({
        x: current.x - dx * 20 / (rect.width * zoom),
        y: current.y + dy * 10 / (rect.height * zoom)
      }));

      dragRef.current = { x: event.clientX, y: event.clientY };
    }

    if (!coordinates) return;

    const normalizedX = (event.clientX - rect.left) / rect.width;
    const normalizedY = (event.clientY - rect.top) / rect.height;

    setCursor({
      x: viewport.x + normalizedX * 20 / zoom - 10 / zoom,
      y: viewport.y + (0.5 - normalizedY) * 10 / zoom
    });
  }

  function handlePointerUp(event: React.PointerEvent<HTMLCanvasElement>) {
    dragRef.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  }

  function handleWheel(event: React.WheelEvent<HTMLCanvasElement>) {
    event.preventDefault();
    setZoom(current => Math.max(0.1, Math.min(100, current * (event.deltaY < 0 ? 1.15 : 1 / 1.15))));
  }

  async function toggleAudio() {
    if (audioOn) {
      processorRef.current?.disconnect();
      processorRef.current = null;
      await audioContextRef.current?.close();
      audioContextRef.current = null;
      setAudioOn(false);
      return;
    }

    try {
      const context = new AudioContext();
      const processor = context.createScriptProcessor(1024, 0, 1);

      processor.onaudioprocess = event => {
        const output = event.outputBuffer.getChannelData(0);
        const functions = activeFunctions.current;
        const rate = context.sampleRate;
        const hz = frequencyRef.current;

        for (let i = 0; i < output.length; i++) {
          const x = sampleCounter.current / rate * Math.PI * 2 * hz;
          let sample = 0;
          let count = 0;

          for (const fn of functions) {
            try {
              const value = fn.fn.evaluate({ x });
              const number = typeof value === 'number' ? value : Number(value);
              if (Number.isFinite(number)) {
                sample += Math.max(-1, Math.min(1, number));
                count++;
              }
            } catch {
              // Skip expressions that cannot produce a sound sample.
            }
          }

          output[i] = count ? Math.tanh(sample / count) * 0.7 : 0;
          sampleCounter.current++;
        }
      };

      processor.connect(context.destination);
      audioContextRef.current = context;
      processorRef.current = processor;
      sampleCounter.current = 0;
      await context.resume();
      setAudioOn(true);
    } catch (error) {
      console.error('Audio could not start:', error);
      alert('Audio could not start. Check your browser audio permissions.');
    }
  }

  return (
    <main className={`axis-app ${theme}`} style={{ '--accent': accent } as React.CSSProperties}>
      <header className="topbar">
        <div className="brand">
          <div className="brand-mark">A</div>
          <div>
            <div className="brand-name">AXIS</div>
            <div className="brand-subtitle">MATHEMATICAL WORKSPACE</div>
          </div>
        </div>
        <div className="top-actions">
          <span className="version">CORE 0.0.1</span>
          <button className="icon-button" onClick={() => setShowSettings(!showSettings)} title="Settings">⚙</button>
        </div>
      </header>

      <div className="workspace">
        <aside className="sidebar">
          <div className="section-heading">WORKSPACE</div>
          <button className="nav-item active">⌁ <span>Graphing</span></button>
          <button className="nav-item" disabled>◇ <span>3D Graphing</span></button>
          <button className="nav-item" disabled>▦ <span>Geometry</span></button>
          <button className="nav-item" disabled>∑ <span>Scientific</span></button>

          <div className="sidebar-divider" />
          <div className="section-heading">DISPLAY</div>
          <button className={`nav-item ${mode === 'render' ? 'active' : ''}`} onClick={() => setMode('render')}>𝑓 <span>Render Text</span></button>
          <button className={`nav-item ${mode === 'raw' ? 'active' : ''}`} onClick={() => setMode('raw')}>⌨ <span>Raw Text</span></button>
          <div className="sidebar-bottom">AXIS · MATHEMATICS</div>
        </aside>

        <section className="main-area">
          <div className="toolbar">
            <div>
              <div className="page-title">Graphing</div>
              <div className="page-description">Explore mathematical functions.</div>
            </div>
            <div className="toolbar-actions">
              <button className="small-button" onClick={() => setZoom(z => Math.max(0.3, z / 1.25))}>−</button>
              <span className="zoom-label">{zoom.toFixed(2)}×</span>
              <button className="small-button" onClick={() => setZoom(z => Math.min(5, z * 1.25))}>+</button>
              <button className="small-button reset-button" onClick={() => setZoom(1)}>Reset</button>
            </div>
          </div>

          <div className="content-grid">
            <section className="expressions-panel">
              <div className="panel-heading">
                <span>Expressions</span>
                <button className="add-button" onClick={addExpression}>＋ Add</button>
              </div>
              <div className="expression-list">
                {expressions.map(expression => {
                  const result = parsed.find(item => item.id === expression.id);
                  return (
                    <div className="expression-row" key={expression.id}>
                      <div className="expression-tools">
                        <button className="visibility-button" onClick={() => toggleVisibility(expression.id)} style={{ color: expression.visible ? expression.color : 'var(--muted)' }}>
                          {expression.visible ? '●' : '○'}
                        </button>
                        <input aria-label="Expression color" type="color" value={expression.color} onChange={event => changeColor(expression.id, event.target.value)} />
                      </div>
                      <div className="expression-input-wrap">
                        {mode === 'raw' ? (
                          <input className="expression-input" value={expression.value} placeholder="y = sin(x)" onChange={event => updateExpression(expression.id, event.target.value)} />
                        ) : (
                          <div className="rendered-input">
                            <input className="expression-input" value={expression.value} placeholder="y = sin(x)" onChange={event => updateExpression(expression.id, event.target.value)} />
                            {expression.value && (
                              <div className="math-preview" dangerouslySetInnerHTML={{
                                __html: katex.renderToString(expression.value.replace(/\*/g, '\\cdot '), { throwOnError: false })
                              }} />
                            )}
                          </div>
                        )}
                        {result?.error && expression.value && <div className="expression-error">{result.error}</div>}
                      </div>
                      <button className="remove-button" onClick={() => setExpressions(items => items.filter(item => item.id !== expression.id))}>×</button>
                    </div>
                  );
                })}
              </div>
              <div className="expression-help">Use x, numbers, +, −, *, /, ^ and parentheses. Functions: sin, cos, tan, sqrt, abs, ln, log, exp. Trigonometric functions use radians.</div>
            </section>

            <section className="graph-panel">
              <div className="graph-heading">
                <span>GRAPH VIEW</span>
                <div className="graph-indicators"><span className="live-dot" /> LIVE</div>
              </div>
              <div className="graph-container">
                <canvas
                  ref={canvasRef}
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onPointerCancel={handlePointerUp}
                  onPointerLeave={() => setCursor(null)}
                  onWheel={handleWheel}
                  style={{ touchAction: 'none', cursor: dragRef.current ? 'grabbing' : 'grab' }}
                />
                {coordinates && cursor && (
                  <div className="coordinate-badge">
                    <span>x: {cursor.x.toFixed(3)}</span>
                    <span>y: {cursor.y.toFixed(3)}</span>
                  </div>
                )}
                <div className="axis-label x-label">x</div>
                <div className="axis-label y-label">y</div>
              </div>
              <div className="graph-footer">
                <span>2D CARTESIAN</span>
                <span>{expressions.filter(e => e.visible && e.value).length} ACTIVE EXPRESSIONS</span>
              </div>
            </section>
          </div>

          <section className="audio-panel">
            <div className="audio-title">
              <div className="audio-icon">♫</div>
              <div>
                <div className="audio-name">LIVE MATH-TO-MUSIC</div>
                <div className="audio-description">Turn your mathematical expressions into sound.</div>
              </div>
              <span className={`audio-status ${audioOn ? 'playing' : ''}`}>{audioOn ? '● PLAYING' : '○ STOPPED'}</span>
            </div>
            <div className="audio-controls">
              <button className={`play-button ${audioOn ? 'is-playing' : ''}`} onClick={toggleAudio}>
                {audioOn ? 'Ⅱ Stop' : '▶ Play'}
              </button>
              <div className="frequency-control">
                <div className="frequency-label">
                  <span>FREQUENCY</span>
                  <strong>{frequency} Hz</strong>
                </div>
                <input type="range" min="55" max="880" step="1" value={frequency} onChange={event => setFrequency(Number(event.target.value))} />
              </div>
              <div className="audio-note">Active expressions are combined into one live audio signal.</div>
            </div>
          </section>

          {showSettings && (
            <section className="settings-panel">
              <div className="panel-heading"><span>Appearance & Graph Settings</span><button className="remove-button" onClick={() => setShowSettings(false)}>×</button></div>
              <div className="settings-grid">
                <label>Theme
                  <select value={theme} onChange={event => setTheme(event.target.value as 'dark' | 'light')}>
                    <option value="dark">Dark</option>
                    <option value="light">Light</option>
                  </select>
                </label>
                <label>Accent color
                  <input type="color" value={accent} onChange={event => setAccent(event.target.value)} />
                </label>
                <label className="setting-check"><input type="checkbox" checked={glow} onChange={event => setGlow(event.target.checked)} /> Glowing curves</label>
                <label className="setting-check"><input type="checkbox" checked={coordinates} onChange={event => setCoordinates(event.target.checked)} /> Cursor coordinates</label>
              </div>
            </section>
          )}

          <footer className="statusbar">
            <span>AXIS CORE 0.0.1</span>
            <span>MATHEMATICAL ENGINE: MATH.JS</span>
            <span>RENDERER: CANVAS 2D</span>
          </footer>
        </section>
      </div>
    </main>
  );
}
