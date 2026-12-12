const express = require('express');
const router = express.Router();
const { anthropic, MODEL, FALLBACK, replyJson } = require('../lib/claude');

const SYSTEM_PROMPT = `You are an assembly instruction finder. Search the web to find real assembly or setup instructions for the given product. Return ONLY a JSON object with this exact structure — no markdown, no explanation:
{
  "productName": string,
  "estimatedTime": string,
  "manualPdfUrl": string | null,
  "parts": [{ "id": string, "name": string, "quantity": number }],
  "tools": [string],
  "steps": [{ "stepNumber": number, "title": string, "description": string, "warning": string }]
}
manualPdfUrl is the direct https link to the official assembly instructions PDF if you found one (for IKEA products, the ikea.com assembly_instructions PDF), otherwise null. Do not guess a URL you did not see.\nIf you cannot find exact instructions, use your knowledge to generate accurate, realistic assembly steps for the product.`;

async function findInstructions(productName) {
  const messages = [
    {
      role: 'user',
      content: `Find assembly or setup instructions for: "${productName}". Search the web for the actual instructions, then return them as the required JSON.`,
    },
  ];

  // Web search runs on Anthropic's side. A long search can pause mid-turn (stop_reason "pause_turn");
  // sending the reply back as-is lets Claude carry on where it stopped.
  let response;
  for (let turn = 0; turn < 5; turn++) {
    response = await anthropic.beta.messages.create({
      model: MODEL,
      max_tokens: 16000,
      ...FALLBACK,
      // Someone is waiting on the voice line, so keep the search quick
      output_config: { effort: 'low' },
      system: SYSTEM_PROMPT,
      tools: [{ type: 'web_search_20260318', name: 'web_search', max_uses: 5 }],
      messages,
    });
    if (response.stop_reason !== 'pause_turn') break;
    messages.push({ role: 'assistant', content: response.content });
  }

  return replyJson(response);
}

router.post('/find-instructions', async (req, res) => {
  try {
    const { product_name } = req.body;
    if (!product_name) {
      return res.status(400).json({ error: 'product_name is required' });
    }

    console.log(`Searching for instructions: "${product_name}"`);
    const result = await findInstructions(product_name);
    console.log(`Found ${result.steps?.length || 0} steps for "${result.productName}"`);

    res.json(result);
  } catch (err) {
    console.error('Find instructions error:', err.message);
    res.status(500).json({ error: err.message || 'Failed to find instructions' });
  }
});

module.exports = router;
