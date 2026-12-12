// One place for buildy's Claude setup, shared by every route.
const Anthropic = require('@anthropic-ai/sdk');

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const MODEL = 'claude-opus-5-5';

// Server-side refusal fallback: if a safety classifier declines, the API re-runs the request on a fallback model.
const FALLBACK = { betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' };

// All of the reply's text. Opus 5.5 returns thinking blocks before the text, and web search
// splits the answer into several text blocks, so never read content[0].
function replyText(message) {
  if (message.stop_reason === 'refusal') throw new Error('Claude declined this request');
  const text = message.content.filter((b) => b.type === 'text').map((b) => b.text).join('');
  if (!text.trim()) throw new Error('No text response from Claude');
  return text;
}

// The first {...} object in the reply, for prompts that ask for JSON in plain text.
function replyJson(message) {
  const match = replyText(message).match(/\{[\s\S]*\}/);
  if (!match) throw new Error('Claude did not return valid JSON');
  return JSON.parse(match[0]);
}

module.exports = { anthropic, MODEL, FALLBACK, replyText, replyJson };
