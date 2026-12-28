import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';
import {GoogleGenAI} from '@google/genai';
import {BOOK_SPREADS, resolveDeepLink, EDITION_META} from './src/data/nahjData.ts';
import type {ErrataReport} from './src/types/book.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

// Audio TTS requires v1beta (SDK 3.0+ defaults to v1).
const audioAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

// Cache synthesized male Islamic narration WAV buffers by `${sentenceId}:${mode}`
const ttsCache = new Map<string, Buffer>();

// In-memory store for submitted errata during runtime (paired with client localStorage)
const errataReports: ErrataReport[] = [];

function toArabicDigits(value: number | string): string {
  const map = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return String(value).replace(/\d/g, (d) => map[Number(d)]);
}

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function injectOpenGraph(
  html: string,
  reqPath: string,
  origin: string,
): string {
  const resolved = resolveDeepLink(reqPath);
  const defaultTitle = `${EDITION_META.title} — ترتيب وإعداد علي الأتات`;
  const defaultDesc =
    'تصفّح كتاب نهج البلاغة (ترتيب وإعداد: علي الأتات) بصفحتين متقابلتين: المتن المشكّل يميناً والشرح المعاصر يساراً، مع باب الغيبيات والملاحم.';
  const ogImage = `${origin}/src/assets/images/whatsapp_og_banner_1798381967877.jpg`;

  let title = defaultTitle;
  let description = defaultDesc;
  let canonicalUrl = `${origin}${reqPath === '/' ? '' : reqPath}`;

  if (resolved) {
    const {spread, highlightSentenceId} = resolved;
    const sentence = highlightSentenceId
      ? spread.sentences.find((s) => s.id === highlightSentenceId)
      : spread.sentences[0];

    if (sentence) {
      const heading = sentence.entryLabel || spread.refLabel || spread.title;
      title = `${heading} | نهج البلاغة — ص ${toArabicDigits(spread.pageNumber)}`;
      const snippet =
        sentence.text.length > 155
          ? `${sentence.text.slice(0, 155)}…`
          : sentence.text;
      description = `${snippet} — ${sentence.modernExplanation.slice(0, 95)}…`;
    } else {
      title = `${spread.title} | نهج البلاغة — ص ${toArabicDigits(spread.pageNumber)}`;
      description = spread.subtitle || defaultDesc;
    }
    canonicalUrl = `${origin}/${sentence?.entrySlug || spread.routeSlug}`;
  }

  const eTitle = escapeHtmlAttr(title);
  const eDesc = escapeHtmlAttr(description);
  const eImg = escapeHtmlAttr(ogImage);
  const eUrl = escapeHtmlAttr(canonicalUrl);

  let updated = html;
  updated = updated.replace(
    /<title>[^<]*<\/title>/i,
    `<title>${eTitle}</title>`,
  );
  updated = updated.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="description" content="${eDesc}" />`,
  );
  updated = updated.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:title" content="${eTitle}" />`,
  );
  updated = updated.replace(
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:description" content="${eDesc}" />`,
  );
  updated = updated.replace(
    /<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:image" content="${eImg}" />`,
  );
  updated = updated.replace(
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:title" content="${eTitle}" />`,
  );
  updated = updated.replace(
    /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:description" content="${eDesc}" />`,
  );
  updated = updated.replace(
    /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:image" content="${eImg}" />`,
  );

  // Inject og:url and canonical link cleanly before </head>
  updated = updated.replace(
    '</head>',
    `  <meta property="og:url" content="${eUrl}" />\n    <link rel="canonical" href="${eUrl}" />\n  </head>`,
  );

  return updated;
}

async function startServer() {
  const app = express();
  app.use(express.json({limit: '64kb'}));

  // API: list submitted errata count/recent (read-only verification info)
  app.get('/api/errata', (_req, res) => {
    res.json({
      count: errataReports.length,
      reports: errataReports.slice(-20).reverse(),
    });
  });

  // API: submit an errata/typo report safely
  app.post('/api/errata', (req, res) => {
    const body = req.body as Partial<ErrataReport>;
    const pageNumber = Number(body.pageNumber);
    const note = typeof body.note === 'string' ? body.note.trim() : '';
    const excerpt = typeof body.excerpt === 'string' ? body.excerpt.trim() : '';
    const reporterName =
      typeof body.reporterName === 'string'
        ? body.reporterName.trim().slice(0, 80)
        : undefined;
    const refLabel =
      typeof body.refLabel === 'string'
        ? body.refLabel.trim().slice(0, 120)
        : undefined;
    const sentenceId =
      typeof body.sentenceId === 'string'
        ? body.sentenceId.trim().slice(0, 80)
        : undefined;

    if (!Number.isFinite(pageNumber) || pageNumber < 1 || pageNumber > 2000) {
      res.status(400).json({error: 'رقم الصفحة غير صالح.'});
      return;
    }
    if (!note || note.length < 4 || note.length > 1000) {
      res.status(400).json({error: 'يرجى كتابة وصف واضح للملاحظة.'});
      return;
    }

    const report: ErrataReport = {
      id: `ER-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      pageNumber,
      refLabel,
      sentenceId,
      excerpt: excerpt.slice(0, 300),
      note,
      reporterName: reporterName || undefined,
      createdAt: new Date().toISOString(),
    };
    errataReports.push(report);
    res.status(201).json({report});
  });

  // API: synthesize reverent deep male Islamic Arabic narration via Gemini TTS
  app.post('/api/tts', async (req, res) => {
    try {
      const body = req.body as {sentenceId?: string; mode?: string};
      const sentenceId = typeof body.sentenceId === 'string' ? body.sentenceId.trim() : '';
      const mode = body.mode === 'commentary' ? 'commentary' : 'classical';

      if (!sentenceId) {
        res.status(400).json({error: 'معرّف الفقرة مطلوب.'});
        return;
      }

      // Only synthesize exact verified text from BOOK_SPREADS
      let targetText = '';
      for (const spread of BOOK_SPREADS) {
        const found = spread.sentences.find((s) => s.id === sentenceId);
        if (found) {
          targetText = mode === 'classical' ? found.text : found.modernExplanation;
          break;
        }
      }

      if (!targetText) {
        res.status(404).json({error: 'لم يُعثر على النص المطلوب.'});
        return;
      }

      const cacheKey = `${sentenceId}:${mode}`;
      const cached = ttsCache.get(cacheKey);
      if (cached) {
        res.set({'Content-Type': 'audio/wav', 'Cache-Control': 'public, max-age=86400'});
        res.status(200).send(cached);
        return;
      }

      if (!process.env.GEMINI_API_KEY) {
        res.status(503).json({error: 'خدمة التلاوة الصوتية غير مهيّأة حالياً.'});
        return;
      }

      const stylePrompt =
        mode === 'classical'
          ? 'Deep, resonant, dignified male Arabic reciter with solemn classical Islamic scholarly tone, calm measured pacing, eloquent classical Arabic pronunciation respecting every diacritic and pause'
          : 'Warm, deep, calm, authoritative male Arabic scholar explaining classical Islamic wisdom clearly to modern listeners, steady dignified pacing';

      const interaction = await audioAi.interactions.create({
        model: 'gemini-3.8-flash-lite-tts',
        input: [
          {
            type: 'text',
            text: targetText,
            annotations: [
              {
                type: 'speech_metadata',
                style: stylePrompt,
              },
            ],
          },
        ],
        response_format: {type: 'audio'},
        generation_config: {
          speech_config: [
            {
              voice: 'Charon',
            },
          ],
        },
        store: false,
      });

      const audioData = interaction.output_audio?.data;
      if (!audioData) {
        res.status(502).json({error: 'تعذّر توليد الملف الصوتي من الخادم.'});
        return;
      }

      const wavBuffer = Buffer.from(audioData, 'base64');
      ttsCache.set(cacheKey, wavBuffer);

      res.set({'Content-Type': 'audio/wav', 'Cache-Control': 'public, max-age=86400'});
      res.status(200).send(wavBuffer);
    } catch (err: unknown) {
      const apiErr = err as {status?: number; message?: string};
      const status = typeof apiErr?.status === 'number' ? apiErr.status : 502;
      console.error('TTS error:', status, apiErr?.message || err);

      if (status === 403 || status === 400) {
        res.status(403).json({
          error:
            'تعذّر تفعيل صوت القارئ الرجالي حالياً بسبب إعداد مفتاح الخدمة. يرجى مراجعة المفتاح أو تفعيل الفوترة من Settings > Secrets.',
        });
        return;
      }
      if (status === 429) {
        res.status(429).json({
          error:
            'تم بلوغ الحد المؤقت لخدمة الصوت. يرجى الانتظار قليلاً أو مراجعة باقة المفتاح في Settings > Secrets.',
        });
        return;
      }

      res.status(502).json({
        error: 'تعذّر تشغيل صوت القارئ في هذه اللحظة. يرجى المحاولة مرة أخرى.',
      });
    }
  });

  if (!isProd) {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'custom',
    });
    app.use(vite.middlewares);

    app.use('*', async (req, res, next) => {
      const url = req.originalUrl;
      if (url.startsWith('/api/')) {
        next();
        return;
      }
      try {
        const templatePath = path.resolve(__dirname, 'index.html');
        let template = fs.readFileSync(templatePath, 'utf-8');
        template = await vite.transformIndexHtml(url, template);
        const protocol = req.headers['x-forwarded-proto'] || req.protocol;
        const host = req.headers['x-forwarded-host'] || req.get('host') || 'localhost:3000';
        const origin = process.env.APP_URL || `${protocol}://${host}`;
        const pathname = url.split('?')[0] || '/';
        const finalHtml = injectOpenGraph(template, pathname, origin);
        res.status(200).set({'Content-Type': 'text/html; charset=utf-8'}).end(finalHtml);
      } catch (err) {
        vite.ssrFixStacktrace(err as Error);
        next(err);
      }
    });
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir, {index: false}));

    app.use('*', (req, res) => {
      if (req.originalUrl.startsWith('/api/')) {
        res.status(404).json({error: 'Not found'});
        return;
      }
      const indexPath = path.join(distDir, 'index.html');
      if (!fs.existsSync(indexPath)) {
        res.status(404).send('Build not found');
        return;
      }
      const template = fs.readFileSync(indexPath, 'utf-8');
      const protocol = req.headers['x-forwarded-proto'] || req.protocol;
      const host = req.headers['x-forwarded-host'] || req.get('host') || 'localhost:3000';
      const origin = process.env.APP_URL || `${protocol}://${host}`;
      const pathname = req.originalUrl.split('?')[0] || '/';
      const finalHtml = injectOpenGraph(template, pathname, origin);
      res.status(200).set({'Content-Type': 'text/html; charset=utf-8'}).end(finalHtml);
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Nahj al-Balagha server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
