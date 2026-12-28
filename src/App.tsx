import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Moon,
  RotateCcw,
  Search,
  Share2,
  Sun,
  Underline,
  Volume2,
  WifiOff,
  X,
} from 'lucide-react';
import {AudioRibbon} from './components/AudioRibbon.tsx';
import {BookCover3D} from './components/BookCover3D.tsx';
import {ClassicalTextPage} from './components/ClassicalTextPage.tsx';
import {CommentaryPage} from './components/CommentaryPage.tsx';
import {ErrataModal} from './components/ErrataModal.tsx';
import {
  FrontAndBackLeftPage,
  FrontAndBackRightPage,
} from './components/FrontAndBackSpreads.tsx';
import {MasterCatalogModal} from './components/MasterCatalogModal.tsx';
import {PageCornerFlourish} from './components/OrnamentSvg.tsx';
import {PWAInstallButton} from './components/PWAInstallButton.tsx';
import {SearchJumpModal} from './components/SearchJumpModal.tsx';
import {ShareModal} from './components/ShareModal.tsx';
import {
  BOOK_SPREADS,
  TOTAL_BOOK_PAGES,
  findSpreadByPage,
  resolveDeepLink,
} from './data/nahjData.ts';
import {useBookAudio} from './hooks/useBookAudio.ts';
import {useOnlineStatus} from './hooks/useOnlineStatus.ts';
import type {
  BookSentence,
  BookSpread,
  ErrataReport,
  ReaderPreferences,
  WordGloss,
} from './types/book.ts';
import {toArabicDigits} from './utils/shareUtils.ts';

const PREFS_KEY = 'nahj_balagha_prefs_v1';
const ERRATA_KEY = 'nahj_balagha_errata_v1';

const DEFAULT_PREFS: ReaderPreferences = {
  fontSizeScale: 1,
  showWordUnderlines: true,
  nightMode: false,
  bookmarkPage: null,
  lastVisitedPage: 1,
  audioRate: 1,
};

function loadPrefs(): ReaderPreferences {
  if (typeof window === 'undefined') return DEFAULT_PREFS;
  try {
    const raw = window.localStorage.getItem(PREFS_KEY);
    if (!raw) return DEFAULT_PREFS;
    return {...DEFAULT_PREFS, ...(JSON.parse(raw) as Partial<ReaderPreferences>)};
  } catch {
    return DEFAULT_PREFS;
  }
}

function loadErrata(): ErrataReport[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(ERRATA_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ErrataReport[]) : [];
  } catch {
    return [];
  }
}

export default function App() {
  const initialDeepLink = useMemo(() => {
    if (typeof window === 'undefined') return null;
    return resolveDeepLink(window.location.pathname);
  }, []);

  const [prefs, setPrefs] = useState<ReaderPreferences>(loadPrefs);
  const [savedErrata, setSavedErrata] = useState<ErrataReport[]>(loadErrata);
  const [isBookOpen, setIsBookOpen] = useState<boolean>(Boolean(initialDeepLink));
  const [currentPage, setCurrentPage] = useState<number>(
    initialDeepLink ? initialDeepLink.spread.pageNumber : 1,
  );
  const [mobilePageSide, setMobilePageSide] = useState<'right' | 'left'>('right');
  const [activeSentenceId, setActiveSentenceId] = useState<string | null>(
    initialDeepLink?.highlightSentenceId || null,
  );
  const [activeGlossId, setActiveGlossId] = useState<string | null>(null);
  const [spreadKey, setSpreadKey] = useState(0);
  const [turnDirection, setTurnDirection] = useState<'next' | 'prev'>('next');

  // Modals & transient controls
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isCatalogOpen, setIsCatalogOpen] = useState(false);
  const [shareState, setShareState] = useState<{
    open: boolean;
    spread: BookSpread;
    sentence?: BookSentence;
  } | null>(null);
  const [errataState, setErrataState] = useState<{
    open: boolean;
    spread: BookSpread;
    sentence?: BookSentence;
  } | null>(null);
  const [audioRibbonOpen, setAudioRibbonOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [scrollRequestToken, setScrollRequestToken] = useState(0);

  // Return stack so jumping from Search, TOC, Catalog, or Glossary always has a one-tap return
  const [returnStack, setReturnStack] = useState<
    Array<{
      page: number;
      side: 'right' | 'left';
      sentenceId: string | null;
      glossId: string | null;
      scrollRight: number;
      scrollLeft: number;
      label: string;
    }>
  >([]);

  const rightScrollRef = useRef<HTMLDivElement | null>(null);
  const leftScrollRef = useRef<HTMLDivElement | null>(null);
  const savedSideScrollRef = useRef<{right: number; left: number}>({
    right: 0,
    left: 0,
  });
  const pendingRestoreScrollRef = useRef<{
    right?: number;
    left?: number;
  } | null>(null);
  const isPoppingHistoryRef = useRef(false);
  const hasSeededHistoryRef = useRef(false);
  const touchGestureRef = useRef<{
    startX: number;
    startY: number;
    multiTouch: boolean;
    startScale: number;
    startedInteractive: boolean;
  } | null>(null);

  const isOnline = useOnlineStatus();

  const currentSpread: BookSpread = useMemo(
    () => findSpreadByPage(currentPage) || BOOK_SPREADS[0],
    [currentPage],
  );

  const audio = useBookAudio(currentSpread.sentences, prefs.audioRate);

  // Persist preferences
  useEffect(() => {
    try {
      window.localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
    } catch {
      // ignore storage quota errors
    }
  }, [prefs]);

  // Sync Tailwind v4 class-based dark mode on <html>
  useEffect(() => {
    if (prefs.nightMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [prefs.nightMode]);

  // Seed initial history entry once and support phone/browser Back button cleanly
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!hasSeededHistoryRef.current) {
      hasSeededHistoryRef.current = true;
      window.history.replaceState(
        {
          nahj: true,
          isBookOpen,
          page: currentPage,
          side: mobilePageSide,
          sentenceId: activeSentenceId,
          glossId: activeGlossId,
          scrollRight: 0,
          scrollLeft: 0,
        },
        '',
        isBookOpen ? `/${currentSpread.routeSlug}` : '/',
      );
    }

    const onPopState = (e: PopStateEvent) => {
      const state = e.state as
        | {
            nahj?: boolean;
            isBookOpen?: boolean;
            page?: number;
            side?: 'right' | 'left';
            sentenceId?: string | null;
            glossId?: string | null;
            scrollRight?: number;
            scrollLeft?: number;
          }
        | null;
      if (!state || !state.nahj) return;
      isPoppingHistoryRef.current = true;
      audio.stop();
      setIsSearchOpen(false);
      setIsCatalogOpen(false);
      setShareState(null);
      setErrataState(null);
      if (!state.isBookOpen) {
        setIsBookOpen(false);
        return;
      }
      const nextPage = Math.max(1, Math.min(TOTAL_BOOK_PAGES, state.page || 1));
      setTurnDirection(nextPage >= currentPage ? 'next' : 'prev');
      setIsBookOpen(true);
      setCurrentPage(nextPage);
      setMobilePageSide(state.side || 'right');
      setActiveSentenceId(state.sentenceId ?? null);
      setActiveGlossId(state.glossId ?? null);
      pendingRestoreScrollRef.current = {
        right: typeof state.scrollRight === 'number' ? state.scrollRight : 0,
        left: typeof state.scrollLeft === 'number' ? state.scrollLeft : 0,
      };
      if (state.page !== currentPage) {
        setSpreadKey((k) => k + 1);
      }
      if (state.sentenceId || state.glossId) {
        setScrollRequestToken((t) => t + 1);
      }
    };

    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [
    isBookOpen,
    currentPage,
    mobilePageSide,
    activeSentenceId,
    activeGlossId,
    currentSpread.routeSlug,
    audio,
  ]);

  // Keep URL synced for sharing without creating duplicate history entries on popstate
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (isPoppingHistoryRef.current) {
      isPoppingHistoryRef.current = false;
      return;
    }
    const targetPath = isBookOpen ? `/${currentSpread.routeSlug}` : '/';
    if (window.location.pathname !== targetPath) {
      window.history.replaceState(
        {
          nahj: true,
          isBookOpen,
          page: currentPage,
          side: mobilePageSide,
          sentenceId: activeSentenceId,
          glossId: activeGlossId,
          scrollRight: rightScrollRef.current?.scrollTop ?? 0,
          scrollLeft: leftScrollRef.current?.scrollTop ?? 0,
        },
        '',
        targetPath,
      );
    }
  }, [isBookOpen, currentSpread, currentPage, mobilePageSide, activeSentenceId, activeGlossId]);

  // Restore saved leaf scroll positions after page change or return navigation
  useEffect(() => {
    const pending = pendingRestoreScrollRef.current;
    if (!pending) return;
    pendingRestoreScrollRef.current = null;
    const raf = window.requestAnimationFrame(() => {
      if (typeof pending.right === 'number' && rightScrollRef.current) {
        rightScrollRef.current.scrollTop = pending.right;
      }
      if (typeof pending.left === 'number' && leftScrollRef.current) {
        leftScrollRef.current.scrollTop = pending.left;
      }
    });
    return () => window.cancelAnimationFrame(raf);
  }, [spreadKey, mobilePageSide]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2400);
  }, []);

  const pushHistorySnapshot = useCallback(
    (
      nextOpen: boolean,
      nextPage: number,
      nextSide: 'right' | 'left',
      nextSentenceId: string | null,
      nextGlossId: string | null,
    ) => {
      if (typeof window === 'undefined') return;
      const spreadObj = findSpreadByPage(nextPage) || BOOK_SPREADS[0];
      const nextUrl = nextOpen ? `/${spreadObj.routeSlug}` : '/';
      // Update current entry scrollTop before pushing so Back restores exact scroll
      const curState = window.history.state as Record<string, unknown> | null;
      if (curState && curState.nahj) {
        window.history.replaceState(
          {
            ...curState,
            scrollRight: rightScrollRef.current?.scrollTop ?? 0,
            scrollLeft: leftScrollRef.current?.scrollTop ?? 0,
          },
          '',
          window.location.pathname,
        );
      }
      window.history.pushState(
        {
          nahj: true,
          isBookOpen: nextOpen,
          page: nextPage,
          side: nextSide,
          sentenceId: nextSentenceId,
          glossId: nextGlossId,
          scrollRight: 0,
          scrollLeft: 0,
        },
        '',
        nextUrl,
      );
    },
    [],
  );

  const goToPage = useCallback(
    (
      pageNum: number,
      highlightSentenceId?: string,
      glossId?: string,
      originLabel?: string,
    ) => {
      const clamped = Math.max(1, Math.min(TOTAL_BOOK_PAGES, pageNum));
      const samePage = isBookOpen && clamped === currentPage;

      // Save return point whenever jumping via Search, TOC, Catalog, Glossary Index, or quick nav
      if (originLabel && isBookOpen && (!samePage || mobilePageSide !== 'right')) {
        setReturnStack((prev) => [
          ...prev.slice(-7),
          {
            page: currentPage,
            side: mobilePageSide,
            sentenceId: activeSentenceId,
            glossId: activeGlossId,
            scrollRight: rightScrollRef.current?.scrollTop ?? 0,
            scrollLeft: leftScrollRef.current?.scrollTop ?? 0,
            label: originLabel,
          },
        ]);
      }

      if (!samePage) {
        audio.stop();
        setTurnDirection(clamped >= currentPage ? 'next' : 'prev');
        pendingRestoreScrollRef.current = {right: 0, left: 0};
        setSpreadKey((k) => k + 1);
      }

      pushHistorySnapshot(
        true,
        clamped,
        'right',
        highlightSentenceId || null,
        glossId || null,
      );
      setIsBookOpen(true);
      setCurrentPage(clamped);
      setMobilePageSide('right');
      setActiveSentenceId(highlightSentenceId || null);
      setActiveGlossId(glossId || null);
      if (highlightSentenceId || glossId) {
        setScrollRequestToken((t) => t + 1);
      }
      setPrefs((p) => ({...p, lastVisitedPage: clamped}));
    },
    [
      audio,
      isBookOpen,
      currentPage,
      mobilePageSide,
      activeSentenceId,
      activeGlossId,
      pushHistorySnapshot,
    ],
  );

  const handleReturnPrevious = useCallback(() => {
    setReturnStack((prev) => {
      if (prev.length === 0) return prev;
      const last = prev[prev.length - 1];
      audio.stop();
      const samePage = last.page === currentPage;
      setTurnDirection(last.page >= currentPage ? 'next' : 'prev');
      setIsBookOpen(true);
      setCurrentPage(last.page);
      setMobilePageSide(last.side);
      setActiveSentenceId(last.sentenceId);
      setActiveGlossId(last.glossId);
      pendingRestoreScrollRef.current = {
        right: last.scrollRight,
        left: last.scrollLeft,
      };
      if (!samePage) {
        setSpreadKey((k) => k + 1);
      }
      if (last.sentenceId || last.glossId) {
        setScrollRequestToken((t) => t + 1);
      }
      return prev.slice(0, -1);
    });
  }, [audio, currentPage]);

  const handleCloseToCover = useCallback(() => {
    audio.stop();
    setAudioRibbonOpen(false);
    setReturnStack([]);
    pushHistorySnapshot(false, currentPage, 'right', null, null);
    setIsBookOpen(false);
  }, [audio, currentPage, pushHistorySnapshot]);

  const handleToggleBookmark = () => {
    if (prefs.bookmarkPage === currentPage) {
      setPrefs((p) => ({...p, bookmarkPage: null}));
      showToast('أُزيلت علامة الكتاب الحريرية');
    } else {
      setPrefs((p) => ({...p, bookmarkPage: currentPage}));
      showToast(`وُضعت علامة القراءة عند الصفحة ${toArabicDigits(currentPage)}`);
    }
  };

  const handleFontDelta = (delta: number) => {
    setPrefs((p) => ({
      ...p,
      fontSizeScale: Number(
        Math.max(0.9, Math.min(1.3, p.fontSizeScale + delta)).toFixed(2),
      ),
    }));
  };

  const handleSelectSentence = (sentenceId: string) => {
    setActiveSentenceId(sentenceId);
    setActiveGlossId(null);
  };

  const handleSelectGloss = (sentenceId: string, gloss: WordGloss) => {
    setActiveSentenceId(sentenceId);
    setActiveGlossId(gloss.id);
    // On narrow mobile screens, flip cleanly to commentary while keeping history & exact scroll on right leaf
    if (window.innerWidth < 1024 && mobilePageSide !== 'left') {
      savedSideScrollRef.current.right = rightScrollRef.current?.scrollTop ?? 0;
      pushHistorySnapshot(true, currentPage, 'left', sentenceId, gloss.id);
      setMobilePageSide('left');
    }
  };

  const handleReturnToTextWord = (sentenceId: string, glossId?: string) => {
    savedSideScrollRef.current.left = leftScrollRef.current?.scrollTop ?? 0;
    setActiveSentenceId(sentenceId);
    if (glossId) setActiveGlossId(glossId);
    pendingRestoreScrollRef.current = {right: savedSideScrollRef.current.right};
    setMobilePageSide('right');
    setScrollRequestToken((t) => t + 1);
  };

  const handleToggleMobilePageSide = () => {
    if (mobilePageSide === 'right') {
      savedSideScrollRef.current.right = rightScrollRef.current?.scrollTop ?? 0;
      pendingRestoreScrollRef.current = {left: savedSideScrollRef.current.left};
      setMobilePageSide('left');
    } else {
      savedSideScrollRef.current.left = leftScrollRef.current?.scrollTop ?? 0;
      pendingRestoreScrollRef.current = {right: savedSideScrollRef.current.right};
      setMobilePageSide('right');
    }
  };

  const handlePlayFromSentence = (sentenceId: string) => {
    setAudioRibbonOpen(true);
    setActiveSentenceId(sentenceId);
    audio.play('classical', sentenceId);
  };

  const handlePlayCommentary = (sentenceId: string) => {
    setAudioRibbonOpen(true);
    setActiveSentenceId(sentenceId);
    audio.play('commentary', sentenceId);
  };

  const handleErrataSubmitted = (report: ErrataReport) => {
    setSavedErrata((prev) => {
      const next = [report, ...prev];
      try {
        window.localStorage.setItem(ERRATA_KEY, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  // Keyboard page turning (Arabic RTL: ArrowLeft moves forward, ArrowRight moves back)
  useEffect(() => {
    if (!isBookOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (isSearchOpen || isCatalogOpen || shareState?.open || errataState?.open) {
        if (e.key === 'Escape') {
          setIsSearchOpen(false);
          setIsCatalogOpen(false);
          setShareState(null);
          setErrataState(null);
        }
        return;
      }
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (e.key === 'ArrowLeft' && currentPage < TOTAL_BOOK_PAGES) {
        goToPage(currentPage + 1);
      } else if (e.key === 'ArrowRight' && currentPage > 1) {
        goToPage(currentPage - 1);
      } else if (e.key === 'Escape') {
        if (window.innerWidth < 1024 && mobilePageSide === 'left') {
          setMobilePageSide('right');
        } else {
          setActiveGlossId(null);
          setActiveSentenceId(null);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    isBookOpen,
    currentPage,
    goToPage,
    isSearchOpen,
    isCatalogOpen,
    shareState,
    errataState,
    mobilePageSide,
  ]);

  // Pinch-zoom, pan & vertical-scroll safe mobile swipe handlers:
  // NEVER turn pages or kick the user back while zooming, panning, or scrolling vertically!
  const getViewportScale = () =>
    typeof window !== 'undefined' ? window.visualViewport?.scale ?? 1 : 1;

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length !== 1 || getViewportScale() > 1.03) {
      touchGestureRef.current = {
        startX: 0,
        startY: 0,
        multiTouch: true,
        startScale: getViewportScale(),
        startedInteractive: true,
      };
      return;
    }
    const target = e.target as HTMLElement | null;
    const startedInteractive = Boolean(
      target?.closest('button, a, input, textarea, select'),
    );
    touchGestureRef.current = {
      startX: e.touches[0].clientX,
      startY: e.touches[0].clientY,
      multiTouch: false,
      startScale: getViewportScale(),
      startedInteractive,
    };
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!touchGestureRef.current) return;
    if (e.touches.length > 1 || getViewportScale() > 1.03) {
      touchGestureRef.current.multiTouch = true;
    }
  };

  const handleTouchCancel = () => {
    touchGestureRef.current = null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const gesture = touchGestureRef.current;
    touchGestureRef.current = null;
    if (!gesture || gesture.multiTouch || gesture.startedInteractive) return;
    // If zoomed in at start or end of gesture, horizontal drag is panning — never turn page
    if (gesture.startScale > 1.03 || getViewportScale() > 1.03) return;
    // On desktop two-page view, ignore touch swipe page turns
    if (typeof window !== 'undefined' && window.innerWidth >= 1024) return;
    // When reading a word explanation on the left commentary leaf, disable page-exit swipes completely
    // so horizontal reading/scrolling never throws the reader back to another page.
    if (mobilePageSide === 'left') return;

    const touch = e.changedTouches[0];
    if (!touch) return;
    const dx = touch.clientX - gesture.startX;
    const dy = touch.clientY - gesture.startY;
    // Require a deliberate, strongly horizontal swipe
    if (Math.abs(dx) < 105 || Math.abs(dx) < Math.abs(dy) * 2.2) return;

    // In RTL on the right text page: swiping right advances, swiping left goes back
    if (dx > 105 && currentPage < TOTAL_BOOK_PAGES) {
      goToPage(currentPage + 1);
    } else if (dx < -105 && currentPage > 1) {
      goToPage(currentPage - 1);
    }
  };

  if (!isBookOpen) {
    return (
      <BookCover3D
        bookmarkPage={prefs.bookmarkPage}
        onOpenBook={(targetPage) => goToPage(targetPage)}
      />
    );
  }

  const isBookmarkedHere = prefs.bookmarkPage === currentPage;
  const isContentSpread = currentSpread.kind === 'content';
  const showFullBleedRight = currentSpread.kind === 'half-title';

  return (
    <div className="h-[100dvh] w-full relative flex flex-col bg-[#081611] text-[#1E1A16] dark:text-[#EAE2D3] overflow-hidden">
      {/* Slim Single Top Bar (44px) — keeps maximum screen real estate for the actual book */}
      <header className="relative z-30 shrink-0 h-11 flex items-center justify-between gap-2 px-2.5 sm:px-5 border-b border-[#C5A059]/25 bg-[#0A1D16] text-[#F4EBDA]">
        {/* Right: Book Title (returns to cover) */}
        <button
          type="button"
          onClick={handleCloseToCover}
          className="font-classical text-lg sm:text-xl font-bold text-[#DEC07D] hover:text-[#F4E3B6] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          نَهْجُ الْبَلَاغَةِ
        </button>

        {/* Desktop quick links */}
        <nav className="hidden lg:flex items-center gap-5 text-xs font-modern font-medium text-[#D6CCB9]">
          <button
            type="button"
            onClick={handleCloseToCover}
            className="hover:text-[#DEC07D] transition-colors whitespace-nowrap cursor-pointer"
          >
            الغلاف
          </button>
          <button
            type="button"
            onClick={() => goToPage(4, undefined, undefined, 'موضع القراءة')}
            className={`hover:text-[#DEC07D] transition-colors whitespace-nowrap cursor-pointer ${
              currentPage === 4 ? 'text-[#DEC07D]' : ''
            }`}
          >
            المقدّمة
          </button>
          <button
            type="button"
            onClick={() => goToPage(5, undefined, undefined, 'موضع القراءة')}
            className={`hover:text-[#DEC07D] transition-colors whitespace-nowrap cursor-pointer ${
              currentPage === 5 ? 'text-[#DEC07D]' : ''
            }`}
          >
            الفهرس
          </button>
          <button
            type="button"
            onClick={() => {
              const firstGhaybPage =
                BOOK_SPREADS.find((s) => s.section === 'ghaybiyyat')?.pageNumber || 16;
              goToPage(firstGhaybPage, undefined, undefined, 'موضع القراءة');
            }}
            className={`hover:text-[#DEC07D] transition-colors whitespace-nowrap cursor-pointer ${
              currentSpread.section === 'ghaybiyyat' ? 'text-[#DEC07D]' : ''
            }`}
          >
            الغيبيات
          </button>
          <button
            type="button"
            onClick={() => setIsCatalogOpen(true)}
            className="hover:text-[#DEC07D] transition-colors whitespace-nowrap cursor-pointer"
          >
            الخارطة
          </button>
        </nav>

        {/* Left: Compact book controls (single crisp row, no second toolbar eating phone height) */}
        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => goToPage(5, undefined, undefined, 'موضع القراءة')}
            aria-label="فهرس الكتاب"
            title="فهرس الكتاب"
            className="lg:hidden px-2 py-1 rounded text-[11px] font-modern text-[#E6D9BF] hover:bg-[#14382B] transition-colors whitespace-nowrap cursor-pointer"
          >
            الفهرس
          </button>
          <button
            type="button"
            onClick={() => setIsSearchOpen(true)}
            aria-label="بحث أو انتقال لصفحة"
            title="بحث أو انتقال"
            className="p-1.5 rounded text-[#E6D9BF] hover:bg-[#14382B] hover:text-[#DEC07D] transition-colors cursor-pointer"
          >
            <Search className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleToggleBookmark}
            aria-label={isBookmarkedHere ? 'إزالة علامة القراءة' : 'حفظ موضع القراءة'}
            title={isBookmarkedHere ? 'إزالة علامة القراءة' : 'ضع علامة حريرية'}
            className={`p-1.5 rounded transition-colors cursor-pointer ${
              isBookmarkedHere
                ? 'bg-[#6D1919] text-[#F8F4EC]'
                : 'text-[#E6D9BF] hover:bg-[#14382B] hover:text-[#DEC07D]'
            }`}
          >
            <Bookmark className="w-4 h-4" />
          </button>
          <button
            type="button"
            disabled={!isContentSpread}
            onClick={() => setAudioRibbonOpen((v) => !v)}
            aria-label="الاستماع بصوت القارئ"
            title="استماع"
            className={`p-1.5 rounded transition-colors ${
              !isContentSpread
                ? 'opacity-30 cursor-not-allowed text-[#A99E8D]'
                : audioRibbonOpen
                  ? 'bg-[#C5A059] text-[#0A1F17] cursor-pointer'
                  : 'text-[#E6D9BF] hover:bg-[#14382B] hover:text-[#DEC07D] cursor-pointer'
            }`}
          >
            <Volume2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            disabled={!isContentSpread}
            onClick={() =>
              setPrefs((p) => ({
                ...p,
                showWordUnderlines: !p.showWordUnderlines,
              }))
            }
            aria-label="إظهار أو إخفاء خطوط الألفاظ"
            title="توضيح الألفاظ الصعبة"
            className={`hidden sm:inline-flex p-1.5 rounded transition-colors ${
              !isContentSpread
                ? 'opacity-30 cursor-not-allowed text-[#A99E8D]'
                : prefs.showWordUnderlines
                  ? 'text-[#DEC07D] hover:bg-[#14382B] cursor-pointer'
                  : 'text-[#8F8677] hover:bg-[#14382B] cursor-pointer'
            }`}
          >
            <Underline className="w-4 h-4" />
          </button>
          <button
            type="button"
            disabled={!isContentSpread}
            onClick={() =>
              setPrefs((p) => ({
                ...p,
                fontSizeScale:
                  p.fontSizeScale >= 1.25
                    ? 0.92
                    : p.fontSizeScale >= 1.1
                      ? 1.28
                      : p.fontSizeScale <= 0.92
                        ? 1
                        : 1.15,
              }))
            }
            aria-label="تغيير حجم الخط"
            title="تكبير / تصغير الخط"
            className={`md:hidden px-2 py-1 rounded border border-[#C5A059]/30 text-xs font-modern font-semibold transition-colors ${
              !isContentSpread
                ? 'opacity-30 cursor-not-allowed text-[#A99E8D]'
                : 'text-[#DEC07D] hover:bg-[#14382B] cursor-pointer'
            }`}
          >
            أ+
          </button>
          <div
            className={`hidden md:flex items-center rounded border border-[#C5A059]/25 text-xs font-modern overflow-hidden ${
              !isContentSpread ? 'opacity-30 pointer-events-none' : ''
            }`}
          >
            <button
              type="button"
              disabled={!isContentSpread}
              onClick={() => handleFontDelta(-0.1)}
              aria-label="تصغير الخط"
              className="px-1.5 py-1 hover:bg-[#14382B] cursor-pointer"
            >
              أ−
            </button>
            <button
              type="button"
              disabled={!isContentSpread}
              onClick={() => handleFontDelta(0.1)}
              aria-label="تكبير الخط"
              className="px-1.5 py-1 border-r border-[#C5A059]/20 hover:bg-[#14382B] cursor-pointer"
            >
              أ+
            </button>
          </div>
          <button
            type="button"
            onClick={() => setPrefs((p) => ({...p, nightMode: !p.nightMode}))}
            aria-label={prefs.nightMode ? 'الوضع النهاري العاجي' : 'الوضع الليلي'}
            title={prefs.nightMode ? 'ورق عاجي' : 'وضع ليلي'}
            className="p-1.5 rounded text-[#E6D9BF] hover:bg-[#14382B] hover:text-[#DEC07D] transition-colors cursor-pointer"
          >
            {prefs.nightMode ? (
              <Sun className="w-4 h-4 text-[#DEC07D]" />
            ) : (
              <Moon className="w-4 h-4" />
            )}
          </button>
          <div className="hidden sm:flex">
            <PWAInstallButton />
          </div>
          <button
            type="button"
            onClick={() => setShareState({open: true, spread: currentSpread})}
            aria-label="مشاركة"
            className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-1 rounded bg-[#C5A059] text-[#0A1F17] font-modern text-[11px] sm:text-xs font-bold hover:bg-[#DEC07D] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">مشاركة</span>
          </button>
        </div>
      </header>

      {/* Main Full-Viewport Book Stage — zero wasted table space! */}
      <main
        className="relative z-10 flex-1 min-h-0 w-full flex items-stretch justify-center px-0 sm:px-2 lg:px-4 py-0 sm:py-1.5 overflow-hidden"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchCancel={handleTouchCancel}
        onTouchEnd={handleTouchEnd}
      >
        {/* Slim emerald leather hardcover binding frame — fills full height on phones & Royal Octavo ratio on desktop */}
        <div className="relative h-full w-full lg:max-w-[calc((100dvh-100px)*1.52)] flex flex-col sm:rounded-[8px] sm:p-1.5 lg:p-2 bg-gradient-to-b from-[#133D2E] via-[#0E3125] to-[#081E16] sm:border border-[#C5A059]/40 sm:shadow-[0_18px_50px_rgba(0,0,0,0.65)]">
          {/* Woven emerald-and-gold spine headband (desktop two-page spread) */}
          <div
            className="hidden lg:block absolute top-0 left-1/2 -translate-x-1/2 w-10 h-2 spine-headband rounded-b-[2px] z-20"
            aria-hidden="true"
          />
          <div
            className="hidden lg:block absolute bottom-0 left-1/2 -translate-x-1/2 w-10 h-2 spine-headband rounded-t-[2px] z-20"
            aria-hidden="true"
          />

          {/* Book row: [Right Gilded Edge] [Full-Height Single / Two-Page Canvas] [Left Gilded Edge] */}
          <div className="relative flex-1 min-h-0 flex items-stretch w-full">
            <div
              className="w-[4px] sm:w-2.5 shrink-0 page-stack-right border-y border-r border-[#B8A789]/45 dark:border-[#1E1A15]"
              aria-hidden="true"
            />

            {/* Strict immutable 100% height & 50/50 split on desktop, full single page on mobile */}
            <div className="relative flex-1 min-w-0 h-full grid grid-cols-1 grid-rows-[minmax(0,1fr)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] overflow-hidden bg-[#F8F4EC] dark:bg-[#181512]">
              {/* Crimson Silk Ribbon Bookmark draped over top right edge */}
              {isBookmarkedHere && (
                <div
                  className="absolute -top-0.5 right-8 sm:right-14 w-4 h-12 sm:w-5 sm:h-14 silk-ribbon z-30 pointer-events-none"
                  title="موضع العلامة المحفوظة"
                  aria-hidden="true"
                />
              )}

              {/* Central sewn crease (desktop two-page spread) */}
              <div
                className="hidden lg:block absolute inset-y-0 left-1/2 -translate-x-1/2 w-px bg-[#7D6C53]/45 dark:bg-black/80 z-20 pointer-events-none"
                aria-hidden="true"
              />
              <div
                className="hidden lg:block absolute inset-y-0 left-1/2 -translate-x-1/2 w-9 bg-gradient-to-r from-transparent via-[#2F2316]/14 dark:via-black/55 to-transparent z-10 pointer-events-none"
                aria-hidden="true"
              />

              {/* RIGHT PAGE — Authentic Vocalized Classical Text */}
              <section
                key={`r-${spreadKey}`}
                aria-label="الصفحة اليمنى: المتن الأصلي"
                className={`${
                  mobilePageSide === 'right' ? 'flex' : 'hidden lg:flex'
                } ${
                  turnDirection === 'next' ? 'animate-leaf-next' : 'animate-leaf-prev'
                } relative flex-col w-full min-w-0 h-full min-h-0 paper-leaf-right overflow-hidden lg:border-l border-[#D6CEBE]/65 dark:border-[#2C261F]`}
              >
                {!showFullBleedRight && (
                  <>
                    <div className="absolute top-1.5 right-1.5 z-10 pointer-events-none">
                      <PageCornerFlourish position="top-right" />
                    </div>
                    <div className="absolute bottom-1.5 right-1.5 z-10 pointer-events-none">
                      <PageCornerFlourish position="bottom-right" />
                    </div>
                    <div className="shrink-0 flex items-center justify-between gap-2 px-7 sm:px-9 pt-3 pb-2 text-[11px] font-modern text-[#7A6D5C] dark:text-[#968B7A] border-b border-[#EAE1D0]/75 dark:border-[#2A241D]">
                      <span className="truncate">{currentSpread.runningTitle}</span>
                      <span className="shrink-0">
                        {currentSpread.section === 'front'
                          ? 'مقدمات الطبعة'
                          : currentSpread.section === 'back'
                            ? 'الخاتمة والملاحق'
                            : currentSpread.section === 'ghaybiyyat'
                              ? 'باب الغيبيات والملاحم'
                              : 'المتن الأصلي المشكّل'}
                      </span>
                    </div>
                  </>
                )}

                <div
                  ref={rightScrollRef}
                  className="flex-1 min-h-0 overflow-y-auto book-scroll"
                >
                  {isContentSpread ? (
                    <ClassicalTextPage
                      spread={currentSpread}
                      fontSizeScale={prefs.fontSizeScale}
                      showWordUnderlines={prefs.showWordUnderlines}
                      activeSentenceId={activeSentenceId}
                      activeGlossId={activeGlossId}
                      audioActiveSentenceId={audio.activeSentenceId}
                      scrollContainerRef={rightScrollRef}
                      scrollRequestToken={scrollRequestToken}
                      isVisibleOnMobile={mobilePageSide === 'right'}
                      onSelectSentence={handleSelectSentence}
                      onSelectGloss={handleSelectGloss}
                      onShareSentence={(sentence) =>
                        setShareState({
                          open: true,
                          spread: currentSpread,
                          sentence,
                        })
                      }
                      onPlayFromSentence={handlePlayFromSentence}
                      onOpenErrataForSentence={(sentence) =>
                        setErrataState({
                          open: true,
                          spread: currentSpread,
                          sentence,
                        })
                      }
                    />
                  ) : (
                    <FrontAndBackRightPage
                      spread={currentSpread}
                      onJumpToPage={goToPage}
                      onOpenCatalog={() => setIsCatalogOpen(true)}
                    />
                  )}
                </div>

                {!showFullBleedRight && (
                  <footer className="shrink-0 px-7 sm:px-9 py-2 flex items-center justify-between gap-2 text-[10.5px] sm:text-[11px] font-modern text-[#736450] dark:text-[#A99E8D] border-t border-[#EAE1D0]/80 dark:border-[#2A241D]">
                    <span className="font-classical text-base font-bold text-[#1E1A16] dark:text-[#EAE2D3] tabular-nums shrink-0">
                      {toArabicDigits(currentSpread.pageNumber)}
                    </span>
                    <span className="tabular-nums truncate">
                      {currentSpread.refPage
                        ? `إعداد: علي الأتات · صبحي الصالح ص ${currentSpread.refPage}`
                        : 'ترتيب وإعداد: علي الأتات — نهج البلاغة'}
                    </span>
                  </footer>
                )}
              </section>

              {/* LEFT PAGE — Contemporary Explanation & Word Glossary */}
              <section
                key={`l-${spreadKey}`}
                aria-label="الصفحة اليسرى: الشرح المعاصر والمعجم"
                className={`${
                  mobilePageSide === 'left' ? 'flex' : 'hidden lg:flex'
                } ${
                  turnDirection === 'next' ? 'animate-leaf-next' : 'animate-leaf-prev'
                } relative flex-col w-full min-w-0 h-full min-h-0 paper-leaf-left overflow-hidden`}
              >
                <div className="absolute top-1.5 left-1.5 z-10 pointer-events-none">
                  <PageCornerFlourish position="top-left" />
                </div>
                <div className="absolute bottom-1.5 left-1.5 z-10 pointer-events-none">
                  <PageCornerFlourish position="bottom-left" />
                </div>
                <div className="shrink-0 flex items-center justify-between gap-2 px-7 sm:px-9 pt-3 pb-2 text-[11px] font-modern text-[#7A6D5C] dark:text-[#968B7A] border-b border-[#EAE1D0]/75 dark:border-[#2A241D]">
                  <span className="shrink-0">نهج البلاغة</span>
                  <span className="truncate">
                    {isContentSpread
                      ? 'الشرح المعاصر والقاموس'
                      : currentSpread.runningTitle}
                  </span>
                </div>

                <div
                  ref={leftScrollRef}
                  className="flex-1 min-h-0 overflow-y-auto book-scroll"
                >
                  {isContentSpread ? (
                    <CommentaryPage
                      spread={currentSpread}
                      fontSizeScale={prefs.fontSizeScale}
                      activeSentenceId={activeSentenceId}
                      activeGlossId={activeGlossId}
                      audioActiveSentenceId={audio.activeSentenceId}
                      scrollContainerRef={leftScrollRef}
                      isVisibleOnMobile={mobilePageSide === 'left'}
                      onSelectSentence={handleSelectSentence}
                      onSelectGloss={handleSelectGloss}
                      onPlayCommentary={handlePlayCommentary}
                      onReturnToText={handleReturnToTextWord}
                    />
                  ) : (
                    <FrontAndBackLeftPage
                      spread={currentSpread}
                      onJumpToPage={goToPage}
                      onOpenErrata={(spread) =>
                        setErrataState({open: true, spread})
                      }
                      savedErrata={savedErrata}
                    />
                  )}
                </div>

                <footer className="shrink-0 px-7 sm:px-9 py-2 flex items-center justify-between gap-2 text-[10.5px] sm:text-[11px] font-modern text-[#736450] dark:text-[#A99E8D] border-t border-[#EAE1D0]/80 dark:border-[#2A241D]">
                  <span className="truncate">
                    {currentSpread.refLabel
                      ? `${currentSpread.refLabel} · ترتيب: علي الأتات`
                      : 'ترتيب وإعداد: علي الأتات'}
                  </span>
                  <span className="font-classical text-base font-bold text-[#1E1A16] dark:text-[#EAE2D3] tabular-nums shrink-0">
                    {toArabicDigits(currentSpread.pageNumber)}
                  </span>
                </footer>
              </section>
            </div>

            <div
              className="w-[4px] sm:w-2.5 shrink-0 page-stack-left border-y border-l border-[#B8A789]/45 dark:border-[#1E1A15]"
              aria-hidden="true"
            />
          </div>
        </div>
      </main>

      {/* Bottom Book Navigation Strip (anchored with AudioRibbon overlay so pages NEVER resize) */}
      <div className="relative z-30 shrink-0 bg-[#0A1D16] border-t border-[#C5A059]/25 pb-[env(safe-area-inset-bottom)]">
        {/* Floating AudioRibbon & Return-Origin Pill directly above bottom bar so pages NEVER resize */}
        <div className="absolute bottom-full inset-x-0 px-2 pb-1.5 flex flex-col items-center gap-1.5 pointer-events-none">
          {returnStack.length > 0 && (
            <div className="pointer-events-auto inline-flex items-center gap-1 rounded-full bg-[#0E3125]/95 border border-[#C5A059]/60 px-2.5 py-1 shadow-lg text-xs font-modern text-[#F8F4EC]">
              <button
                type="button"
                onClick={handleReturnPrevious}
                className="inline-flex items-center gap-1.5 hover:text-[#DEC07D] transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5 text-[#DEC07D]" />
                <span>
                  رجوع إلى ص {toArabicDigits(returnStack[returnStack.length - 1].page)}
                  {' '}({returnStack[returnStack.length - 1].label})
                </span>
              </button>
              <button
                type="button"
                onClick={() => setReturnStack([])}
                aria-label="إخفاء زر الرجوع"
                className="p-0.5 mr-1 rounded-full hover:bg-white/10 text-[#CFC5B4] cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          )}
          <div className="w-full pointer-events-auto">
            <AudioRibbon
              isOpen={audioRibbonOpen && isContentSpread}
              isPlaying={audio.isPlaying}
              isLoading={audio.isLoading}
              error={audio.error}
              trackMode={audio.trackMode}
              audioRate={prefs.audioRate}
              durationLabel={currentSpread.audioDurationLabel}
              onPlay={() => audio.play()}
              onStop={audio.stop}
              onToggleMode={audio.toggleMode}
              onChangeRate={(rate) => {
                setPrefs((p) => ({...p, audioRate: rate}));
                audio.updateRateLive(rate);
              }}
              onClose={() => setAudioRibbonOpen(false)}
            />
          </div>
        </div>

        <div className="h-12 flex items-center justify-between gap-2 px-2.5 sm:px-5 text-xs font-modern text-[#E6D9BF]">
          <button
            type="button"
            disabled={currentPage <= 1}
            onClick={() => goToPage(currentPage - 1)}
            className="inline-flex items-center gap-1 px-2.5 sm:px-4 py-1.5 rounded hover:bg-[#14382B] disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <ChevronRight className="w-4 h-4 text-[#DEC07D]" />
            <span className="hidden sm:inline">الصفحة السابقة</span>
            <span className="sm:hidden">السابقة</span>
          </button>

          {/* Center: Mobile facing-page flip (feels like turning to the opposite page, NOT a top tab bar) */}
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={handleToggleMobilePageSide}
              className="lg:hidden inline-flex items-center gap-1.5 px-3 py-1 rounded border border-[#C5A059]/45 bg-[#123327] text-[#F0D796] text-[11px] font-semibold hover:bg-[#184434] transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>
                {mobilePageSide === 'right' ? 'افتح الشرح' : 'ارجع للمتن'}
              </span>
            </button>

            <span className="text-[#CFC5B4] tabular-nums text-[11px] sm:text-xs whitespace-nowrap">
              <strong className="text-[#F4EBDA]">{toArabicDigits(currentPage)}</strong> /{' '}
              {toArabicDigits(TOTAL_BOOK_PAGES)}
              {currentSpread.refPage && (
                <span className="hidden md:inline text-[#A99E8D]">
                  {' '}· صبحي الصالح ص {currentSpread.refPage}
                </span>
              )}
            </span>
          </div>

          <button
            type="button"
            disabled={currentPage >= TOTAL_BOOK_PAGES}
            onClick={() => goToPage(currentPage + 1)}
            className="inline-flex items-center gap-1 px-2.5 sm:px-4 py-1.5 rounded hover:bg-[#14382B] disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <span className="hidden sm:inline">الصفحة التالية</span>
            <span className="sm:hidden">التالية</span>
            <ChevronLeft className="w-4 h-4 text-[#DEC07D]" />
          </button>
        </div>
      </div>

      {/* Modals */}
      <SearchJumpModal
        isOpen={isSearchOpen}
        query={searchQuery}
        onQueryChange={setSearchQuery}
        onClose={() => setIsSearchOpen(false)}
        onSelectResult={(page, sentenceId, glossId, label) =>
          goToPage(page, sentenceId, glossId, label || 'قبل البحث')
        }
      />

      <MasterCatalogModal
        isOpen={isCatalogOpen}
        onClose={() => setIsCatalogOpen(false)}
        onJumpToPage={(page, label) =>
          goToPage(page, undefined, undefined, label || 'قبل الخارطة')
        }
      />

      {shareState && (
        <ShareModal
          isOpen={shareState.open}
          spread={shareState.spread}
          sentence={shareState.sentence}
          onClose={() => setShareState(null)}
        />
      )}

      {errataState && (
        <ErrataModal
          isOpen={errataState.open}
          spread={errataState.spread}
          sentence={errataState.sentence}
          onClose={() => setErrataState(null)}
          onSubmitted={handleErrataSubmitted}
        />
      )}

      {/* Calm Offline Notice */}
      {!isOnline && (
        <div className="fixed bottom-4 left-4 z-40 inline-flex items-center gap-2 px-3.5 py-2 rounded-md bg-[#2A2016] border border-[#C5A059]/45 text-xs font-modern text-[#F4EBDA] shadow-lg">
          <WifiOff className="w-3.5 h-3.5 text-[#DEC07D]" />
          <span>وضع القراءة دون إنترنت مفعّل</span>
        </div>
      )}

      {/* Subtle Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-1/2 translate-x-1/2 z-50 px-4 py-2 rounded-md bg-[#0E3125] border border-[#C5A059]/55 text-xs font-modern text-[#F8F4EC] shadow-xl">
          {toast}
        </div>
      )}
    </div>
  );
}
