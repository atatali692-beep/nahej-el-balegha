import {useEffect, useRef, type ReactNode, type RefObject} from 'react';
import {AlertCircle, Share2, Volume2} from 'lucide-react';
import type {BookSentence, BookSpread, WordGloss} from '../types/book.ts';
import {ChapterDivider} from './OrnamentSvg.tsx';

interface ClassicalTextPageProps {
  spread: BookSpread;
  fontSizeScale: number;
  showWordUnderlines: boolean;
  activeSentenceId: string | null;
  activeGlossId: string | null;
  audioActiveSentenceId: string | null;
  scrollContainerRef: RefObject<HTMLDivElement | null>;
  scrollRequestToken: number;
  isVisibleOnMobile: boolean;
  onSelectSentence: (sentenceId: string) => void;
  onSelectGloss: (sentenceId: string, gloss: WordGloss) => void;
  onShareSentence: (sentence: BookSentence) => void;
  onPlayFromSentence: (sentenceId: string) => void;
  onOpenErrataForSentence: (sentence: BookSentence) => void;
}

function renderAnnotatedText(
  sentence: BookSentence,
  showUnderlines: boolean,
  activeGlossId: string | null,
  onSelectGloss: (sentenceId: string, gloss: WordGloss) => void,
  registerGlossRef: (glossId: string, el: HTMLButtonElement | null) => void,
): ReactNode[] {
  if (!sentence.wordGlosses.length) {
    return [sentence.text];
  }

  // Build non-overlapping match segments ordered by first occurrence in sentence.text
  const matches: Array<{
    start: number;
    end: number;
    gloss: WordGloss;
  }> = [];

  for (const gloss of sentence.wordGlosses) {
    const idx = sentence.text.indexOf(gloss.match);
    if (idx !== -1) {
      const end = idx + gloss.match.length;
      const overlaps = matches.some(
        (m) => !(end <= m.start || idx >= m.end),
      );
      if (!overlaps) {
        matches.push({start: idx, end, gloss});
      }
    }
  }

  matches.sort((a, b) => a.start - b.start);

  const nodes: ReactNode[] = [];
  let cursor = 0;

  for (const seg of matches) {
    if (seg.start > cursor) {
      nodes.push(sentence.text.slice(cursor, seg.start));
    }
    const isSelected = activeGlossId === seg.gloss.id;
    nodes.push(
      <button
        key={seg.gloss.id}
        ref={(el) => registerGlossRef(seg.gloss.id, el)}
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onSelectGloss(sentence.id, seg.gloss);
        }}
        title={`${seg.gloss.term}: ${seg.gloss.modernSynonym}`}
        className={`inline font-classical text-inherit leading-inherit align-baseline rounded-sm px-0.5 -mx-0.5 cursor-pointer focus:outline-none focus-visible:ring-1 focus-visible:ring-[#C5A059] transition-colors ${
          showUnderlines ? 'gloss-word-underline' : 'hover:bg-[#C5A059]/15'
        } ${
          isSelected
            ? 'is-active bg-[#C5A059]/25 dark:bg-[#C5A059]/28 text-[#0E3125] dark:text-[#F8E7BF]'
            : ''
        }`}
      >
        {sentence.text.slice(seg.start, seg.end)}
      </button>,
    );
    cursor = seg.end;
  }

  if (cursor < sentence.text.length) {
    nodes.push(sentence.text.slice(cursor));
  }

  return nodes;
}

export function ClassicalTextPage({
  spread,
  fontSizeScale,
  showWordUnderlines,
  activeSentenceId,
  activeGlossId,
  audioActiveSentenceId,
  scrollContainerRef,
  scrollRequestToken,
  isVisibleOnMobile,
  onSelectSentence,
  onSelectGloss,
  onShareSentence,
  onPlayFromSentence,
  onOpenErrataForSentence,
}: ClassicalTextPageProps) {
  const sentenceRefs = useRef<Record<string, HTMLElement | null>>({});
  const glossRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  // Scroll strictly inside the right leaf container when a jump/return explicitly requests it
  useEffect(() => {
    if (scrollRequestToken === 0) return;
    if (typeof window !== 'undefined' && window.innerWidth < 1024 && !isVisibleOnMobile) {
      return;
    }
    const raf = window.requestAnimationFrame(() => {
      const container = scrollContainerRef.current;
      const target =
        (activeGlossId ? glossRefs.current[activeGlossId] : null) ||
        (activeSentenceId ? sentenceRefs.current[activeSentenceId] : null);
      if (!container || !target) return;
      const cRect = container.getBoundingClientRect();
      const tRect = target.getBoundingClientRect();
      const deltaTop = tRect.top - cRect.top;
      // Only scroll if outside the comfortable reading band
      if (deltaTop < 36 || deltaTop > cRect.height - 96) {
        container.scrollTo({
          top: Math.max(0, container.scrollTop + deltaTop - Math.min(120, cRect.height * 0.25)),
          behavior: 'smooth',
        });
      }
    });
    return () => window.cancelAnimationFrame(raf);
  }, [scrollRequestToken, activeSentenceId, activeGlossId, isVisibleOnMobile, scrollContainerRef]);
  const scaleClass =
    fontSizeScale >= 1.25
      ? 'text-[2.05rem] sm:text-[2.28rem]'
      : fontSizeScale >= 1.1
        ? 'text-[1.88rem] sm:text-[2.08rem]'
        : fontSizeScale <= 0.92
          ? 'text-[1.52rem] sm:text-[1.68rem]'
          : 'text-[1.70rem] sm:text-[1.88rem]';

  return (
    <div className="flex flex-col py-4 px-4 sm:px-9 text-right">
      {/* Chapter / Sermon Heading */}
      <div className="text-center mb-5">
        <p className="font-modern text-xs sm:text-[13px] font-medium text-[#9A7B3E] dark:text-[#DEC07D]">
          {spread.refLabel}
          {spread.refPage ? ` · ص المرجع ${spread.refPage}` : ''}
        </p>
        <h2 className="font-classical text-[1.75rem] sm:text-[2.1rem] font-bold text-[#0E3125] dark:text-[#F4EBDA] mt-1.5 leading-snug">
          {spread.title}
        </h2>
        {spread.subtitle && (
          <p className="font-modern text-[13px] sm:text-sm text-[#5C5246] dark:text-[#B8AB98] mt-1.5 leading-relaxed max-w-lg mx-auto">
            {spread.subtitle}
          </p>
        )}
        <ChapterDivider className="w-36 mx-auto mt-3" />
      </div>

      {/* Authentic Vocalized Classical Text */}
      <div className="space-y-6">
        {spread.sentences.map((sentence) => {
          const isSentenceActive =
            activeSentenceId === sentence.id ||
            audioActiveSentenceId === sentence.id;
          const isAudioActive = audioActiveSentenceId === sentence.id;

          return (
            <article
              key={sentence.id}
              ref={(el) => {
                sentenceRefs.current[sentence.id] = el;
              }}
              onClick={() => onSelectSentence(sentence.id)}
              className={`group rounded-md px-3 sm:px-4 py-3.5 -mx-2 sm:-mx-3.5 cursor-pointer transition-colors duration-200 ${
                isAudioActive
                  ? 'bg-[#C5A059]/18 dark:bg-[#C5A059]/16 ring-1 ring-[#C5A059]/45'
                  : isSentenceActive
                    ? 'bg-[#EFE7D8]/75 dark:bg-[#24201A] ring-1 ring-[#C5A059]/30'
                    : 'hover:bg-[#EFE7D8]/45 dark:hover:bg-[#211D18]/70'
              }`}
            >
              {/* Entry label for individual sayings */}
              {(sentence.entryLabel || sentence.isComplexMetaphor) && (
                <div className="flex items-center justify-between gap-2 mb-2 font-modern text-xs sm:text-[13px] text-[#736450] dark:text-[#A99E8D]">
                  <span className="font-semibold text-[#0E3125] dark:text-[#DEC07D]">
                    {sentence.entryLabel || 'فقرة تحتاج تأملاً في التركيب'}
                  </span>
                  {sentence.isComplexMetaphor && sentence.entryLabel && (
                    <span>تركيب بلاغي مركّب</span>
                  )}
                </div>
              )}

              {/* Locked vocalized text */}
              <p
                className={`font-classical ${scaleClass} leading-[2.32] text-[#1E1A16] dark:text-[#EFE7D8] text-justify`}
              >
                {renderAnnotatedText(
                  sentence,
                  showWordUnderlines,
                  activeGlossId,
                  onSelectGloss,
                  (glossId, el) => {
                    glossRefs.current[glossId] = el;
                  },
                )}
              </p>

              {/* Calm inline actions for copy/share, listen, errata */}
              <div
                className={`mt-2.5 pt-2 border-t border-[#E4DAC8]/80 dark:border-[#2E2922] flex items-center gap-4 text-[11px] font-modern text-[#6D604F] dark:text-[#A99E8D] transition-opacity ${
                  isSentenceActive
                    ? 'opacity-100'
                    : 'opacity-70 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100'
                }`}
              >
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onShareSentence(sentence);
                  }}
                  className="inline-flex items-center gap-1 hover:text-[#0E3125] dark:hover:text-[#DEC07D] cursor-pointer whitespace-nowrap"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>نسخ ومشاركة</span>
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onPlayFromSentence(sentence.id);
                  }}
                  className="inline-flex items-center gap-1 hover:text-[#0E3125] dark:hover:text-[#DEC07D] cursor-pointer whitespace-nowrap"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>استماع</span>
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenErrataForSentence(sentence);
                  }}
                  className="inline-flex items-center gap-1 mr-auto hover:text-[#8A2424] dark:hover:text-[#E5989B] cursor-pointer whitespace-nowrap"
                >
                  <AlertCircle className="w-3.5 h-3.5" />
                  <span>تصويب</span>
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {/* Subtle hint at bottom of right page */}
      <p className="mt-6 pt-3 border-t border-[#E4DAC8] dark:border-[#2E2922] font-modern text-[11px] text-[#7A6D5C] dark:text-[#968B7A] flex items-center justify-between gap-2">
        <span>المتن الأصلي المقفل · المس الكلمة أو الجملة للشرح</span>
        {spread.integrityCode && (
          <span className="tabular-nums opacity-75">
            رمز التوثيق {spread.integrityCode}
          </span>
        )}
      </p>
    </div>
  );
}
