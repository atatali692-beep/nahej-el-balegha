import {useMemo, useState} from 'react';
import {Search, X} from 'lucide-react';
import {BOOK_SPREADS, TOTAL_BOOK_PAGES} from '../data/nahjData.ts';
import {toArabicDigits} from '../utils/shareUtils.ts';

interface SearchJumpModalProps {
  isOpen: boolean;
  query: string;
  onQueryChange: (q: string) => void;
  onClose: () => void;
  onSelectResult: (
    pageNumber: number,
    sentenceId?: string,
    glossId?: string,
    label?: string,
  ) => void;
}

function normalizeArabic(input: string): string {
  return input
    .replace(/[\u064B-\u065F\u0670]/g, '') // strip tashkeel for search friendliness
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .trim()
    .toLowerCase();
}

export function SearchJumpModal({
  isOpen,
  query,
  onQueryChange,
  onClose,
  onSelectResult,
}: SearchJumpModalProps) {
  const [pageInput, setPageInput] = useState('');

  const results = useMemo(() => {
    const q = normalizeArabic(query);
    if (!q) return [];

    const matches: Array<{
      id: string;
      pageNumber: number;
      title: string;
      snippet: string;
      kindLabel: string;
      sentenceId?: string;
      glossId?: string;
    }> = [];

    for (const spread of BOOK_SPREADS) {
      if (spread.kind !== 'content') continue;

      if (
        normalizeArabic(spread.title).includes(q) ||
        normalizeArabic(spread.refLabel || '').includes(q)
      ) {
        matches.push({
          id: `spread-${spread.pageNumber}`,
          pageNumber: spread.pageNumber,
          title: spread.title,
          snippet: spread.subtitle || '',
          kindLabel: spread.refLabel || 'صفحة متن',
        });
      }

      for (const s of spread.sentences) {
        if (
          normalizeArabic(s.text).includes(q) ||
          normalizeArabic(s.modernExplanation).includes(q) ||
          normalizeArabic(s.entryLabel || '').includes(q)
        ) {
          matches.push({
            id: `sent-${s.id}`,
            pageNumber: spread.pageNumber,
            title: s.entryLabel || spread.title,
            snippet: s.text.slice(0, 120) + (s.text.length > 120 ? '…' : ''),
            kindLabel: spread.refLabel || `ص ${toArabicDigits(spread.pageNumber)}`,
            sentenceId: s.id,
          });
        }

        for (const g of s.wordGlosses) {
          if (
            normalizeArabic(g.term).includes(q) ||
            normalizeArabic(g.modernSynonym).includes(q) ||
            normalizeArabic(g.meaningInContext).includes(q)
          ) {
            matches.push({
              id: `gloss-${g.id}`,
              pageNumber: spread.pageNumber,
              title: `${g.term} — ${g.modernSynonym}`,
              snippet: g.meaningInContext,
              kindLabel: `معجم الألفاظ · ص ${toArabicDigits(spread.pageNumber)}`,
              sentenceId: s.id,
              glossId: g.id,
            });
          }
        }
      }
    }

    return matches.slice(0, 30);
  }, [query]);

  if (!isOpen) return null;

  const handlePageJump = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(
      pageInput
        .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
        .trim(),
    );
    if (Number.isFinite(num) && num >= 1 && num <= TOTAL_BOOK_PAGES) {
      onSelectResult(Math.floor(num), undefined, undefined, 'قبل الانتقال');
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/65 backdrop-blur-xs p-4 pt-16 sm:pt-24"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="search-modal-title"
    >
      <div
        className="w-full max-w-xl rounded-lg bg-[#F8F4EC] dark:bg-[#1C1814] border border-[#C5A059]/40 shadow-2xl overflow-hidden text-right"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-[#E4DAC8] dark:border-[#2F2922]">
          <h2
            id="search-modal-title"
            className="font-classical text-2xl font-bold text-[#0E3125] dark:text-[#F4EBDA]"
          >
            البحث والانتقال المباشر
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="p-1.5 rounded text-[#6D604F] dark:text-[#A99E8D] hover:bg-[#EAE1D0] dark:hover:bg-[#2B251E] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          {/* Search input ignoring diacritics */}
          <div className="relative">
            <Search className="w-4 h-4 text-[#736450] dark:text-[#A99E8D] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              autoFocus
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder="ابحث بدون تشكيل: التوحيد، الفتنة، الغيبيات، الملاحم، الطمع، مالك الأشتر…"
              className="w-full pr-10 pl-9 py-2.5 rounded-md bg-white/80 dark:bg-[#14110E] border border-[#DED2BC] dark:border-[#342E26] font-modern text-sm text-[#1E1A16] dark:text-[#F4EBDA] placeholder:text-[#8E8170] focus:outline-none focus:ring-2 focus:ring-[#C5A059]"
            />
            {query.length > 0 && (
              <button
                type="button"
                onClick={() => onQueryChange('')}
                aria-label="مسح عبارة البحث"
                className="absolute left-2.5 top-1/2 -translate-y-1/2 p-1 rounded text-[#736450] dark:text-[#A99E8D] hover:bg-[#EAE1D0] dark:hover:bg-[#2B251E] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Direct jump by custom page number */}
          <form
            onSubmit={handlePageJump}
            className="flex flex-wrap items-center gap-3 pb-4 border-b border-[#E4DAC8] dark:border-[#2F2922] font-modern text-xs"
          >
            <span className="text-[#5C5246] dark:text-[#B8AB98]">
              الانتقال إلى رقم الصفحة (١ — {toArabicDigits(TOTAL_BOOK_PAGES)}):
            </span>
            <input
              type="text"
              inputMode="numeric"
              value={pageInput}
              onChange={(e) => setPageInput(e.target.value)}
              placeholder="مثال: ١٢"
              className="w-24 px-3 py-1.5 rounded bg-white/80 dark:bg-[#14110E] border border-[#DED2BC] dark:border-[#342E26] text-center tabular-nums text-[#1E1A16] dark:text-[#F4EBDA] focus:outline-none focus:ring-2 focus:ring-[#C5A059]"
            />
            <button
              type="submit"
              className="px-4 py-1.5 rounded bg-[#0E3125] text-[#F8F4EC] font-medium hover:bg-[#144434] transition-colors cursor-pointer"
            >
              انتقل
            </button>
          </form>

          {/* Search results */}
          <div className="max-h-72 overflow-y-auto book-scroll divide-y divide-[#E4DAC8] dark:divide-[#2D2821]">
            {query.trim() === '' ? (
              <p className="font-modern text-xs text-[#736450] dark:text-[#A99E8D] text-center py-6">
                اكتب أي كلمة من المتن أو الشرح أو المعجم ليظهر موضعها فوراً — يدعم البحث بدون تشكيل.
              </p>
            ) : results.length === 0 ? (
              <p className="font-modern text-xs text-[#736450] dark:text-[#A99E8D] text-center py-6">
                لم يُعثر على نتائج مطابقة لـ «{query}» داخل العيّنة الحالية.
              </p>
            ) : (
              results.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => {
                    onSelectResult(r.pageNumber, r.sentenceId, r.glossId, 'قبل البحث');
                    onClose();
                  }}
                  className="w-full py-3 px-2 -mx-2 rounded text-right hover:bg-[#C5A059]/12 transition-colors cursor-pointer"
                >
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="font-classical text-lg font-bold text-[#0E3125] dark:text-[#F4EBDA]">
                      {r.title}
                    </span>
                    <span className="font-modern text-[11px] text-[#9A7B3E] dark:text-[#DEC07D] tabular-nums shrink-0">
                      ص {toArabicDigits(r.pageNumber)}
                    </span>
                  </div>
                  <p className="font-modern text-xs text-[#5C5246] dark:text-[#B8AB98] mt-0.5 line-clamp-2">
                    {r.snippet}
                  </p>
                  <p className="font-modern text-[10px] text-[#7A6D5C] dark:text-[#968B7A] mt-1">
                    {r.kindLabel}
                  </p>
                </button>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
