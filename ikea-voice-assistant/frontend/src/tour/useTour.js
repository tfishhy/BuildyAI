import { useCallback, useEffect, useRef, useState } from 'react';

const ASSETS = `${import.meta.env.BASE_URL}tour/`;

/* Without a recorded clip, hold each caption long enough to read it */
const readTime = (text) => Math.max(1400, text.split(/\s+/).length * 330 + 500);

/*
 * Plays the scripted walkthrough: one beat at a time, with buildy's recorded voice when a clip exists
 * (made once by backend/scripts/make-tour.js) and timed captions when it doesn't. Costs nothing per visit.
 */
export function useTour(beats, onAction, volume = 1) {
  const [status, setStatus] = useState('idle'); // idle | playing | paused | ended
  const [index, setIndex] = useState(-1);
  const clips = useRef({});
  const audio = useRef(null);
  const run = useRef(0);
  const cancels = useRef(new Set());
  const volumeRef = useRef(volume);
  volumeRef.current = volume;
  useEffect(() => { if (audio.current) audio.current.volume = volume; }, [volume]);
  const actionRef = useRef(onAction);
  actionRef.current = onAction;

  useEffect(() => {
    fetch(`${ASSETS}manifest.json`)
      .then(r => (r.ok ? r.json() : null))
      .then(m => { if (m?.lines) clips.current = m.lines; })
      .catch(() => {});
    return () => { run.current++; audio.current?.pause(); };
  }, []);

  // A cancellable pause: resolves early when the tour is paused
  const hold = (ms) => new Promise(resolve => {
    const t = setTimeout(done, ms);
    function done() { clearTimeout(t); cancels.current.delete(done); resolve(); }
    cancels.current.add(done);
  });

  const say = (beat, i) => {
    const clip = clips.current[i];
    if (!clip || clip.text !== beat.text) return hold(readTime(beat.text));
    return new Promise(resolve => {
      const el = audio.current || (audio.current = new Audio());
      el.src = `${ASSETS}${clip.file}`;
      el.volume = volumeRef.current;
      const done = () => { el.onended = el.onerror = null; cancels.current.delete(done); resolve(); };
      el.onended = done;
      el.onerror = () => { done(); };
      cancels.current.add(done);
      el.play().catch(() => { cancels.current.delete(done); hold(readTime(beat.text)).then(resolve); });
    });
  };

  const playFrom = useCallback(async (start) => {
    const token = ++run.current;
    setStatus('playing');
    for (let i = start; i < beats.length; i++) {
      if (token !== run.current) return;
      setIndex(i);
      if (beats[i].action) actionRef.current(beats[i].action);
      await say(beats[i], i);
      if (token !== run.current) return;
      await hold(beats[i].who === 'you' ? 350 : 550);
    }
    if (token === run.current) setStatus('ended');
  }, [beats]);

  const stop = () => {
    run.current++;
    audio.current?.pause();
    cancels.current.forEach(c => c());
  };

  const pause = useCallback(() => { stop(); setStatus(s => (s === 'playing' ? 'paused' : s)); }, []);

  // resumeAt lets the page resume from wherever the visitor browsed to while paused
  const toggle = useCallback((resumeAt) => {
    if (status === 'playing') pause();
    else if (status === 'paused') playFrom(resumeAt ?? index);
    else playFrom(0);
  }, [status, index, pause, playFrom]);

  const beat = beats[index];
  return { status, beat, index, toggle, pause };
}
