import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { initializeApp, getApps } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { FieldValue, getFirestore } from 'firebase-admin/firestore';
import {
  ADMIN_EMAIL,
  DEFAULT_BLOGS,
  DEFAULT_JOURNEY,
  DEFAULT_PROFILE,
  DEFAULT_PROJECTS,
  DEFAULT_SKILLS,
  DEFAULT_THEME,
} from './src/lib/seedData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const configPath = path.join(__dirname, 'firebase-applet-config.json');
const firebaseConfig = JSON.parse(fs.readFileSync(configPath, 'utf-8'));

// Initialize Firebase Admin SDK using runtime default credentials (Cloud Run service account / local ADC).
const adminApp = getApps().length
  ? getApps()[0]
  : initializeApp({ projectId: firebaseConfig.projectId });

const adminAuth = getAuth(adminApp);
const adminDb = getFirestore(adminApp, firebaseConfig.firestoreDatabaseId);

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '1mb' }));

// Simple per-IP in-memory rate limit for public write endpoints
const rateBuckets = new Map();
function isRateLimited(ip, bucket, maxPerMinute) {
  const now = Date.now();
  const key = `${bucket}:${ip || 'unknown'}`;
  const list = (rateBuckets.get(key) || []).filter((ts) => now - ts < 60_000);
  if (list.length >= maxPerMinute) return true;
  list.push(now);
  rateBuckets.set(key, list);
  return false;
}

const EMAIL_RE = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

async function ensureSeedData() {
  const profileRef = adminDb.collection('settings').doc('profile');
  const snap = await profileRef.get();
  if (snap.exists) return false;

  const batch = adminDb.batch();
  const now = new Date().toISOString();
  batch.set(profileRef, { ...DEFAULT_PROFILE, updatedAt: now });
  batch.set(adminDb.collection('settings').doc('theme'), { ...DEFAULT_THEME, updatedAt: now });

  for (const s of DEFAULT_SKILLS) {
    const { id, ...rest } = s;
    batch.set(adminDb.collection('skills').doc(id), rest);
  }
  for (const p of DEFAULT_PROJECTS) {
    const { id, ...rest } = p;
    batch.set(adminDb.collection('projects').doc(id), rest);
  }
  for (const j of DEFAULT_JOURNEY) {
    const { id, ...rest } = j;
    batch.set(adminDb.collection('journey').doc(id), rest);
  }
  for (const b of DEFAULT_BLOGS) {
    const { id, ...rest } = b;
    batch.set(adminDb.collection('blogs').doc(id), rest);
  }
  batch.set(adminDb.collection('analytics').doc('summary'), {
    pageViews: 0,
    projectViews: 0,
    blogViews: 0,
    resumeDownloads: 0,
    whatsappClicks: 0,
    projectCounts: {},
    blogCounts: {},
    updatedAt: now,
  });

  await batch.commit();
  return true;
}

let aioriPatchChecked = false;
async function ensureAioriHackathonPatch() {
  if (aioriPatchChecked) return;
  const flagRef = adminDb.collection('analytics').doc('migrations');
  const flagSnap = await flagRef.get();
  if (flagSnap.exists && flagSnap.data()?.aiori3ImageV1 === true) {
    aioriPatchChecked = true;
    return;
  }

  const aioriSeed = DEFAULT_PROJECTS.find((p) => p.id === 'aiori-3-hackathon');
  if (aioriSeed) {
    const projRef = adminDb.collection('projects').doc('aiori-3-hackathon');
    const projSnap = await projRef.get();
    if (!projSnap.exists) {
      const { id: _id, ...rest } = aioriSeed;
      await projRef.set(rest);
    } else {
      const existing = projSnap.data() || {};
      const patch = {};
      if (!existing.imageUrl) {
        patch.imageUrl = aioriSeed.imageUrl;
        patch.displayUrl = aioriSeed.displayUrl;
      }
      if (typeof existing.summary === 'string' && !existing.summary.includes('MeitY')) {
        patch.summary = aioriSeed.summary;
        patch.highlights = aioriSeed.highlights;
        patch.noteArchitecture = aioriSeed.noteArchitecture;
        patch.stack = aioriSeed.stack;
      }
      if (Object.keys(patch).length > 0) {
        await projRef.update(patch);
      }
    }
  }

  await flagRef.set({ aiori3ImageV1: true, updatedAt: new Date().toISOString() }, { merge: true });
  aioriPatchChecked = true;
}

async function verifyAdminBearer(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
    if (!token) {
      return res.status(401).json({ error: 'Missing Authorization token.' });
    }
    const decoded = await adminAuth.verifyIdToken(token);
    if (decoded.email !== ADMIN_EMAIL || decoded.email_verified !== true) {
      return res.status(403).json({ error: 'Admin access denied.' });
    }
    req.adminUser = decoded;
    return next();
  } catch (err) {
    console.error('Auth verification error:', err.message);
    return res.status(401).json({ error: 'Invalid or expired sign-in token.' });
  }
}

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

// Public portfolio payload endpoint (falls back gracefully to Firestore errors reported loudly)
app.get('/api/portfolio', async (_req, res) => {
  try {
    await ensureSeedData().catch((err) => {
      console.warn('Seed check warning:', err.message);
    });
    await ensureAioriHackathonPatch().catch((err) => {
      console.warn('Hackathon patch warning:', err.message);
    });

    const [profileSnap, themeSnap, skillsSnap, projectsSnap, journeySnap, blogsSnap] =
      await Promise.all([
        adminDb.collection('settings').doc('profile').get(),
        adminDb.collection('settings').doc('theme').get(),
        adminDb.collection('skills').orderBy('order').get(),
        adminDb.collection('projects').orderBy('order').get(),
        adminDb.collection('journey').orderBy('order').get(),
        adminDb.collection('blogs').where('published', '==', true).get(),
      ]);

    const blogs = blogsSnap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

    return res.json({
      profile: profileSnap.exists ? profileSnap.data() : DEFAULT_PROFILE,
      theme: themeSnap.exists ? themeSnap.data() : DEFAULT_THEME,
      skills: skillsSnap.docs.map((d) => ({ id: d.id, ...d.data() })),
      projects: projectsSnap.docs.map((d) => ({ id: d.id, ...d.data() })),
      journey: journeySnap.docs.map((d) => ({ id: d.id, ...d.data() })),
      blogs,
    });
  } catch (err) {
    console.error('Portfolio fetch error:', err.message);
    return res.status(503).json({
      error: 'Unable to load portfolio data right now.',
    });
  }
});

// Public contact form submission -> stored safely in Firestore via Admin SDK
app.post('/api/contact', async (req, res) => {
  const clientIp = req.headers['x-forwarded-for']?.toString().split(',')[0]?.trim() || req.ip;
  if (isRateLimited(clientIp, 'contact', 8)) {
    return res.status(429).json({ error: 'Too many messages. Please wait a minute and try again.' });
  }

  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
  const email = typeof req.body?.email === 'string' ? req.body.email.trim() : '';
  const subject = typeof req.body?.subject === 'string' ? req.body.subject.trim() : '';
  const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';

  if (!name || name.length > 100) {
    return res.status(400).json({ error: 'Please enter a valid name (max 100 chars).' });
  }
  if (!EMAIL_RE.test(email) || email.length > 254) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }
  if (!subject || subject.length > 160) {
    return res.status(400).json({ error: 'Please enter a subject (max 160 chars).' });
  }
  if (!message || message.length > 3000) {
    return res.status(400).json({ error: 'Please write a message (max 3000 chars).' });
  }

  try {
    const docRef = await adminDb.collection('messages').add({
      name,
      email,
      subject,
      message,
      status: 'unread',
      createdAt: new Date().toISOString(),
    });
    return res.status(201).json({ ok: true, id: docRef.id });
  } catch (err) {
    console.error('Contact save error:', err.message);
    return res.status(500).json({ error: 'Could not save message right now. Please try email or WhatsApp.' });
  }
});

// Public analytics event tracker -> atomic FieldValue.increment via Admin SDK only
const ALLOWED_EVENTS = new Set([
  'page_view',
  'project_view',
  'blog_view',
  'resume_download',
  'whatsapp_click',
]);
const SAFE_ID_RE = /^[a-zA-Z0-9_-]{1,80}$/;

app.post('/api/analytics/event', async (req, res) => {
  const clientIp = req.headers['x-forwarded-for']?.toString().split(',')[0]?.trim() || req.ip;
  if (isRateLimited(clientIp, 'analytics', 60)) {
    return res.status(204).end();
  }

  const type = typeof req.body?.type === 'string' ? req.body.type : '';
  const targetId = typeof req.body?.targetId === 'string' ? req.body.targetId : '';
  if (!ALLOWED_EVENTS.has(type)) {
    return res.status(400).json({ error: 'Invalid event type.' });
  }

  try {
    const summaryRef = adminDb.collection('analytics').doc('summary');
    const now = new Date().toISOString();
    const update = { updatedAt: now };

    if (type === 'page_view') update.pageViews = FieldValue.increment(1);
    if (type === 'resume_download') update.resumeDownloads = FieldValue.increment(1);
    if (type === 'whatsapp_click') update.whatsappClicks = FieldValue.increment(1);
    if (type === 'project_view') {
      update.projectViews = FieldValue.increment(1);
      if (SAFE_ID_RE.test(targetId)) {
        update.projectCounts = { [targetId]: FieldValue.increment(1) };
      }
    }
    if (type === 'blog_view') {
      update.blogViews = FieldValue.increment(1);
      if (SAFE_ID_RE.test(targetId)) {
        update.blogCounts = { [targetId]: FieldValue.increment(1) };
      }
    }

    await summaryRef.set(update, { merge: true });
    return res.status(204).end();
  } catch (err) {
    console.warn('Analytics event error:', err.message);
    return res.status(204).end();
  }
});

// Admin helper endpoint to seed defaults on demand if empty
app.post('/api/admin/seed', verifyAdminBearer, async (_req, res) => {
  try {
    const created = await ensureSeedData();
    return res.json({ ok: true, seeded: created });
  } catch (err) {
    console.error('Admin seed error:', err.message);
    return res.status(500).json({ error: 'Failed to seed initial content.' });
  }
});

// Serve built Vite SPA
const distDir = path.join(__dirname, 'dist');
app.use(express.static(distDir, { maxAge: '1h', index: false }));

app.use((req, res, next) => {
  if (req.method === 'GET' && !req.path.startsWith('/api/')) {
    return res.sendFile(path.join(distDir, 'index.html'));
  }
  return next();
});

const port = Number(process.env.PORT) || 8080;
const host = process.env.K_SERVICE ? '0.0.0.0' : '127.0.0.1';

app.listen(port, host, () => {
  console.log(`Shourya portfolio listening on http://localhost:${port}`);
});
