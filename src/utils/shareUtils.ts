import type {BookSentence, BookSpread} from '../types/book.ts';

export function toArabicDigits(value: number | string): string {
  const map = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return String(value).replace(/\d/g, (d) => map[Number(d)]);
}

export function buildCanonicalUrl(slug: string): string {
  const base =
    typeof window !== 'undefined' ? window.location.origin : '';
  const cleanSlug = slug.replace(/^\/+/, '');
  return `${base}/${cleanSlug}`;
}

export function buildCitationLine(
  spread: BookSpread,
  sentence?: BookSentence,
): string {
  const label = sentence?.entryLabel
    ? `${sentence.entryLabel}`
    : spread.refLabel || spread.title;
  const pagePart = `طبعتنا ص ${toArabicDigits(spread.pageNumber)}`;
  const refPart = spread.refPage
    ? ` · مرجع صبحي الصالح ص ${spread.refPage}`
    : '';
  return `نهج البلاغة — ${label} | ${pagePart}${refPart} · إعداد: علي الأتات`;
}

export function buildShareText(params: {
  spread: BookSpread;
  sentence?: BookSentence;
  includeExplanation: boolean;
  includeLink: boolean;
}): string {
  const {spread, sentence, includeExplanation, includeLink} = params;
  const slug = sentence?.entrySlug || spread.routeSlug;
  const url = buildCanonicalUrl(slug);
  const citation = buildCitationLine(spread, sentence);

  const lines: string[] = [];

  if (sentence) {
    lines.push(`«${sentence.text}»`);
    if (includeExplanation) {
      lines.push('');
      lines.push(`الشرح الميسّر: ${sentence.modernExplanation}`);
    }
  } else {
    lines.push(spread.title);
    if (spread.subtitle) lines.push(spread.subtitle);
  }

  lines.push('');
  lines.push(citation);

  if (includeLink && url) {
    lines.push(`اقرأها داخل الكتاب: ${url}`);
  }

  return lines.join('\n');
}

export function buildWhatsAppShareUrl(text: string): string {
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

function wrapArabicCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

/**
 * Generates a high-resolution emerald/gold or ivory luxury quote card PNG
 * tailored for WhatsApp statuses and Instagram stories.
 */
export async function generateQuoteCardDataUrl(params: {
  spread: BookSpread;
  sentence: BookSentence;
  theme: 'emerald' | 'ivory';
  includeExplanation: boolean;
}): Promise<string> {
  const {spread, sentence, theme, includeExplanation} = params;
  if (typeof document !== 'undefined' && 'fonts' in document) {
    try {
      await document.fonts.ready;
    } catch {
      // ignore font loading timeout
    }
  }

  const width = 1080;
  const height = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unsupported');

  const isEmerald = theme === 'emerald';

  // Background gradient
  const grad = ctx.createRadialGradient(
    width / 2,
    height * 0.42,
    120,
    width / 2,
    height / 2,
    920,
  );
  if (isEmerald) {
    grad.addColorStop(0, '#134232');
    grad.addColorStop(0.6, '#0E3125');
    grad.addColorStop(1, '#061812');
  } else {
    grad.addColorStop(0, '#FCF9F2');
    grad.addColorStop(0.65, '#F5EFE3');
    grad.addColorStop(1, '#E9DFCB');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Ornamental gold frames
  const gold = isEmerald ? '#C5A059' : '#9A7B3E';
  const goldSoft = isEmerald ? 'rgba(197, 160, 89, 0.45)' : 'rgba(154, 123, 62, 0.38)';
  ctx.strokeStyle = gold;
  ctx.lineWidth = 4;
  ctx.strokeRect(52, 52, width - 104, height - 104);
  ctx.strokeStyle = goldSoft;
  ctx.lineWidth = 2;
  ctx.strokeRect(68, 68, width - 136, height - 136);

  // Top corner diamond accents
  const drawDiamond = (cx: number, cy: number, r: number) => {
    ctx.beginPath();
    ctx.moveTo(cx, cy - r);
    ctx.lineTo(cx + r, cy);
    ctx.lineTo(cx, cy + r);
    ctx.lineTo(cx - r, cy);
    ctx.closePath();
    ctx.fillStyle = gold;
    ctx.fill();
  };
  drawDiamond(68, 68, 8);
  drawDiamond(width - 68, 68, 8);
  drawDiamond(68, height - 68, 8);
  drawDiamond(width - 68, height - 68, 8);

  // RTL drawing setup
  ctx.direction = 'rtl';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Top book header
  ctx.fillStyle = gold;
  ctx.font = '700 44px "Amiri", Georgia, serif';
  ctx.fillText('نَهْجُ الْبَلَاغَةِ', width / 2, 165);

  ctx.fillStyle = isEmerald ? 'rgba(248, 244, 236, 0.72)' : '#5C5246';
  ctx.font = '500 24px "IBM Plex Sans Arabic", sans-serif';
  ctx.fillText(
    sentence.entryLabel || spread.refLabel || spread.runningTitle,
    width / 2,
    220,
  );

  // Hairline rule under header
  ctx.strokeStyle = goldSoft;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(width / 2 - 140, 260);
  ctx.lineTo(width / 2 + 140, 260);
  ctx.stroke();

  // Main quote text
  const quoteMaxWidth = width - 220;
  const quoteLen = sentence.text.length;
  const quoteFontSize = quoteLen > 240 ? 40 : quoteLen > 140 ? 48 : 56;
  const quoteLineHeight = quoteFontSize * 1.95;

  ctx.font = `400 ${quoteFontSize}px "Amiri", Georgia, serif`;
  ctx.fillStyle = isEmerald ? '#F8F4EC' : '#1E1A16';
  const quoteLines = wrapArabicCanvasText(ctx, `«${sentence.text}»`, quoteMaxWidth);

  const expFontSize = 26;
  const expLineHeight = 46;
  let expLines: string[] = [];
  if (includeExplanation) {
    ctx.font = `400 ${expFontSize}px "IBM Plex Sans Arabic", sans-serif`;
    expLines = wrapArabicCanvasText(ctx, sentence.modernExplanation, width - 250).slice(0, 5);
  }

  const totalQuoteH = quoteLines.length * quoteLineHeight;
  const totalExpH = includeExplanation ? 80 + expLines.length * expLineHeight : 0;
  const startY = Math.max(
    330,
    height / 2 - (totalQuoteH + totalExpH) / 2 + 20,
  );

  ctx.font = `400 ${quoteFontSize}px "Amiri", Georgia, serif`;
  ctx.fillStyle = isEmerald ? '#F8F4EC' : '#1E1A16';
  quoteLines.forEach((line, idx) => {
    ctx.fillText(line, width / 2, startY + idx * quoteLineHeight);
  });

  if (includeExplanation && expLines.length > 0) {
    const divY = startY + totalQuoteH + 22;
    ctx.strokeStyle = goldSoft;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(width / 2 - 90, divY);
    ctx.lineTo(width / 2 + 90, divY);
    ctx.stroke();

    ctx.fillStyle = gold;
    ctx.font = '600 22px "IBM Plex Sans Arabic", sans-serif';
    ctx.fillText('الشرح المعاصر الميسّر', width / 2, divY + 42);

    ctx.fillStyle = isEmerald ? 'rgba(248, 244, 236, 0.85)' : '#3E362D';
    ctx.font = `400 ${expFontSize}px "IBM Plex Sans Arabic", sans-serif`;
    expLines.forEach((line, idx) => {
      ctx.fillText(line, width / 2, divY + 94 + idx * expLineHeight);
    });
  }

  // Footer citation
  ctx.fillStyle = gold;
  ctx.font = '500 22px "IBM Plex Sans Arabic", sans-serif';
  ctx.fillText(buildCitationLine(spread, sentence), width / 2, height - 155);

  const linkText = buildCanonicalUrl(sentence.entrySlug || spread.routeSlug).replace(
    /^https?:\/\//,
    '',
  );
  ctx.fillStyle = isEmerald ? 'rgba(248, 244, 236, 0.56)' : '#766A5A';
  ctx.font = '400 20px "IBM Plex Sans Arabic", sans-serif';
  ctx.fillText(linkText, width / 2, height - 110);

  return canvas.toDataURL('image/png');
}
