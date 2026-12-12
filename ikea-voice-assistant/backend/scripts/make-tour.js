/*
 * Makes the assets for the public demo walkthrough, once, on your own machine:
 *   - buildy's voice clips (ElevenLabs text-to-speech) for every line in frontend/src/tour/tour.json
 *   - optional clips for "your" lines, if TOUR_USER_VOICE_ID is set
 *   - Claude's step drawings for the demo manual
 * Files go to frontend/public/tour/ and ship with the site, so visitors never trigger a paid API call.
 *
 * Usage (from backend/):  npm run make-tour              everything
 *                         npm run make-tour -- --voice   voice clips only
 *                         npm run make-tour -- --drawings drawings only
 * Lines whose text hasn't changed are skipped, so re-running after an edit only pays for the edited lines.
 */
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const fs = require('fs');
const path = require('path');
const axios = require('axios');

const TOUR = require('../../frontend/src/tour/tour.json');
const OUT = path.join(__dirname, '..', '..', 'frontend', 'public', 'tour');
const XI = 'https://api.elevenlabs.io/v1';
const TTS_MODEL = process.env.ELEVENLABS_TTS_MODEL || 'eleven_multilingual_v2';

const args = process.argv.slice(2);
const doVoice = !args.includes('--drawings');
const doDrawings = !args.includes('--voice');

async function agentVoice() {
  if (process.env.ELEVENLABS_VOICE_ID) return process.env.ELEVENLABS_VOICE_ID;
  const agentId = process.env.ELEVENLABS_AGENT_ID;
  if (!agentId) return null;
  // Use the same voice the live agent speaks with
  const { data } = await axios.get(`${XI}/convai/agents/${agentId}`, {
    headers: { 'xi-api-key': process.env.ELEVENLABS_API_KEY },
    timeout: 15000,
  });
  return data?.conversation_config?.tts?.voice_id || null;
}

async function speak(voiceId, text) {
  const { data } = await axios.post(
    `${XI}/text-to-speech/${voiceId}`,
    { text, model_id: TTS_MODEL },
    {
      params: { output_format: 'mp3_44100_128' },
      headers: { 'xi-api-key': process.env.ELEVENLABS_API_KEY, 'Content-Type': 'application/json', Accept: 'audio/mpeg' },
      responseType: 'arraybuffer',
      timeout: 60000,
    },
  );
  return Buffer.from(data);
}

async function makeVoice() {
  if (!process.env.ELEVENLABS_API_KEY) throw new Error('ELEVENLABS_API_KEY is missing from backend/.env');
  const buildyVoice = await agentVoice();
  if (!buildyVoice) throw new Error('Set ELEVENLABS_VOICE_ID or ELEVENLABS_AGENT_ID in backend/.env');
  const userVoice = process.env.TOUR_USER_VOICE_ID || null;

  const manifestPath = path.join(OUT, 'manifest.json');
  const old = fs.existsSync(manifestPath) ? JSON.parse(fs.readFileSync(manifestPath, 'utf8')).lines || {} : {};
  const lines = {};
  let made = 0, chars = 0;

  for (const [i, beat] of TOUR.beats.entries()) {
    const voice = beat.who === 'buildy' ? buildyVoice : userVoice;
    if (!voice) continue; // your lines stay as captions unless TOUR_USER_VOICE_ID is set
    const file = `${String(i).padStart(2, '0')}-${beat.who}.mp3`;
    if (old[i]?.text === beat.text && old[i]?.file === file && fs.existsSync(path.join(OUT, file))) {
      lines[i] = old[i];
      continue;
    }
    process.stdout.write(`  line ${i}: ${beat.text.slice(0, 60)}… `);
    fs.writeFileSync(path.join(OUT, file), await speak(voice, beat.text));
    lines[i] = { file, text: beat.text };
    made++; chars += beat.text.length;
    console.log('ok');
  }

  // Drop clips for lines that no longer exist
  for (const f of fs.readdirSync(OUT)) {
    if (f.endsWith('.mp3') && !Object.values(lines).some(l => l.file === f)) fs.unlinkSync(path.join(OUT, f));
  }
  fs.writeFileSync(manifestPath, JSON.stringify({ lines }, null, 2));
  console.log(`Voice: ${made} new clip(s), ${chars} characters billed, ${Object.keys(lines).length} total.`);
}

async function makeDrawings() {
  const { drawSteps } = require('../routes/visuals');
  console.log('Drawing the demo steps with Claude (one request, about a minute)…');
  const drawings = await drawSteps(TOUR.manual);
  fs.writeFileSync(path.join(OUT, 'drawings.json'), JSON.stringify({ drawings }, null, 2));
  console.log(`Drawings: ${drawings.filter(Boolean).length} of ${drawings.length} passed the safety check.`);
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  if (doVoice) await makeVoice();
  if (doDrawings) await makeDrawings();
  console.log(`Done. Files are in ${path.relative(process.cwd(), OUT)}; commit them so the site ships with them.`);
})().catch((err) => {
  const detail = err.response?.data ? Buffer.from(err.response.data).toString().slice(0, 300) : '';
  console.error(`make-tour failed: ${err.message} ${detail}`);
  process.exit(1);
});
