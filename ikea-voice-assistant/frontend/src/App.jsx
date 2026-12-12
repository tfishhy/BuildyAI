import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useElevenLabs } from './hooks/useElevenLabs.js';
import { demoManual } from './demoManual.js';
import Hardware, { kindOf } from './Hardware.jsx';
import StepFigure from './StepFigure.jsx';
import tourData from './tour/tour.json';
import { useTour } from './tour/useTour.js';

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3001';

const PARAMS = new URLSearchParams(window.location.search);

/* Dev-only preview: ?demo loads a sample manual; ?demo=listening|speaking also fakes the voice state. */
const DEMO = import.meta.env.DEV ? PARAMS.get('demo') : null;
const IS_DEMO = DEMO !== null;

/* The public site has no backend unless VITE_BACKEND_URL is set at build time.
   Without one it plays the recorded walkthrough, which never calls a paid API. ?tour forces it anywhere. */
const HAS_BACKEND = import.meta.env.DEV || Boolean(import.meta.env.VITE_BACKEND_URL);
const TOUR = !IS_DEMO && (!HAS_BACKEND || PARAMS.has('tour'));
const STATIC = IS_DEMO || TOUR;
const TOUR_BEATS = TOUR ? tourData.beats : [];

const NO_VISUALS = { pdfUrl: null, pages: [], drawings: [], drawing: false };

/* Fetch pictures for each step in the background: real manual pages (when a PDF was found) and Claude's drawings. */
function useStepVisuals(manual) {
  const [visuals, setVisuals] = useState(NO_VISUALS);
  useEffect(() => {
    if (!manual?.steps?.length) { setVisuals(NO_VISUALS); return; }
    if (manual.demoDrawings) {
      setVisuals({ ...NO_VISUALS, drawings: manual.demoDrawings });
      if (!TOUR) return;
      // Pictures made once for the walkthrough (backend/scripts/make-tour.js), if they've been generated
      let live = true;
      fetch(`${import.meta.env.BASE_URL}tour/drawings.json`)
        .then(r => (r.ok ? r.json() : null))
        .then(d => {
          if (!live || !Array.isArray(d?.drawings)) return;
          setVisuals(v => ({ ...v, drawings: manual.steps.map((_, i) => d.drawings[i] || manual.demoDrawings[i] || null) }));
        })
        .catch(() => {});
      return () => { live = false; };
    }
    const ctrl = new AbortController();
    const post = (path, body) => fetch(`${BACKEND_URL}/api/visuals/${path}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: ctrl.signal,
    }).then(r => (r.ok ? r.json() : Promise.reject(r.status)));

    setVisuals({ ...NO_VISUALS, drawing: true });
    const { productName, steps, parts, manualPdfUrl } = manual;
    post('drawings', { productName, steps, parts })
      .then(({ drawings }) => setVisuals(v => ({ ...v, drawings, drawing: false })))
      .catch(() => setVisuals(v => ({ ...v, drawing: false })));
    if (manualPdfUrl) {
      post('pages', { pdfUrl: manualPdfUrl, steps })
        .then(({ pdfUrl, pages }) => setVisuals(v => ({ ...v, pdfUrl, pages })))
        .catch(() => {});
    }
    return () => ctrl.abort();
  }, [manual]);
  return visuals;
}

/* ── Small drawings ───────────────────────────────────────────────────── */
const Mic = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 14.5a3.5 3.5 0 0 0 3.5-3.5V5.5a3.5 3.5 0 1 0-7 0V11a3.5 3.5 0 0 0 3.5 3.5Z" />
    <path d="M18 11a.9.9 0 1 0-1.8 0 4.2 4.2 0 0 1-8.4 0A.9.9 0 1 0 6 11a6 6 0 0 0 5.1 5.93V20h-2a.9.9 0 1 0 0 1.8h5.8a.9.9 0 1 0 0-1.8h-2v-3.07A6 6 0 0 0 18 11Z" />
  </svg>
);

const Play = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M8 5.6v12.8a1 1 0 0 0 1.5.86l10.2-6.4a1 1 0 0 0 0-1.72L9.5 4.74A1 1 0 0 0 8 5.6Z" />
  </svg>
);

const Speaker = ({ level }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 9.5h3.2L12 5.5v13l-4.8-4H4z" fill="currentColor" />
    {level === 0 ? <path d="m16 9.5 5 5m0-5-5 5" /> : <path d="M15.5 9.2a4 4 0 0 1 0 5.6" />}
    {level > 0.5 && <path d="M18.3 6.6a7.6 7.6 0 0 1 0 10.8" />}
  </svg>
);

/* One volume for buildy's voice, live or recorded. Remembered between visits. */
function useVolume() {
  const [volume, setVolume] = useState(() => {
    const saved = Number(localStorage.getItem('buildy-volume'));
    return Number.isFinite(saved) && localStorage.getItem('buildy-volume') !== null ? saved : 0.9;
  });
  const lastLoud = useRef(volume || 0.9);
  useEffect(() => {
    localStorage.setItem('buildy-volume', String(volume));
    if (volume > 0) lastLoud.current = volume;
  }, [volume]);
  const toggleMute = () => setVolume(v => (v > 0 ? 0 : lastLoud.current));
  return [volume, setVolume, toggleMute];
}

function VolumeControl({ volume, onChange, onToggleMute }) {
  return (
    <div className="volume">
      <button className="volume-icon" onClick={onToggleMute} aria-label={volume > 0 ? 'Mute buildy' : 'Unmute buildy'}>
        <Speaker level={volume} />
      </button>
      <input
        type="range" min="0" max="1" step="0.05" value={volume}
        onChange={e => onChange(Number(e.target.value))}
        aria-label="buildy's volume"
        style={{ '--fill': `${volume * 100}%` }}
      />
    </div>
  );
}

const Caution = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
    <path d="M12 9v4.5M12 17.2v.1" />
  </svg>
);

const Arrow = ({ back }) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"
       style={back ? { transform: 'scaleX(-1)' } : undefined}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

/* Which parts a step mentions, so the page can call them out like a manual does */
function partsInStep(step, parts) {
  if (!step) return [];
  const text = `${step.title || ''} ${step.description || ''}`.toLowerCase();
  const hits = parts.filter(p => {
    const name = String(p.name || '').toLowerCase();
    if (name && text.includes(name)) return true;
    const last = name.split(/\s+/).pop() || '';
    return kindOf(p) !== 'panel' && last.length > 3 && text.includes(last);
  });
  return hits.slice(0, 3);
}

/* ── Voice button ─────────────────────────────────────────────────────── */
function VoiceButton({ state, disabled, onClick, label, title }) {
  return (
    <button className="talk" data-state={state} disabled={disabled} onClick={onClick} aria-label={label}>
      <span className="talk-icon" aria-hidden="true">
        {state === 'listening' || state === 'speaking' ? (
          <span className="bars">{[0.5, 0.9, 1, 0.65].map((h, i) => <i key={i} style={{ height: `${h * 100}%`, animationDelay: `${i * 0.12}s` }} />)}</span>
        ) : state === 'connecting' ? <span className="spin" /> : TOUR ? <Play /> : <Mic />}
      </span>
      <span className="talk-label">{title}</span>
    </button>
  );
}

/* ── Page contents ────────────────────────────────────────────────────── */
function Cover() {
  return (
    <div className="cover">
      <div>
        <h1>What are we building?</h1>
        {TOUR ? (
          <p>Watch buildy talk someone through a KALLAX shelf, one step at a time. It’s a recording, so turn your sound on.</p>
        ) : (
          <p>Tap the button below and say the product name, like “KALLAX shelf unit”. buildy finds the instructions and reads them to you, one step at a time.</p>
        )}
      </div>
      <Hardware kind="box" size={180} className="cover-art" />
    </div>
  );
}

function StepSpread({ step, index, callouts, visuals }) {
  const page = visuals.pages[index];
  const svg = visuals.drawings[index];
  const manualSrc = visuals.pdfUrl ? `${BACKEND_URL}/api/visuals/pdf?url=${encodeURIComponent(visuals.pdfUrl)}` : null;
  const hasFigure = Boolean((manualSrc && page) || svg || visuals.drawing);
  const numeral = <p className="numeral" aria-label={`Step ${index + 1}`}>{index + 1}</p>;
  return (
    <div className="spread" data-figure={hasFigure || undefined}>
      {hasFigure ? (
        <StepFigure manualSrc={manualSrc} page={page} svg={svg} drawing={visuals.drawing} stepNumber={index + 1} />
      ) : numeral}
      <div className="copy">
        {hasFigure && numeral}
        {step.title && <h2 className="step-title">{step.title}</h2>}
        <p className="step-desc">{step.description}</p>
        {callouts.length > 0 && (
          <ul className="callouts" aria-label="Parts for this step">
            {callouts.map(p => (
              <li key={p.id} className="callout">
                <Hardware kind={kindOf(p)} size={44} />
                <div><b>{p.quantity}×</b><span>{p.id}</span></div>
              </li>
            ))}
          </ul>
        )}
        {step.warning && <div className="caution" role="note"><Caution /><span>{step.warning}</span></div>}
      </div>
    </div>
  );
}

function PartsSheet({ parts, tools, checked, onToggle }) {
  const found = parts.filter(p => checked[p.id]).length;
  return (
    <div>
      <div className="sheet-head">
        <h2>Parts</h2>
        <span>{found} of {parts.length} found</span>
      </div>
      <ul className="parts">
        {parts.map(p => (
          <li key={p.id}>
            <button className="part" aria-pressed={!!checked[p.id]} onClick={() => onToggle(p.id)}>
              <Hardware kind={kindOf(p)} size={48} />
              <span className="part-qty"><span className="mark" />{p.quantity}×</span>
              <span className="part-meta"><strong>{p.name}</strong>{p.id}</span>
            </button>
          </li>
        ))}
      </ul>
      {found === parts.length && parts.length > 0 && <p className="all-found">Every part is here. Tap Parts again to get back to your step.</p>}
      {tools.length > 0 && (
        <div className="tools">
          <strong>You’ll need</strong>
          {tools.map(t => <span key={t}><Hardware kind="tool" size={22} />{t}</span>)}
        </div>
      )}
    </div>
  );
}

/* ── App ──────────────────────────────────────────────────────────────── */
export default function App() {
  const [ready, setReady]           = useState(STATIC);
  const [signedUrl, setSignedUrl]   = useState('');
  const [error, setError]           = useState('');
  const [offline, setOffline]       = useState(false);
  const [manual, setManual]         = useState(IS_DEMO ? demoManual : null);
  const [stepIndex, setStepIndex]   = useState(IS_DEMO ? 2 : 0);
  const [checked, setChecked]       = useState(IS_DEMO ? { '101345': true, '118331': true, A: true } : {});
  const [showParts, setShowParts]   = useState(false);
  const dirRef = useRef('forward');
  const [volume, setVolume, toggleMute] = useVolume();

  const handleManualFound = useCallback((data) => {
    setManual(data);
    setStepIndex(0);
    setChecked({});
    setShowParts(false);
  }, []);

  const { startConversation, endConversation, status, isSpeaking, isListening, isActive } =
    useElevenLabs({ onManualFound: handleManualFound, volume });

  const onTourAction = useCallback((a) => {
    if (a.type === 'reset') {
      setManual(null); setStepIndex(0); setChecked({}); setShowParts(false);
    } else if (a.type === 'manual') {
      dirRef.current = 'forward';
      setManual(demoManual); setStepIndex(0); setChecked({}); setShowParts(true);
    } else if (a.type === 'check') {
      demoManual.parts.forEach((p, i) => setTimeout(() => setChecked(c => ({ ...c, [p.id]: true })), i * 120));
    } else if (a.type === 'step') {
      dirRef.current = 'forward';
      setShowParts(false); setStepIndex(a.index);
    }
  }, []);
  const tour = useTour(TOUR_BEATS, onTourAction, volume);

  useEffect(() => {
    if (STATIC) return;
    (async () => {
      try {
        const [setupRes, urlRes] = await Promise.all([
          fetch(`${BACKEND_URL}/api/elevenlabs/setup`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' }),
          fetch(`${BACKEND_URL}/api/elevenlabs/signed-url`),
        ]);
        if (!setupRes.ok || !urlRes.ok) throw new Error();
        const { signedUrl: url } = await urlRes.json();
        setSignedUrl(url);
        setReady(true);
      } catch {
        setOffline(true);
        setError('buildy can’t reach its server. Start the backend on port 3001, then reload this page.');
      }
    })();
  }, []);

  const connecting = status === 'connecting';
  let voice = connecting ? 'connecting'
    : isSpeaking ? 'speaking'
    : (isListening || status === 'connected') ? 'listening'
    : 'idle';
  if (DEMO === 'listening' || DEMO === 'speaking') voice = DEMO;
  if (TOUR) voice = tour.status === 'playing' ? (tour.beat?.who === 'you' ? 'listening' : 'speaking') : 'idle';

  const handleVoice = useCallback(async () => {
    if (TOUR) {
      // If the visitor browsed to another step while paused, carry on from that step
      const beatFor = (i) => TOUR_BEATS.findIndex(b => b.action?.type === 'step' && b.action.index === i);
      const tourStep = TOUR_BEATS.slice(0, tour.index + 1).reduce((s, b) => (b.action?.type === 'step' ? b.action.index : s), -1);
      const jump = manual && stepIndex !== tourStep ? beatFor(stepIndex) : -1;
      tour.toggle(jump > -1 ? jump : undefined);
      return;
    }
    if (!ready || connecting || IS_DEMO) return;
    if (isActive) {
      await endConversation();
      try {
        const res = await fetch(`${BACKEND_URL}/api/elevenlabs/signed-url`);
        setSignedUrl((await res.json()).signedUrl);
      } catch {}
      return;
    }
    try {
      await startConversation(signedUrl);
    } catch {
      setError('buildy needs your microphone. Allow access in the browser bar, then tap the button again.');
    }
  }, [ready, connecting, isActive, signedUrl, startConversation, endConversation, tour.toggle, tour.index, manual, stepIndex]);

  const steps = manual?.steps || [];
  const parts = manual?.parts || [];
  const step = steps[stepIndex];
  const visuals = useStepVisuals(manual);

  const goTo = useCallback((i) => {
    if (TOUR) tour.pause();
    const next = Math.max(0, Math.min(steps.length - 1, i));
    dirRef.current = next < stepIndex ? 'back' : 'forward';
    setStepIndex(next);
    setShowParts(false);
  }, [steps.length, stepIndex, tour.pause]);

  const toggle = useCallback((id) => setChecked(prev => ({ ...prev, [id]: !prev[id] })), []);
  const found = parts.filter(p => checked[p.id]).length;

  let stateLine = {
    connecting: ['Connecting', 'Allow the microphone if your browser asks'],
    listening:  ['Listening', manual ? 'Say “next” when this step is done' : 'Say what you’re building'],
    speaking:   ['buildy is talking', 'Talk over it any time'],
    idle: offline ? ['Voice is offline', 'Start the server, then reload']
      : ready ? ['Tap to talk', manual ? `buildy picks up at step ${stepIndex + 1}` : 'Hands-free, one step at a time']
      : ['Getting ready', ''],
  }[voice];
  if (TOUR && voice === 'idle') {
    stateLine = {
      idle:   ['Watch a build', 'A recorded walkthrough, about 90 seconds. Sound on.'],
      paused: ['Resume', 'Paused. You can look around, then carry on.'],
      ended:  ['Watch again', 'That was a recording. The real thing runs on your voice.'],
    }[tour.status];
  }
  const caption = TOUR && tour.status === 'playing' ? tour.beat : null;
  const live = voice === 'listening' || voice === 'speaking';

  const pageKey = showParts ? 'parts' : manual ? `step-${stepIndex}` : 'cover';

  return (
    <div className="box">
      <header className="print">
        <span className="wordmark">buildy</span>
        <span className="product">{manual?.productName || ''}</span>
        <div className="print-end">
        <VolumeControl volume={volume} onChange={setVolume} onToggleMute={toggleMute} />
        <button
          className="tab"
          aria-pressed={showParts}
          disabled={parts.length === 0}
          onClick={() => { if (TOUR) tour.pause(); dirRef.current = showParts ? 'back' : 'forward'; setShowParts(v => !v); }}
        >
          Parts{parts.length > 0 && ` ${found}/${parts.length}`}
        </button>
        </div>
      </header>

      <main className="page">
        <div className="turn" key={pageKey} data-dir={dirRef.current}>
          {showParts ? (
            <PartsSheet parts={parts} tools={manual?.tools || []} checked={checked} onToggle={toggle} />
          ) : step ? (
            <StepSpread step={step} index={stepIndex} callouts={partsInStep(step, parts)} visuals={visuals} />
          ) : (
            <Cover />
          )}
        </div>
        {step && !showParts && <span className="folio">{stepIndex + 1} / {steps.length}</span>}
      </main>

      <footer className="deck" data-tour={TOUR || undefined}>
        <VoiceButton
          state={voice}
          disabled={(!ready && !isActive) || connecting}
          onClick={handleVoice}
          label={TOUR ? (tour.status === 'playing' ? 'Pause the walkthrough' : stateLine[0]) : isActive ? 'End voice session' : 'Start voice session'}
          title={stateLine[0]}
        />
        {caption ? (
          <p className="caption" key={caption.text} aria-live="polite">
            <b>{caption.who === 'you' ? 'You' : 'buildy'}</b>
            <span>{caption.text}</span>
          </p>
        ) : (
          <p className="voice-hint" aria-live="polite">
            {live && isActive ? `${stateLine[1]}. Tap to end.` : stateLine[1]}
          </p>
        )}

        {steps.length > 0 && (
          <nav className="ticks" aria-label="Steps">
            <button className="arrow" onClick={() => goTo(stepIndex - 1)} disabled={stepIndex === 0} aria-label="Previous step"><Arrow back /></button>
            <div className="tick-row">
              {steps.map((s, i) => (
                <button
                  key={i}
                  className="tick"
                  data-state={i < stepIndex || (TOUR && tour.status === 'ended') ? 'done' : i === stepIndex ? 'current' : 'todo'}
                  aria-label={`Step ${i + 1}${s.title ? `: ${s.title}` : ''}`}
                  aria-current={i === stepIndex ? 'step' : undefined}
                  onClick={() => goTo(i)}
                />
              ))}
            </div>
            <button className="arrow" onClick={() => goTo(stepIndex + 1)} disabled={stepIndex >= steps.length - 1} aria-label="Next step"><Arrow /></button>
          </nav>
        )}
      </footer>

      {error && (
        <div className="notice" role="alert">
          <span>{error}</span>
          <button onClick={() => setError('')}>Dismiss</button>
        </div>
      )}
    </div>
  );
}
