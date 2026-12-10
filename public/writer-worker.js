// Runs SmolLM2-360M-Instruct entirely in the visitor's browser (no server, no API key).
// Module worker, so the ~250 MB download and generation never block the page.
// WebGPU when the browser has it, otherwise WebAssembly. The browser caches the model files.
// Library: Transformers.js (Apache-2.0), pinned and served from the jsDelivr CDN.
import {
  pipeline,
  env,
} from 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.0/dist/transformers.min.js';

const MODEL = 'HuggingFaceTB/SmolLM2-360M-Instruct';

env.allowLocalModels = false;

let generatorPromise = null;

async function hasWebGpu() {
  try {
    return Boolean(self.navigator.gpu && (await self.navigator.gpu.requestAdapter()));
  } catch {
    return false;
  }
}

function getGenerator() {
  generatorPromise ??= (async () => {
    const webgpu = await hasWebGpu();
    self.postMessage({ type: 'device', device: webgpu ? 'webgpu' : 'wasm' });
    return pipeline('text-generation', MODEL, {
      device: webgpu ? 'webgpu' : 'wasm',
      dtype: webgpu ? 'q4f16' : 'q4',
      progress_callback: (p) => {
        if (p.status === 'progress' && typeof p.total === 'number') {
          self.postMessage({ type: 'progress', file: p.file, loaded: p.loaded, total: p.total });
        }
      },
    });
  })().catch((err) => {
    generatorPromise = null; // allow a retry after a network failure
    throw err;
  });
  return generatorPromise;
}

const SYSTEM =
  'You write short, warm, plain-English marketing copy for small local businesses. ' +
  'Reply with the requested text only: no quotes, no lists, no emojis, no hashtags, no prices.';

async function ask(generator, prompt, maxTokens) {
  const out = await generator(
    [
      { role: 'system', content: SYSTEM },
      { role: 'user', content: prompt },
    ],
    { max_new_tokens: maxTokens, do_sample: false, repetition_penalty: 1.15 },
  );
  const messages = out[0].generated_text;
  return String(messages[messages.length - 1].content ?? '').trim();
}

self.addEventListener('message', async (event) => {
  const { id, input } = event.data ?? {};
  if (!input) return;
  try {
    const generator = await getGenerator();
    self.postMessage({ type: 'ready' });
    const facts =
      `Business name: ${input.name}. Type: ${input.category}. ` +
      `Description: ${input.description}. Keywords: ${input.keywords.join(', ') || 'none'}.`;
    const tagline = await ask(generator, `${facts}\nWrite one catchy tagline under 10 words.`, 24);
    const about = await ask(
      generator,
      `${facts}\nWrite a friendly "About us" paragraph of 2 or 3 sentences. End by inviting customers to message on WhatsApp.`,
      120,
    );
    const items = [];
    for (const name of input.itemNames) {
      items.push(
        name
          ? await ask(generator, `${facts}\nWrite one short sentence describing "${name}".`, 32)
          : '',
      );
    }
    self.postMessage({ type: 'result', id, output: { tagline, about, items } });
  } catch (err) {
    self.postMessage({
      type: 'error',
      id,
      message: err instanceof Error ? err.message : String(err),
    });
  }
});
