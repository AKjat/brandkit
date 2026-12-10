import { brandSchema, LIMITS } from './brand-schema';
import { containsBlockedWord } from './blocked';
import { sanitise, type WriterInput, type WriterOutput } from './writer';

type WorkerMessage =
  | { type: 'progress'; file: string; loaded: number; total: number }
  | { type: 'device'; device: 'webgpu' | 'wasm' }
  | { type: 'ready' }
  | { type: 'result'; id: number; output: WriterOutput }
  | { type: 'error'; id: number; message: string };

export type AiProgress = { loaded: number; total: number; device?: 'webgpu' | 'wasm' };

let worker: Worker | null = null;
let nextId = 0;

function getWorker(): Worker {
  // Plain module worker from /public, so the model library never enters the app bundle.
  worker ??= new Worker('/writer-worker.js', { type: 'module' });
  return worker;
}

/** Trim model output into plain text that fits the field and passes the same checks as typed text. */
export function cleanModelText(text: string, max: number): string {
  let t = sanitise(text)
    .replace(/^["'“”‘’]+|["'“”‘’]+$/g, '')
    .replace(/^(tagline|about( us)?|description)\s*:\s*/i, '')
    .replace(/[#*_`]/g, '')
    // Small models leave template placeholders such as "[address]": drop them.
    .replace(/\s*(?:at|in|on|near)?\s*\[[^\]]*\]/gi, '')
    .replace(/\s+([.,!?])/g, '$1')
    .trim();
  if (t.length > max) {
    const cut = t.slice(0, max);
    const end = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('! '));
    t = end > max * 0.5 ? cut.slice(0, end + 1) : `${cut.slice(0, cut.lastIndexOf(' '))}…`;
  }
  return containsBlockedWord(t) ? '' : t;
}

export function cleanModelOutput(out: WriterOutput): WriterOutput {
  const cleaned = {
    tagline: cleanModelText(out.tagline, LIMITS.tagline),
    about: cleanModelText(out.about, LIMITS.about),
    items: out.items.map((d) => cleanModelText(d, LIMITS.itemDescription)),
  };
  // Belt and braces: anything the shared schema would reject is dropped.
  const ok = (key: 'tagline' | 'about', v: string) => brandSchema.shape[key].safeParse(v).success;
  return {
    tagline: ok('tagline', cleaned.tagline) ? cleaned.tagline : '',
    about: ok('about', cleaned.about) ? cleaned.about : '',
    items: cleaned.items.map((d) =>
      brandSchema.shape.items.element.shape.description.safeParse(d).success ? d : '',
    ),
  };
}

/**
 * Write copy with SmolLM2-360M-Instruct running in a Web Worker in this browser.
 * The first call downloads the model (the browser caches it afterwards).
 */
export function aiWrite(
  input: WriterInput,
  onProgress?: (p: AiProgress) => void,
): Promise<WriterOutput> {
  const w = getWorker();
  const id = ++nextId;
  const files = new Map<string, { loaded: number; total: number }>();
  let device: AiProgress['device'];

  return new Promise((resolve, reject) => {
    function onMessage(event: MessageEvent<WorkerMessage>) {
      const msg = event.data;
      if (msg.type === 'device') {
        device = msg.device;
        onProgress?.({ loaded: 0, total: 0, device });
        return;
      }
      if (msg.type === 'progress') {
        files.set(msg.file, { loaded: msg.loaded, total: msg.total });
        let loaded = 0;
        let total = 0;
        for (const f of files.values()) {
          loaded += f.loaded;
          total += f.total;
        }
        onProgress?.({ loaded, total, device });
        return;
      }
      if (msg.type === 'ready' || msg.id !== id) return;
      cleanup();
      if (msg.type === 'result') resolve(cleanModelOutput(msg.output));
      else reject(new Error(msg.message));
    }
    function onError() {
      cleanup();
      worker?.terminate();
      worker = null;
      reject(new Error('The on-device model could not start in this browser.'));
    }
    function cleanup() {
      w.removeEventListener('message', onMessage);
      w.removeEventListener('error', onError);
    }
    w.addEventListener('message', onMessage);
    w.addEventListener('error', onError);
    w.postMessage({ id, input });
  });
}
