import React, { useEffect, useRef, useState } from 'react';

/* pdf.js is only loaded when a real manual page needs drawing */
let pdfjsPromise;
function loadPdfjs() {
  pdfjsPromise ||= Promise.all([
    import('pdfjs-dist'),
    import('pdfjs-dist/build/pdf.worker.min.mjs?url'),
  ]).then(([pdfjs, worker]) => {
    pdfjs.GlobalWorkerOptions.workerSrc = worker.default;
    return pdfjs;
  });
  return pdfjsPromise;
}

const docs = new Map(); // src -> Promise<PDFDocumentProxy>
function loadDoc(src) {
  if (!docs.has(src)) docs.set(src, loadPdfjs().then(pdfjs => pdfjs.getDocument(src).promise));
  return docs.get(src);
}

function ManualPage({ src, page, label }) {
  const canvasRef = useRef(null);
  const [state, setState] = useState('loading');

  useEffect(() => {
    let cancelled = false;
    let task;
    setState('loading');
    loadDoc(src)
      .then(doc => doc.getPage(page))
      .then(p => {
        if (cancelled) return;
        const canvas = canvasRef.current;
        const base = p.getViewport({ scale: 1 });
        const scale = (900 / base.height) * Math.min(window.devicePixelRatio || 1, 2);
        const viewport = p.getViewport({ scale });
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        task = p.render({ canvasContext: canvas.getContext('2d'), viewport });
        return task.promise;
      })
      .then(() => { if (!cancelled) setState('ready'); })
      .catch(() => { if (!cancelled) setState('error'); });
    return () => { cancelled = true; task?.cancel(); };
  }, [src, page]);

  return (
    <figure className="figure figure-manual" data-state={state}>
      <canvas ref={canvasRef} role="img" aria-label={label} />
      {state === 'loading' && <figcaption className="figure-wait">Opening the manual…</figcaption>}
      {state === 'error' && <figcaption className="figure-wait">This manual page couldn't be opened.</figcaption>}
    </figure>
  );
}

/* Keep one stroke weight however large the drawing is shown */
function svgSrc(svg) {
  const fixed = svg.replace(/<svg([^>]*)>/, '<svg$1><style>*{vector-effect:non-scaling-stroke}</style>');
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(fixed)}`;
}

export default function StepFigure({ manualSrc, page, svg, drawing, stepNumber }) {
  const hasManual = Boolean(manualSrc && page);
  const hasDrawing = Boolean(svg);
  const [view, setView] = useState('manual');
  const show = hasManual && (view === 'manual' || !hasDrawing) ? 'manual' : hasDrawing ? 'drawing' : null;

  if (!show) {
    return drawing ? <div className="figure figure-pending"><span>Drawing step {stepNumber}…</span></div> : null;
  }

  return (
    <div className="figure-wrap">
      {show === 'manual' ? (
        <ManualPage src={manualSrc} page={page} label={`Manual page ${page}, showing step ${stepNumber}`} />
      ) : (
        <figure className="figure figure-drawing">
          <img src={svgSrc(svg)} alt={`Drawing of step ${stepNumber}`} />
        </figure>
      )}
      {hasManual && hasDrawing && (
        <div className="figure-switch" role="group" aria-label="Picture source">
          <button aria-pressed={show === 'manual'} onClick={() => setView('manual')}>Manual page {page}</button>
          <button aria-pressed={show === 'drawing'} onClick={() => setView('drawing')}>Drawing</button>
        </div>
      )}
    </div>
  );
}
