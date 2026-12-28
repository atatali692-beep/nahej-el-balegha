import {useState} from 'react';
import {Bookmark, BookOpen} from 'lucide-react';
import {BOOK_ASSETS} from '../constants/assets.ts';
import {EDITION_META} from '../data/nahjData.ts';
import {toArabicDigits} from '../utils/shareUtils.ts';
import {ChapterDivider, GoldRosette} from './OrnamentSvg.tsx';

interface BookCover3DProps {
  bookmarkPage: number | null;
  onOpenBook: (targetPage: number) => void;
}

export function BookCover3D({bookmarkPage, onOpenBook}: BookCover3DProps) {
  const [isOpening, setIsOpening] = useState(false);

  const handleOpen = (targetPage: number) => {
    if (isOpening) return;
    setIsOpening(true);
    window.setTimeout(() => {
      onOpenBook(targetPage);
    }, 760);
  };

  return (
    <div className="h-[100dvh] w-full relative flex flex-col items-center justify-center px-4 py-5 bg-[#081611] overflow-hidden">
      {/* Subtle deep emerald-charcoal background so the physical book itself is the entire hero */}
      <div
        className="fixed inset-0 bg-[radial-gradient(ellipse_at_50%_42%,#14382B_0%,#0A1F17_52%,#050E0B_100%)] pointer-events-none"
        aria-hidden="true"
      />

      {/* Full-presence Closed Hardcover Book (true Royal Octavo Arabic book ratio ~1 : 1.414) */}
      <div className="relative z-10 flex flex-col items-center justify-center w-full h-full max-w-xl">
        <div
          className={`book-stage relative w-[min(92vw,calc(80dvh*0.707),470px)] aspect-[1/1.414] select-none ${
            isOpening ? 'is-opening' : ''
          }`}
        >
          {/* Grounded shadow under the closed hardcover */}
          <div
            className="absolute -bottom-5 -inset-x-3 h-10 bg-black/70 blur-xl rounded-full pointer-events-none"
            aria-hidden="true"
          />

          {/* Inner marbled endpaper (strictly z-0 and text hidden until opening so NOTHING bleeds onto the front cover) */}
          <div className="absolute inset-0 z-0 rounded-l-[10px] rounded-r-[4px] overflow-hidden shadow-[0_26px_70px_rgba(0,0,0,0.85)] border border-[#C5A059]/35 bg-[#071D15]">
            <img
              src={BOOK_ASSETS.marbledEndpaper}
              alt=""
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover scale-[1.12]"
            />
            {isOpening && (
              <div className="absolute inset-0 bg-[#071D15]/45 flex flex-col items-center justify-center p-8 text-center">
                <p className="font-classical text-4xl text-[#F8F4EC] drop-shadow-md">
                  {EDITION_META.title}
                </p>
                <ChapterDivider className="w-24 my-3" />
                <span className="font-modern text-xs text-[#E6C87B]">
                  جارٍ فتح الكتاب…
                </span>
              </div>
            )}
          </div>

          {/* Gilded page-block edge along left fore-edge (RTL Arabic book) */}
          <div
            className={`absolute top-[6px] bottom-[6px] -left-2.5 w-2.5 z-10 gilded-page-edge rounded-l-[2px] shadow-[-3px_4px_10px_rgba(0,0,0,0.55)] transition-opacity duration-300 ${
              isOpening ? 'opacity-0' : 'opacity-100'
            }`}
            aria-hidden="true"
          />

          {/* Bottom gilded block edge lip */}
          <div
            className={`absolute -bottom-[5px] right-2 left-0 h-[5px] z-10 gilded-page-edge rounded-b-[2px] opacity-90 transition-opacity duration-300 ${
              isOpening ? 'opacity-0' : 'opacity-100'
            }`}
            aria-hidden="true"
          />

          {/* Crimson silk ribbon bookmark peeking from bottom */}
          <div
            className={`absolute -bottom-8 left-12 w-5 h-10 z-10 silk-ribbon transition-all duration-500 ${
              isOpening ? 'opacity-0 translate-y-2' : 'opacity-100'
            }`}
            aria-hidden="true"
          />

          {/* Hinged Emerald Leather Front Cover (strictly z-30 over inner endpaper) */}
          <button
            type="button"
            onClick={() => handleOpen(1)}
            aria-label="افتح كتاب نهج البلاغة"
            className={`book-cover-panel cursor-pointer text-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#DEC07D] focus-visible:ring-offset-4 focus-visible:ring-offset-[#081611] ${
              isOpening ? 'is-opening' : 'hover:-translate-y-0.5'
            }`}
          >
            {/* Front face: opaque antique emerald leather + native gold border */}
            <div className="book-face-front absolute inset-0 rounded-l-[10px] rounded-r-[4px] overflow-hidden shadow-[0_30px_75px_rgba(0,0,0,0.82)] bg-[#0E3125] border-y border-l border-[#C5A059]/40">
              <img
                src={BOOK_ASSETS.emeraldCover}
                alt="غلاف كتاب نهج البلاغة الجلدي الأخضر الزمردي المذهّب"
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover object-center scale-[1.38] brightness-[0.86] contrast-[1.08] pointer-events-none"
              />

              {/* Calm radial shade so gold foil reads effortlessly from any phone screen */}
              <div
                className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_48%,rgba(6,24,18,0.28)_0%,rgba(4,16,12,0.58)_100%)] pointer-events-none"
                aria-hidden="true"
              />

              {/* Real RTL spine crease on the right edge */}
              <div
                className="absolute inset-y-0 right-0 w-5 bg-gradient-to-l from-[#020B07]/95 via-[#09241B]/60 to-transparent pointer-events-none z-10"
                aria-hidden="true"
              />
              <div
                className="absolute inset-y-0 right-[18px] w-px bg-black/45 shadow-[1px_0_0_rgba(255,232,165,0.14)] pointer-events-none z-10"
                aria-hidden="true"
              />

              {/* Spacious central leather cartouche inside the gold-tooled border */}
              <div className="relative z-20 h-full w-full flex flex-col items-center justify-center px-[13%] py-[13%]">
                <div className="cover-cartouche w-full h-full rounded-[8px] px-3 py-3.5 sm:px-6 sm:py-7 flex flex-col items-center justify-between text-center border border-[#C5A059]/45">
                  {/* Top edition label */}
                  <div className="flex flex-col items-center gap-1 w-full">
                    <p className="font-classical text-[11px] sm:text-sm gold-foil-sub tracking-normal">
                      الطَّبْعَةُ الْخَاصَّةُ الْمُحَقَّقَةُ
                    </p>
                    <ChapterDivider className="w-20 sm:w-24" />
                  </div>

                  {/* Primary Title & Imam Ali Attribution */}
                  <div className="flex flex-col items-center gap-1.5 sm:gap-2.5 my-auto">
                    <GoldRosette className="w-9 h-9 sm:w-13 sm:h-13 text-[#DEC07D]" />

                    <h1 className="font-classical text-[clamp(2.15rem,7.2vw,3.25rem)] leading-[1.2] font-bold gold-foil-stamped whitespace-nowrap">
                      نَهْجُ الْبَلَاغَةِ
                    </h1>

                    <div className="flex flex-col items-center gap-0.5">
                      <p className="font-classical text-[0.95rem] sm:text-lg font-semibold gold-foil-sub leading-tight">
                        لِأَمِيرِ الْمُؤْمِنِينَ
                      </p>
                      <p className="font-classical text-[1.1rem] sm:text-[1.45rem] font-bold gold-foil-stamped leading-snug">
                        عَلِيِّ بْنِ أَبِي طَالِبٍ
                      </p>
                      <p className="font-classical text-xs sm:text-base text-[#E2C789]/90 leading-tight">
                        عَلَيْهِ السَّلَامُ
                      </p>
                    </div>
                  </div>

                  {/* Clear, proud bottom credits */}
                  <div className="flex flex-col items-center gap-1 w-full">
                    <ChapterDivider className="w-16 sm:w-20" />
                    <p className="font-classical text-[11px] sm:text-sm gold-foil-sub leading-snug">
                      جَمْعُ الشَّرِيفِ الرَّضِيِّ
                    </p>
                    <p className="font-modern text-[11px] sm:text-sm font-semibold text-[#F0D796] leading-snug">
                      ترتيب وإعداد: {EDITION_META.editorShort}
                    </p>
                    <p className="font-modern text-[10px] sm:text-[11px] text-[#DEC07D]/75 tabular-nums">
                      {EDITION_META.yearHijri} · {EDITION_META.yearGregorian}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Inner back face of hinged front cover */}
            <div className="book-face-back absolute inset-0 rounded-r-[10px] rounded-l-[4px] overflow-hidden bg-[#0E3125] shadow-inner border border-[#C5A059]/35">
              <img
                src={BOOK_ASSETS.marbledEndpaper}
                alt=""
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover scale-[1.12]"
              />
            </div>
          </button>
        </div>

        {/* Minimal crisp actions right below the book */}
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleOpen(1)}
            disabled={isOpening}
            className="inline-flex items-center gap-2 px-8 py-3 rounded-md bg-[#C5A059] text-[#0A1F17] font-modern text-sm font-bold shadow-lg hover:bg-[#DEC07D] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <BookOpen className="w-4 h-4" />
            <span>افتح الكتاب</span>
          </button>

          {bookmarkPage && bookmarkPage > 1 && (
            <button
              type="button"
              onClick={() => handleOpen(bookmarkPage)}
              disabled={isOpening}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-md bg-[#0E3125] text-[#F8F4EC] border border-[#C5A059]/45 font-modern text-sm font-medium hover:bg-[#144434] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Bookmark className="w-4 h-4 text-[#DEC07D]" />
              <span>استأنف ص {toArabicDigits(bookmarkPage)}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
