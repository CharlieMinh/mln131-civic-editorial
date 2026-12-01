import { createHash, randomUUID, timingSafeEqual } from 'node:crypto';
import { BlobPreconditionFailedError, get, put } from '@vercel/blob';

const path = 'mln131/review-notes.json';
const slides = new Set([
  'bia', 'mo-dau', 'lich-su', 'ban-chat', 'hinh-thuc', 'quan-he', 'sau-dac-diem',
  'phat-huy', 'son-ha', 'phuong-huong', 'hai-co-che', 'gop-y', 'on-tap', 'doi-chieu',
  'phan-bien', 'nguon', 'cam-on', 'giai-ma'
]);
const emptyNote = { text: '', revision: null };

function hasAccess(authorization, expected) {
  const key = authorization?.match(/^Bearer ([A-Za-z0-9_-]{43})$/)?.[1];
  return key && /^[a-f0-9]{64}$/.test(expected ?? '') && timingSafeEqual(
    createHash('sha256').update(key).digest(), Buffer.from(expected, 'hex')
  );
}

async function readNotes() {
  const blob = await get(path, { access: 'private', useCache: false });
  return blob ? { notes: await new Response(blob.stream).json(), etag: blob.blob.etag } : { notes: {}, etag: null };
}

async function writeNote(input) {
  for (let attempt = 0; attempt < 4; attempt++) {
    const { notes, etag } = await readNotes();
    const current = notes[input.slide] ?? emptyNote;
    if (current.text === input.text) return { status: 200, body: current };
    if (current.revision !== input.revision) return { status: 409, body: current };

    const note = { text: input.text, revision: randomUUID() };
    notes[input.slide] = note;
    try {
      await put(path, JSON.stringify(notes), {
        access: 'private', contentType: 'application/json', addRandomSuffix: false,
        ...(etag ? { allowOverwrite: true, ifMatch: etag } : {})
      });
      return { status: 200, body: note };
    } catch (error) {
      if (error instanceof BlobPreconditionFailedError) continue;
      if (!etag && (await readNotes()).etag) continue;
      throw error;
    }
  }

  return { status: 503, body: { error: 'retry' } };
}

export default async function handler(req, res) {
  const origin = req.headers.origin;
  if (origin === 'https://charlieminh.github.io' || origin === process.env.NOTES_ALLOWED_ORIGIN) {
    if (origin) res.setHeader('Access-Control-Allow-Origin', origin);
  }
  res.setHeader('Vary', 'Origin');
  res.setHeader('Cache-Control', 'private, no-store');
  res.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type');
  res.setHeader('Access-Control-Allow-Methods', 'GET, PUT, OPTIONS');
  res.setHeader('Access-Control-Max-Age', '600');

  if (req.method === 'OPTIONS') return res.status(204).end();
  if (!hasAccess(req.headers.authorization, process.env.NOTES_KEY_HASH)) {
    return res.status(401).json({ error: 'room_access' });
  }

  try {
    if (req.method === 'GET') return res.status(200).json((await readNotes()).notes);
    if (req.method !== 'PUT') return res.status(405).json({ error: 'method' });

    const input = req.body;
    if (!input || !slides.has(input.slide) || typeof input.text !== 'string' || input.text.length > 10000 ||
        (input.revision !== null && !/^[a-f0-9-]{36}$/.test(input.revision ?? ''))) {
      return res.status(400).json({ error: 'invalid_note' });
    }

    const result = await writeNote(input);
    return res.status(result.status).json(result.body);
  } catch (error) {
    console.error('Note storage request failed', error.name);
    return res.status(503).json({ error: 'storage_unavailable' });
  }
}
