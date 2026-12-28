import type {BookSpread} from '../types/book.ts';
import {BACK_SPREADS, FRONT_SPREADS} from './volumes/frontAndBack.ts';
import {GHAYBIYYAT_SPREADS} from './volumes/ghaybiyyat.ts';
import {HIKMA_SPREADS} from './volumes/hikmas.ts';
import {HIKMA_041_060_SPREADS} from './volumes/hikmas-041-060.ts';
import {HIKMA_061_080_SPREADS} from './volumes/hikmas-061-080.ts';
import {HIKMA_081_100_SPREADS} from './volumes/hikmas-081-100.ts';
import {HIKMA_101_120_SPREADS} from './volumes/hikmas-101-120.ts';
import {HIKMA_121_140_SPREADS} from './volumes/hikmas-121-140.ts';
import {HIKMA_141_160_SPREADS} from './volumes/hikmas-141-160.ts';
import {HIKMA_161_180_SPREADS} from './volumes/hikmas-161-180.ts';
import {HIKMA_181_200_SPREADS} from './volumes/hikmas-181-200.ts';
import {HIKMA_201_220_SPREADS} from './volumes/hikmas-201-220.ts';
import {HIKMA_221_240_SPREADS} from './volumes/hikmas-221-240.ts';
import {HIKMA_241_260_SPREADS} from './volumes/hikmas-241-260.ts';
import {HIKMA_261_280_SPREADS} from './volumes/hikmas-261-280.ts';
import {HIKMA_281_300_SPREADS} from './volumes/hikmas-281-300.ts';
import {HIKMA_301_320_SPREADS} from './volumes/hikmas-301-320.ts';
import {KHUTBA_SPREADS} from './volumes/khutbas.ts';
import {KITAB_SPREADS} from './volumes/kitabs.ts';
import {EDITION_META} from './volumes/meta.ts';

export {EDITION_META};
export const EDITION_VERSION = 'v0.20 — الثلث الأخير (اكتمال الحِكم ١–٣٢٠ بالكامل)';

/**
 * Pure TypeScript master book assembler (zero image imports so server.ts can safely
 * import it to generate dynamic Open Graph metadata for WhatsApp & social deep links).
 *
 * Modular volume architecture — no external database required for read-only archival literature:
 * adding new sermons, letters, or sayings to any volume automatically updates sequential
 * pageNumber values and front/back route slugs across the entire book, TOC, search, and OG tags.
 */
const ORDERED_HIKMA_SPREADS: BookSpread[] = [
  ...HIKMA_SPREADS.filter((s) => (s.refNumber ?? 0) <= 40),
  ...HIKMA_041_060_SPREADS,
  ...HIKMA_061_080_SPREADS,
  ...HIKMA_081_100_SPREADS,
  ...HIKMA_101_120_SPREADS,
  ...HIKMA_121_140_SPREADS,
  ...HIKMA_141_160_SPREADS.filter((s) => (s.refNumber ?? 0) < 147),
  ...HIKMA_SPREADS.filter((s) => (s.refNumber ?? 0) === 147),
  ...HIKMA_141_160_SPREADS.filter((s) => (s.refNumber ?? 0) > 147),
  ...HIKMA_161_180_SPREADS,
  ...HIKMA_181_200_SPREADS,
  ...HIKMA_201_220_SPREADS,
  ...HIKMA_221_240_SPREADS,
  ...HIKMA_241_260_SPREADS,
  ...HIKMA_261_280_SPREADS,
  ...HIKMA_281_300_SPREADS,
  ...HIKMA_301_320_SPREADS,
  ...HIKMA_SPREADS.filter((s) => (s.refNumber ?? 0) > 320),
];

const RAW_ORDERED_SPREADS: BookSpread[] = [
  ...FRONT_SPREADS,
  ...KHUTBA_SPREADS,
  ...KITAB_SPREADS,
  ...ORDERED_HIKMA_SPREADS,
  ...GHAYBIYYAT_SPREADS,
  ...BACK_SPREADS,
];

export const BOOK_SPREADS: BookSpread[] = RAW_ORDERED_SPREADS.map((spread, index) => {
  const pageNumber = index + 1;
  const routeSlug =
    spread.section === 'front' || spread.section === 'back'
      ? `page/${pageNumber}`
      : spread.routeSlug;
  return {
    ...spread,
    pageNumber,
    routeSlug,
  };
});

export const TOTAL_BOOK_PAGES = BOOK_SPREADS.length;

export const FIRST_GHAYBIYYAT_PAGE =
  BOOK_SPREADS.find((p) => p.section === 'ghaybiyyat')?.pageNumber || 1;

export function findSpreadByPage(pageNumber: number): BookSpread | undefined {
  return BOOK_SPREADS.find((p) => p.pageNumber === pageNumber);
}

export function findSpreadBySlug(slug: string): BookSpread | undefined {
  const normalized = slug.replace(/^\/+|\/+$/g, '').toLowerCase();
  if (normalized === 'back-index') {
    return BOOK_SPREADS.find((p) => p.kind === 'back-index');
  }
  if (normalized === 'colophon-errata') {
    return BOOK_SPREADS.find((p) => p.kind === 'colophon-errata');
  }
  if (normalized === 'title-colophon') {
    return BOOK_SPREADS.find((p) => p.kind === 'title-colophon');
  }
  if (normalized === 'preface') {
    return BOOK_SPREADS.find((p) => p.kind === 'preface');
  }
  if (normalized === 'toc') {
    return BOOK_SPREADS.find((p) => p.kind === 'toc');
  }
  return BOOK_SPREADS.find((p) => p.routeSlug.toLowerCase() === normalized);
}

/**
 * Resolves deep links like 'khutba/1', 'kitab/53', 'hikma/2', 'ghaybiyyat/128', 'page/6'
 */
export function resolveDeepLink(pathname: string): {
  spread: BookSpread;
  highlightSentenceId?: string;
} | null {
  const clean = pathname.replace(/^\/+|\/+$/g, '').toLowerCase();
  if (!clean) return null;

  // Match exact page number
  const pageMatch = clean.match(/^page\/(\d+)$/);
  if (pageMatch) {
    const num = Number(pageMatch[1]);
    const spread = findSpreadByPage(num);
    return spread ? {spread} : null;
  }

  // Match exact entry slug on a sentence (e.g. hikma/2)
  for (const spread of BOOK_SPREADS) {
    for (const sentence of spread.sentences) {
      if (sentence.entrySlug && sentence.entrySlug.toLowerCase() === clean) {
        return {spread, highlightSentenceId: sentence.id};
      }
    }
    if (spread.routeSlug.toLowerCase() === clean) {
      return {spread, highlightSentenceId: spread.sentences[0]?.id};
    }
  }

  return null;
}

export function buildAllGlossaryTerms(): Array<{
  term: string;
  root: string;
  modernSynonym: string;
  pageNumber: number;
  refLabel: string;
  sentenceId: string;
  glossId: string;
}> {
  const list: Array<{
    term: string;
    root: string;
    modernSynonym: string;
    pageNumber: number;
    refLabel: string;
    sentenceId: string;
    glossId: string;
  }> = [];

  for (const spread of BOOK_SPREADS) {
    if (spread.kind !== 'content') continue;
    for (const sentence of spread.sentences) {
      for (const gloss of sentence.wordGlosses) {
        list.push({
          term: gloss.term,
          root: gloss.root,
          modernSynonym: gloss.modernSynonym,
          pageNumber: spread.pageNumber,
          refLabel: sentence.entryLabel || spread.refLabel || `ص ${spread.pageNumber}`,
          sentenceId: sentence.id,
          glossId: gloss.id,
        });
      }
    }
  }
  return list;
}
