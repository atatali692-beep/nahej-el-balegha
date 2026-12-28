import {useEffect, useRef, useState, type RefObject} from 'react';
import {ArrowRight, ChevronDown, ChevronUp, Volume2} from 'lucide-react';
import type {BookSentence, BookSpread, WordGloss} from '../types/book.ts';

interface CommentaryPageProps {
  spread: BookSpread;
  fontSizeScale: number;
  activeSentenceId: string | null;
  activeGlossId: string | null;
  audioActiveSentenceId: string | null;
  scrollContainerRef: RefObject<HTMLDivElement | null>;
  isVisibleOnMobile: boolean;
  onSelectSentence: (sentenceId: string) => void;
  onSelectGloss: (sentenceId: string, gloss: WordGloss) => void;
  onPlayCommentary: (sentenceId: string) => void;
  onReturnToText?: (sentenceId: string, glossId?: string) => void;
}

export function CommentaryPage({
  spread,
  fontSizeScale,
  activeSentenceId,
  activeGlossId,
  audioActiveSentenceId,
  scrollContainerRef,
  isVisibleOnMobile,
  onSelectSentence,
  onSelectGloss,
  onPlayCommentary,
  onReturnToText,
}: CommentaryPageProps) {
  const [expandedNotes, setExpandedNotes] = useState<Record<string, boolean>>({});
  const itemRefs = useRef<Record<string, HTMLDivElement | null>>({});

  // Smoothly scroll the corresponding commentary block strictly inside the left leaf container
  useEffect(() => {
    const targetId = activeGlossId || activeSentenceId;
    if (!targetId) return;
    if (typeof window !== 'undefined' && window.innerWidth < 1024 && !isVisibleOnMobile) {
      return;
    }
    const raf = window.requestAnimationFrame(() => {
      const container = scrollContainerRef.current;
      const target = itemRefs.current[targetId];
      if (!container || !target) return;
      const cRect = container.getBoundingClientRect();
      if (cRect.height === 0) return;
      const tRect = target.getBoundingClientRect();
      const deltaTop = tRect.top - cRect.top;
      if (deltaTop < 24 || deltaTop > cRect.height - 96) {
        container.scrollTo({
          top: Math.max(0, container.scrollTop + deltaTop - Math.min(96, cRect.height * 0.2)),
          behavior: 'smooth',
        });
      }
    });
    return () => window.cancelAnimationFrame(raf);
  }, [activeSentenceId, activeGlossId, isVisibleOnMobile, scrollContainerRef]);

  const toggleNote = (id: string) => {
    setExpandedNotes((prev) => ({...prev, [id]: !prev[id]}));
  };

  const bodyScaleClass =
    fontSizeScale >= 1.25
      ? 'text-[1.22rem] sm:text-[1.30rem]'
      : fontSizeScale >= 1.1
        ? 'text-[1.14rem] sm:text-[1.20rem]'
        : fontSizeScale <= 0.92
          ? 'text-[0.98rem] sm:text-[1.02rem]'
          : 'text-[1.06rem] sm:text-[1.12rem]';

  return (
    <div className="flex flex-col py-4 px-4 sm:px-9 text-right">
      {/* Left page quiet editorial header */}
      <div className="flex items-baseline justify-between gap-2 pb-2.5 mb-4 border-b border-[#D6CEBE] dark:border-[#322C24]">
        <div>
          <p className="font-modern text-xs sm:text-[13px] font-medium text-[#9A7B3E] dark:text-[#DEC07D]">
            الشرح المعاصر ومعجم الألفاظ
          </p>
          <h3 className="font-modern text-base sm:text-lg font-semibold text-[#1E1A16] dark:text-[#F4EBDA] mt-0.5">
            مُقابل المتن في الصفحة اليمنى
          </h3>
        </div>
        <span className="font-modern text-xs text-[#736450] dark:text-[#A99E8D] shrink-0">
          لغة مبسّطة
        </span>
      </div>

      {/* Synchronized commentary items */}
      <div className="space-y-6 divide-y divide-[#E4DAC8] dark:divide-[#2E2922]">
        {spread.sentences.map((sentence: BookSentence, index: number) => {
          const isSentenceActive =
            activeSentenceId === sentence.id ||
            audioActiveSentenceId === sentence.id;
          const isNoteOpen = Boolean(expandedNotes[sentence.id]);

          return (
            <div
              key={sentence.id}
              ref={(el) => {
                itemRefs.current[sentence.id] = el;
              }}
              onClick={() => onSelectSentence(sentence.id)}
              className={`pt-5 first:pt-0 rounded-md transition-colors duration-200 cursor-pointer ${
                isSentenceActive
                  ? 'bg-[#EFE7D8]/65 dark:bg-[#231F1A] px-3 sm:px-4 py-3 -mx-2 sm:-mx-3.5 ring-1 ring-[#C5A059]/30'
                  : 'px-1 -mx-1'
              }`}
            >
              {/* Sentence header */}
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <span className="font-modern text-sm font-semibold text-[#0E3125] dark:text-[#DEC07D]">
                  {sentence.entryLabel
                    ? `شرح ${sentence.entryLabel}`
                    : `الفقرة ${index === 0 ? 'الأولى' : index === 1 ? 'الثانية' : 'الثالثة'}`}
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onPlayCommentary(sentence.id);
                  }}
                  className="inline-flex items-center gap-1.5 font-modern text-xs text-[#6D604F] dark:text-[#A99E8D] hover:text-[#0E3125] dark:hover:text-[#DEC07D] cursor-pointer"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>اسمع الشرح</span>
                </button>
              </div>

              {/* Coherent modern Arabic paraphrase */}
              <p className={`font-modern ${bodyScaleClass} leading-[1.95] text-[#26201A] dark:text-[#EAE2D3]`}>
                {sentence.modernExplanation}
              </p>

              {/* Complex metaphor editorial clarification (solving multi-word hard sentences) */}
              {sentence.isComplexMetaphor && sentence.metaphorNote && (
                <div className="mt-3.5 p-3.5 rounded bg-[#F1E8D7]/85 dark:bg-[#29231B] border border-[#C5A059]/35 font-modern text-sm leading-[1.85] text-[#433729] dark:text-[#E2D6C2]">
                  <span className="font-semibold text-[#8A6B2F] dark:text-[#DEC07D]">
                    تنبيه لفهم الجملة كاملةً:{' '}
                  </span>
                  {sentence.metaphorNote}
                </div>
              )}

              {/* Individual archaic words glossary table */}
              {sentence.wordGlosses.length > 0 && (
                <div className="mt-4">
                  <p className="font-modern text-xs font-medium text-[#736450] dark:text-[#A99E8D] mb-2">
                    معجم الألفاظ في هذه الفقرة
                  </p>
                  <dl className="divide-y divide-[#EAE1D0] dark:divide-[#2D2821] border-t border-[#EAE1D0] dark:border-[#2D2821]">
                    {sentence.wordGlosses.map((gloss) => {
                      const isGlossActive = activeGlossId === gloss.id;
                      return (
                        <div
                          key={gloss.id}
                          ref={(el) => {
                            itemRefs.current[gloss.id] = el;
                          }}
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectGloss(sentence.id, gloss);
                          }}
                          className={`py-3 px-2 -mx-2 rounded transition-colors cursor-pointer ${
                            isGlossActive
                              ? 'bg-[#C5A059]/22 dark:bg-[#C5A059]/20'
                              : 'hover:bg-[#C5A059]/10'
                          }`}
                        >
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <dt className="font-classical text-lg sm:text-[1.24rem] font-bold text-[#0E3125] dark:text-[#F4EBDA]">
                              {gloss.term}
                              <span className="font-modern text-xs font-normal text-[#7A6D5C] dark:text-[#A99E8D] mr-2">
                                الجذر: ({gloss.root})
                              </span>
                            </dt>
                            <span className="font-modern text-xs sm:text-[13px] font-medium text-[#8A6B2F] dark:text-[#DEC07D]">
                              {gloss.modernSynonym}
                            </span>
                          </div>
                          <dd className="font-modern text-sm leading-[1.8] text-[#494035] dark:text-[#D7CEBF] mt-1">
                            {gloss.meaningInContext}
                          </dd>
                          {isGlossActive && onReturnToText && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onReturnToText(sentence.id, gloss.id);
                              }}
                              className="lg:hidden mt-2 inline-flex items-center gap-1 text-xs font-modern font-semibold text-[#0E3125] dark:text-[#DEC07D] hover:underline cursor-pointer"
                            >
                              <ArrowRight className="w-3.5 h-3.5" />
                              <span>رجوع للكلمة في المتن</span>
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </dl>
                </div>
              )}

              {/* Optional expandable rhetorical/historical note */}
              {sentence.rhetoricalNote && (
                <div className="mt-3.5">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleNote(sentence.id);
                    }}
                    className="inline-flex items-center gap-1.5 font-modern text-xs sm:text-[13px] font-medium text-[#6D604F] dark:text-[#B8AB98] hover:text-[#0E3125] dark:hover:text-[#DEC07D] cursor-pointer"
                  >
                    {isNoteOpen ? (
                      <ChevronUp className="w-4 h-4" />
                    ) : (
                      <ChevronDown className="w-4 h-4" />
                    )}
                    <span>اللطيفة البلاغية وسياق المعنى</span>
                  </button>
                  {isNoteOpen && (
                    <p className="mt-2 font-modern text-sm leading-[1.85] text-[#494035] dark:text-[#D7CEBF] pb-1">
                      {sentence.rhetoricalNote}
                    </p>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
