import {BOOK_SPREADS, TOTAL_BOOK_PAGES} from '../src/data/nahjData.ts';
import {MASTER_CATALOG, resolveCatalogPageNumber} from '../src/data/masterCatalog.ts';

let errors = 0;
const slugs = new Set<string>();
const sentenceIds = new Set<string>();
const glossIds = new Set<string>();
const uniqueEntriesBySection = {
  khutba: new Set<number>(),
  kitab: new Set<number>(),
  hikma: new Set<number>(),
  ghaybiyyat: new Set<number>(),
};

for (let i = 0; i < BOOK_SPREADS.length; i++) {
  const sp = BOOK_SPREADS[i];

  if (sp.pageNumber !== i + 1) {
    console.error(`PAGE_ORDER_ERROR: expected ${i + 1}, got ${sp.pageNumber} (${sp.routeSlug})`);
    errors++;
  }

  if (slugs.has(sp.routeSlug)) {
    console.error(`DUP_SLUG: ${sp.routeSlug}`);
    errors++;
  }
  slugs.add(sp.routeSlug);

  if (sp.section in uniqueEntriesBySection && typeof sp.refNumber === 'number') {
    uniqueEntriesBySection[sp.section as keyof typeof uniqueEntriesBySection].add(sp.refNumber);
  }

  for (const s of sp.sentences) {
    if (sentenceIds.has(s.id)) {
      console.error(`DUP_SENTENCE_ID: ${s.id} (page ${sp.pageNumber})`);
      errors++;
    }
    sentenceIds.add(s.id);

    if (s.entryRefNum && sp.section in uniqueEntriesBySection) {
      uniqueEntriesBySection[sp.section as keyof typeof uniqueEntriesBySection].add(s.entryRefNum);
    }

    for (const w of s.wordGlosses) {
      if (glossIds.has(w.id)) {
        console.error(`DUP_GLOSS_ID: ${w.id} (sentence ${s.id})`);
        errors++;
      }
      glossIds.add(w.id);

      if (!s.text.includes(w.match)) {
        console.error(
          `GLOSS_MISMATCH: page ${sp.pageNumber} | ${s.id} | ${w.id} | missing ${JSON.stringify(w.match)}`,
        );
        errors++;
      }
    }
  }
}

const brokenCatalogSlugs: string[] = [];
for (const unit of MASTER_CATALOG) {
  for (const entry of unit.liveEntries || []) {
    if (!resolveCatalogPageNumber(entry.slug)) {
      brokenCatalogSlugs.push(entry.slug);
      errors++;
    }
  }
}

const summary = {
  TOTAL_BOOK_PAGES,
  SEQUENTIAL_OK: errors === 0 || BOOK_SPREADS.every((s, idx) => s.pageNumber === idx + 1),
  KHUTBA_SPREADS: BOOK_SPREADS.filter((s) => s.section === 'khutba').length,
  KITAB_SPREADS: BOOK_SPREADS.filter((s) => s.section === 'kitab').length,
  HIKMA_SPREADS: BOOK_SPREADS.filter((s) => s.section === 'hikma').length,
  GHAYBIYYAT_SPREADS: BOOK_SPREADS.filter((s) => s.section === 'ghaybiyyat').length,
  UNIQUE_KHUTBAS: uniqueEntriesBySection.khutba.size,
  UNIQUE_KITABS: uniqueEntriesBySection.kitab.size,
  UNIQUE_HIKMAS: uniqueEntriesBySection.hikma.size,
  UNIQUE_GHAYBIYYAT: uniqueEntriesBySection.ghaybiyyat.size,
  TOTAL_SENTENCES: sentenceIds.size,
  TOTAL_GLOSSES: glossIds.size,
  BROKEN_CATALOG_SLUGS: brokenCatalogSlugs,
  ERRORS: errors,
};

console.log(JSON.stringify(summary, null, 2));

if (errors > 0) {
  process.exit(1);
}
