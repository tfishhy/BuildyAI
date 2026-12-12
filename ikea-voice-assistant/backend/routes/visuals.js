const express = require('express');
const router = express.Router();
const axios = require('axios');
const Anthropic = require('@anthropic-ai/sdk');

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const MODEL = 'claude-opus-5-5';
// Server-side refusal fallback: if a safety classifier declines, the API re-runs on a fallback model.
const FALLBACK = { betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' };
const MAX_PDF_BYTES = 30 * 1024 * 1024;

// Only PDFs this server has already resolved may be proxied, so /pdf can't be used to fetch arbitrary URLs.
const knownPdfs = new Map(); // url -> Buffer

function firstText(message) {
  if (message.stop_reason === 'refusal') throw new Error('Claude declined this request');
  const block = message.content.find((b) => b.type === 'text');
  if (!block) throw new Error('No text response from Claude');
  return JSON.parse(block.text);
}

async function fetchPdf(url) {
  if (knownPdfs.has(url)) return knownPdfs.get(url);
  const parsed = new URL(url);
  if (parsed.protocol !== 'https:') throw new Error('Manual URL must be https');

  const res = await axios.get(url, {
    responseType: 'arraybuffer',
    timeout: 20000,
    maxContentLength: MAX_PDF_BYTES,
    maxRedirects: 5,
    headers: { 'User-Agent': 'Mozilla/5.0 (compatible; buildy/1.0)', Accept: 'application/pdf' },
  });
  const buf = Buffer.from(res.data);
  if (buf.subarray(0, 4).toString() !== '%PDF') throw new Error('URL did not return a PDF');
  knownPdfs.set(url, buf);
  return buf;
}

/* ── B: map each step to a page of the real manual ───────────────────── */
async function mapStepsToPages(pdf, steps) {
  const list = steps.map((s, i) => `${i + 1}. ${s.title || ''}: ${s.description}`).join('\n');

  const message = await anthropic.beta.messages.create({
    model: MODEL,
    max_tokens: 4000,
    ...FALLBACK,
    output_config: {
      effort: 'low',
      format: {
        type: 'json_schema',
        schema: {
          type: 'object',
          properties: {
            pages: { type: 'array', items: { type: 'integer' } },
          },
          required: ['pages'],
          additionalProperties: false,
        },
      },
    },
    messages: [{
      role: 'user',
      content: [
        { type: 'document', source: { type: 'base64', media_type: 'application/pdf', data: pdf.toString('base64') } },
        {
          type: 'text',
          text: `This is an assembly manual. For each of the ${steps.length} steps below, give the 1-based PDF page number whose drawing best shows that step. Use 0 when no page shows it (for example cover, legal or parts-only pages). Return exactly ${steps.length} entries in order.\n\n${list}`,
        },
      ],
    }],
  });

  const { pages } = firstText(message);
  return steps.map((_, i) => (Number.isInteger(pages[i]) && pages[i] > 0 ? pages[i] : null));
}

router.post('/pages', async (req, res) => {
  try {
    const { pdfUrl, steps } = req.body;
    if (!pdfUrl || !Array.isArray(steps) || steps.length === 0) {
      return res.status(400).json({ error: 'pdfUrl and steps are required' });
    }
    const pdf = await fetchPdf(pdfUrl);
    const pages = await mapStepsToPages(pdf, steps);
    res.json({ pdfUrl, pages });
  } catch (err) {
    console.error('Step pages error:', err.message);
    res.status(502).json({ error: 'Could not match steps to the manual. Showing drawings instead.' });
  }
});

// Streams a resolved manual to the browser (ikea.com does not allow cross-origin reads).
router.get('/pdf', (req, res) => {
  const buf = knownPdfs.get(String(req.query.url || ''));
  if (!buf) return res.status(404).json({ error: 'Unknown manual' });
  res.set('Content-Type', 'application/pdf').set('Cache-Control', 'private, max-age=3600').send(buf);
});

/* ── A: Claude draws each step as a line diagram ─────────────────────── */
const DRAW_PROMPT = `You draw the pictures in a flat-pack furniture assembly booklet.
For each step, draw one clean isometric line drawing as an SVG that shows the action: the parts involved, where they go, and an arrow for the motion.
Rules for every SVG:
- <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"> with no width or height attributes.
- Only line art: fill="none" stroke="#1B1916" stroke-width="2" stroke-linecap="round" stroke-linejoin="round". Small solid black dots or arrowheads may use fill="#1B1916".
- Use path, line, polyline, polygon, circle, ellipse, rect, g only. No text, no images, no scripts, no styles, no gradients, no external references.
- Keep it simple and readable at small size: 10 to 40 shapes. Panels as thin boxes in isometric projection, hardware drawn small and clear.`;

const SAFE_SVG = /^<svg[\s>]/;
const UNSAFE = /<script|<foreignObject|<image|<use|\son\w+=|href=|url\(/i;

function cleanSvg(svg) {
  if (typeof svg !== 'string') return null;
  const s = svg.trim();
  if (!SAFE_SVG.test(s) || UNSAFE.test(s) || s.length > 30000) return null;
  return s;
}

/* Claude draws one booklet-style SVG per step. Returns an array aligned to steps (null where a drawing was unsafe). */
async function drawSteps({ productName, steps, parts }) {
  const partList = (parts || []).map((p) => `${p.id}: ${p.name} ×${p.quantity}`).join('\n');
  const stepList = steps.map((s, i) => `${i + 1}. ${s.title || ''}: ${s.description}`).join('\n');

  const stream = anthropic.beta.messages.stream({
    model: MODEL,
    max_tokens: 64000,
    ...FALLBACK,
    system: DRAW_PROMPT,
    output_config: {
      effort: 'medium',
      format: {
        type: 'json_schema',
        schema: {
          type: 'object',
          properties: { drawings: { type: 'array', items: { type: 'string' } } },
          required: ['drawings'],
          additionalProperties: false,
        },
      },
    },
    messages: [{
      role: 'user',
      content: `Product: ${productName || 'flat-pack furniture'}\n\nParts:\n${partList}\n\nSteps:\n${stepList}\n\nReturn exactly ${steps.length} SVG strings, one per step, in order.`,
    }],
  });
  const message = await stream.finalMessage();
  const { drawings } = firstText(message);
  return steps.map((_, i) => cleanSvg(drawings[i]));
}

router.post('/drawings', async (req, res) => {
  try {
    const { productName, steps, parts } = req.body;
    if (!Array.isArray(steps) || steps.length === 0) {
      return res.status(400).json({ error: 'steps are required' });
    }
    res.json({ drawings: await drawSteps({ productName, steps, parts }) });
  } catch (err) {
    console.error('Step drawings error:', err.message);
    res.status(502).json({ error: 'Could not draw the steps.' });
  }
});

module.exports = router;
module.exports.fetchPdf = fetchPdf;
module.exports.drawSteps = drawSteps;
