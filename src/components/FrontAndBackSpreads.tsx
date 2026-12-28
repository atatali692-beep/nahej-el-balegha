import {ArrowLeft, AlertCircle, BookOpenCheck, ShieldCheck} from 'lucide-react';
import {BOOK_ASSETS} from '../constants/assets.ts';
import {
  BOOK_SPREADS,
  EDITION_META,
  buildAllGlossaryTerms,
} from '../data/nahjData.ts';
import type {BookSpread, ErrataReport} from '../types/book.ts';
import {toArabicDigits} from '../utils/shareUtils.ts';
import {ChapterDivider, GoldRosette} from './OrnamentSvg.tsx';

interface FrontBackSpreadProps {
  spread: BookSpread;
  onJumpToPage: (
    pageNumber: number,
    highlightSentenceId?: string,
    glossId?: string,
    originLabel?: string,
  ) => void;
  onOpenErrata: (spread: BookSpread) => void;
  savedErrata: ErrataReport[];
}

export function FrontAndBackRightPage({
  spread,
  onJumpToPage,
  onOpenCatalog,
}: {
  spread: BookSpread;
  onJumpToPage: FrontBackSpreadProps['onJumpToPage'];
  onOpenCatalog?: () => void;
}) {
  if (spread.kind === 'half-title') {
    return (
      <div className="relative h-full w-full overflow-hidden">
        <img
          src={BOOK_ASSETS.marbledEndpaper}
          alt="بطانة الكتاب الرخامية"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover scale-[1.12]"
        />
        <div className="absolute inset-0 bg-[#071D15]/20" aria-hidden="true" />
      </div>
    );
  }

  if (spread.kind === 'title-colophon') {
    return (
      <div className="flex flex-col items-center justify-between h-full py-10 px-8 text-center">
        <p className="font-modern text-xs text-[#736450] dark:text-[#A99E8D]">
          {EDITION_META.editionName}
        </p>

        <div className="flex flex-col items-center gap-4 my-auto">
          <GoldRosette className="w-16 h-16 text-[#9A7B3E] dark:text-[#DEC07D]" />
          <h2 className="font-classical text-5xl sm:text-6xl font-bold text-[#0E3125] dark:text-[#F4EBDA] leading-tight">
            {EDITION_META.title}
          </h2>
          <ChapterDivider className="w-36" />
          <p className="font-classical text-xl text-[#3E362D] dark:text-[#D5C9B6] max-w-sm leading-relaxed">
            {EDITION_META.subtitle}
          </p>
          <p className="font-classical text-lg text-[#5C5246] dark:text-[#B8AB98] mt-2">
            {EDITION_META.author}
          </p>
        </div>

        <div className="space-y-1.5">
          <p className="font-modern text-sm font-medium text-[#1E1A16] dark:text-[#EAE2D3]">
            {EDITION_META.compiler}
          </p>
          <p className="font-modern text-sm font-semibold text-[#0E3125] dark:text-[#DEC07D]">
            {EDITION_META.editor}
          </p>
          <p className="font-modern text-xs text-[#736450] dark:text-[#A99E8D] tabular-nums">
            {EDITION_META.yearHijri} · {EDITION_META.yearGregorian}
          </p>
        </div>
      </div>
    );
  }

  if (spread.kind === 'dedication') {
    return (
      <div className="flex flex-col items-center justify-center h-full py-12 px-8 text-center">
        <ChapterDivider className="w-32 mb-8" />
        <p className="font-classical text-4xl sm:text-5xl text-[#0E3125] dark:text-[#DEC07D] leading-relaxed">
          بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
        </p>
        <p className="font-classical text-xl text-[#5C5246] dark:text-[#C9BFA9] mt-8 leading-[2.2] max-w-md">
          «أَمَّا بَعْدُ، فَإِنَّ الْكَلَامَ نُورُ الْبَصِيرَةِ، وَالْحِكْمَةَ ضَالَّةُ الْمُؤْمِنِ.»
        </p>
        <ChapterDivider className="w-32 mt-8" />
      </div>
    );
  }

  if (spread.kind === 'preface') {
    return (
      <div className="flex flex-col min-h-full py-6 px-6 sm:px-9 text-right">
        <p className="font-modern text-xs text-[#9A7B3E] dark:text-[#DEC07D] mb-2">
          كلمة الدار ومنهجية التحقيق
        </p>
        <h2 className="font-classical text-3xl sm:text-4xl font-bold text-[#1E1A16] dark:text-[#F4EBDA]">
          مقدّمة الطبعة الخاصة
        </h2>
        <div className="h-px w-20 bg-[#C5A059]/60 my-5" />

        <div className="font-classical text-[1.35rem] sm:text-[1.45rem] leading-[2.2] text-[#29231C] dark:text-[#E7DEC9] space-y-5">
          <p>
            وُلِدَتْ هَذِهِ الطبعة استجابةً لسؤالٍ يتردّد عند كثيرٍ من القرّاء المعاصرين: كيف نقرأ كلام أمير المؤمنين (عليه السلام) في <strong className="font-bold">نهج البلاغة</strong> بفصاحته الأصلية وهيبته التراثية، دون أن تحول الألفاظ القديمة والاستعارات البليغة بين القارئ وبين فهم المعنى المراد؟
          </p>
          <p>
            لذلك صُمِّم هذا المجلّد ليكون <strong className="font-bold">كتاباً حقيقياً مزدوج الصفحتين</strong> لا تطبيقاً تقليدياً: تحمل الصفحة اليمنى المتنَ الأصليَّ مشكّلاً ومقفلاً بلا أقواسٍ ولا تشويش، وتُقابِلها الصفحةُ اليسرى بالشرح المعاصر المترابط ومعجم المفردات الصعبة.
          </p>
          <p>
            ومع اعتماد <strong className="font-bold">مصدر بياناتٍ واحدٍ مهيكل</strong>، تتطابق أرقامُ الصفحات والتشكيل والهوامش تماماً بين هذا الكتاب الرقمي والطبعة الورقية المخصّصة لأيدي القرّاء.
          </p>
        </div>

        <p className="mt-auto pt-6 font-modern text-sm leading-relaxed text-[#736450] dark:text-[#A99E8D] border-t border-[#D6CEBE] dark:border-[#322C24]">
          إعداد وترتيب وتصنيف: <strong className="font-semibold text-[#1E1A16] dark:text-[#EAE2D3]">{EDITION_META.editorShort}</strong> — تضم هذه النسخة ({toArabicDigits(BOOK_SPREADS.length)} صفحة) أربعة أبواب رئيسية منها «باب الغيبيات والملاحم» (٨ خطب محقّقة) مع شرحٍ تفصيليٍّ ومطابقةٍ مع ترقيم صبحي الصالح.
        </p>
      </div>
    );
  }

  if (spread.kind === 'toc') {
    const khutbas = BOOK_SPREADS.filter((s) => s.section === 'khutba');
    const kitabs = BOOK_SPREADS.filter((s) => s.section === 'kitab');
    const hikmas = BOOK_SPREADS.filter((s) => s.section === 'hikma');
    const ghaybiyyat = BOOK_SPREADS.filter((s) => s.section === 'ghaybiyyat');
    const backPages = BOOK_SPREADS.filter((s) => s.section === 'back');

    const renderTocRow = (item: BookSpread) => (
      <button
        key={item.pageNumber}
        type="button"
        onClick={() => onJumpToPage(item.pageNumber, undefined, undefined, 'قبل الفهرس')}
        className="w-full py-3 flex items-baseline justify-between gap-4 text-right group cursor-pointer focus:outline-none focus-visible:bg-[#C5A059]/10 rounded px-1 -mx-1 transition-colors"
      >
        <div className="min-w-0">
          <p className="font-classical text-xl text-[#1E1A16] dark:text-[#F4EBDA] group-hover:text-[#0E3125] dark:group-hover:text-[#DEC07D] transition-colors">
            {item.title}
          </p>
          {item.refLabel && (
            <p className="font-modern text-xs text-[#736450] dark:text-[#A99E8D] mt-0.5 tabular-nums">
              {item.refLabel}
              {item.refPage ? ` · ص المرجع ${item.refPage}` : ''}
            </p>
          )}
        </div>
        <span className="font-classical text-xl text-[#9A7B3E] dark:text-[#DEC07D] tabular-nums shrink-0">
          ص {toArabicDigits(item.pageNumber)}
        </span>
      </button>
    );

    const scrollToSection = (id: string) => {
      document.getElementById(id)?.scrollIntoView({behavior: 'smooth', block: 'start'});
    };

    return (
      <div className="flex flex-col min-h-full py-6 px-6 sm:px-9 text-right">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="font-modern text-xs text-[#9A7B3E] dark:text-[#DEC07D] mb-1">
              المحتويات التفاعلية · {toArabicDigits(BOOK_SPREADS.length)} صفحة
            </p>
            <h2 className="font-classical text-3xl sm:text-4xl font-bold text-[#1E1A16] dark:text-[#F4EBDA]">
              فهرس الكتاب
            </h2>
          </div>
          {onOpenCatalog && (
            <button
              type="button"
              onClick={onOpenCatalog}
              className="px-3 py-1.5 rounded border border-[#C5A059]/45 bg-[#EFE7D8]/80 dark:bg-[#28231C] text-[#0E3125] dark:text-[#DEC07D] font-modern text-xs font-semibold hover:bg-[#0E3125] hover:text-[#F8F4EC] dark:hover:bg-[#C5A059] dark:hover:text-[#0E241B] transition-colors cursor-pointer whitespace-nowrap"
            >
              خارطة الكتاب الكاملة (٨٠٠ نص)
            </button>
          )}
        </div>

        {/* Mobile quick-jump strip inside TOC so every section is one tap away */}
        <div className="lg:hidden flex flex-wrap gap-1.5 mt-4 font-modern text-xs">
          <button
            type="button"
            onClick={() => scrollToSection('toc-mobile-khutba')}
            className="px-2.5 py-1 rounded bg-[#EFE7D8]/80 dark:bg-[#28231C] text-[#0E3125] dark:text-[#DEC07D] cursor-pointer"
          >
            الخُطب ({toArabicDigits(khutbas.length)})
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('toc-mobile-kitab')}
            className="px-2.5 py-1 rounded bg-[#EFE7D8]/80 dark:bg-[#28231C] text-[#0E3125] dark:text-[#DEC07D] cursor-pointer"
          >
            الكتب ({toArabicDigits(kitabs.length)})
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('toc-mobile-hikma')}
            className="px-2.5 py-1 rounded bg-[#EFE7D8]/80 dark:bg-[#28231C] text-[#0E3125] dark:text-[#DEC07D] cursor-pointer"
          >
            الحِكم ({toArabicDigits(hikmas.length)})
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('toc-mobile-ghaybiyyat')}
            className="px-2.5 py-1 rounded bg-[#EFE7D8]/80 dark:bg-[#28231C] text-[#0E3125] dark:text-[#DEC07D] cursor-pointer"
          >
            الغيبيات ({toArabicDigits(ghaybiyyat.length)})
          </button>
        </div>

        <div className="h-px w-full bg-[#D6CEBE] dark:bg-[#322C24] my-4" />

        {/* Section 1: Khutbas */}
        <div id="toc-mobile-khutba" className="mb-7 scroll-mt-4">
          <h3 className="font-classical text-2xl font-bold text-[#0E3125] dark:text-[#DEC07D] mb-3">
            أولاً · باب الخُطب ({toArabicDigits(khutbas.length)} صفحات)
          </h3>
          <div className="divide-y divide-[#E4DAC8] dark:divide-[#2D2821]">
            {khutbas.map(renderTocRow)}
          </div>
        </div>

        {/* Section 2: Letters */}
        <div id="toc-mobile-kitab" className="mb-7 lg:mb-0 scroll-mt-4">
          <h3 className="font-classical text-2xl font-bold text-[#0E3125] dark:text-[#DEC07D] mb-3">
            ثانياً · باب الكتب والرسائل ({toArabicDigits(kitabs.length)} صفحات)
          </h3>
          <div className="divide-y divide-[#E4DAC8] dark:divide-[#2D2821]">
            {kitabs.map(renderTocRow)}
          </div>
        </div>

        {/* Mobile-only continuation: Sections 3, 4 & Back matter so phone users never miss half the TOC */}
        <div className="lg:hidden">
          <div id="toc-mobile-hikma" className="mb-7 scroll-mt-4">
            <h3 className="font-classical text-2xl font-bold text-[#0E3125] dark:text-[#DEC07D] mb-3">
              ثالثاً · باب قِصار الحِكم والمواعظ ({toArabicDigits(hikmas.length)} صفحات)
            </h3>
            <div className="divide-y divide-[#E4DAC8] dark:divide-[#2D2821]">
              {hikmas.map(renderTocRow)}
            </div>
          </div>

          <div id="toc-mobile-ghaybiyyat" className="mb-7 scroll-mt-4">
            <h3 className="font-classical text-2xl font-bold text-[#0E3125] dark:text-[#DEC07D] mb-3">
              رابعاً · باب الغيبيات والملاحم ({toArabicDigits(ghaybiyyat.length)} خطب)
            </h3>
            <div className="divide-y divide-[#E4DAC8] dark:divide-[#2D2821]">
              {ghaybiyyat.map(renderTocRow)}
            </div>
          </div>

          <div className="pt-4 border-t border-[#D6CEBE] dark:border-[#322C24]">
            <h3 className="font-classical text-xl font-bold text-[#5C5246] dark:text-[#C9BFA9] mb-2">
              خاتمة الكتاب والملاحق
            </h3>
            <div className="divide-y divide-[#E4DAC8] dark:divide-[#2D2821]">
              {backPages.map(renderTocRow)}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (spread.kind === 'back-index') {
    const terms = buildAllGlossaryTerms();
    const firstHalf = terms.slice(0, Math.ceil(terms.length / 2));

    return (
      <div className="flex flex-col min-h-full py-6 px-6 sm:px-9 text-right">
        <p className="font-modern text-xs text-[#9A7B3E] dark:text-[#DEC07D] mb-1">
          معجم العيّنة السريع
        </p>
        <h2 className="font-classical text-3xl font-bold text-[#1E1A16] dark:text-[#F4EBDA]">
          كشاف الألفاظ التراثية (أ)
        </h2>
        <div className="h-px w-full bg-[#D6CEBE] dark:bg-[#322C24] my-4" />
        <div className="divide-y divide-[#E4DAC8] dark:divide-[#2D2821]">
          {firstHalf.map((item) => (
            <button
              key={item.glossId}
              type="button"
              onClick={() =>
                onJumpToPage(item.pageNumber, item.sentenceId, item.glossId, 'كشاف الألفاظ')
              }
              className="w-full py-2.5 flex items-baseline justify-between gap-3 text-right hover:bg-[#C5A059]/10 px-1.5 -mx-1.5 rounded transition-colors cursor-pointer"
            >
              <div className="min-w-0">
                <span className="font-classical text-lg font-bold text-[#1E1A16] dark:text-[#F4EBDA]">
                  {item.term}
                </span>
                <span className="font-modern text-xs text-[#736450] dark:text-[#A99E8D] mr-2">
                  ({item.root}) · {item.modernSynonym}
                </span>
              </div>
              <span className="font-modern text-xs text-[#9A7B3E] dark:text-[#DEC07D] tabular-nums shrink-0">
                ص {toArabicDigits(item.pageNumber)}
              </span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  // colophon-errata
  return (
    <div className="flex flex-col min-h-full py-6 px-6 sm:px-9 text-right">
      <p className="font-modern text-xs text-[#9A7B3E] dark:text-[#DEC07D] mb-1">
        ضمان الجودة العلمية والطباعية
      </p>
      <h2 className="font-classical text-3xl font-bold text-[#1E1A16] dark:text-[#F4EBDA]">
        منهجيّة صفر أخطاء
      </h2>
      <div className="h-px w-20 bg-[#C5A059]/60 my-5" />

      <div className="space-y-6 font-modern text-sm leading-relaxed text-[#3B332A] dark:text-[#DDD2BE]">
        <div className="flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-[#0E3125] dark:text-[#DEC07D] shrink-0 mt-0.5" />
          <div>
            <h3 className="font-semibold text-[#1E1A16] dark:text-[#F4EBDA]">
              فصلٌ صارمٌ بين المتن المقفل والشرح المضاف
            </h3>
            <p className="mt-1 text-[#5C5246] dark:text-[#B8AB98]">
              لا يُعدَّل المتن الأصلي عند تحديث الشروح أو التصميم، ويحمل كل نصٍ رمز تحقق رقمياً يمنع أي تغيير غير مقصود في حرف أو حركة.
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <BookOpenCheck className="w-5 h-5 text-[#0E3125] dark:text-[#DEC07D] shrink-0 mt-0.5" />
          <div>
            <h3 className="font-semibold text-[#1E1A16] dark:text-[#F4EBDA]">
              دورة الاعتماد العلمي الثلاثية
            </h3>
            <p className="mt-1 text-[#5C5246] dark:text-[#B8AB98]">
              تمرّ كل صفحة قبل الطباعة والنشر بثلاث مراحل: مسودة التحقيق · تدقيق لغوي · اعتماد اللجنة العلمية ثم القفل النهائي.
            </p>
          </div>
        </div>

        <div className="pt-4 border-t border-[#D6CEBE] dark:border-[#322C24]">
          <p className="text-xs text-[#736450] dark:text-[#A99E8D]">
            {EDITION_META.publisherNote}
          </p>
        </div>
      </div>
    </div>
  );
}

export function FrontAndBackLeftPage({
  spread,
  onJumpToPage,
  onOpenErrata,
  savedErrata,
}: FrontBackSpreadProps) {
  if (spread.kind === 'half-title') {
    return (
      <div className="flex flex-col items-center justify-center h-full py-12 px-8 text-center">
        <h2 className="font-classical text-4xl sm:text-5xl font-bold text-[#0E3125] dark:text-[#F4EBDA]">
          {EDITION_META.title}
        </h2>
        <ChapterDivider className="w-28 my-5" />
        <p className="font-modern text-sm text-[#5C5246] dark:text-[#B8AB98]">
          {EDITION_META.subtitle}
        </p>
        <button
          type="button"
          onClick={() => onJumpToPage(2)}
          className="mt-10 inline-flex items-center gap-2 text-xs font-modern font-medium text-[#9A7B3E] dark:text-[#DEC07D] hover:underline cursor-pointer"
        >
          <span>انتقل إلى صفحة العنوان والبيانات</span>
          <ArrowLeft className="w-3.5 h-3.5" />
        </button>
      </div>
    );
  }

  if (spread.kind === 'title-colophon') {
    return (
      <div className="flex flex-col justify-center h-full py-10 px-8 text-right">
        <p className="font-modern text-xs text-[#9A7B3E] dark:text-[#DEC07D] mb-2">
          بطاقة التوثيق والإصدار
        </p>
        <h3 className="font-classical text-2xl font-bold text-[#1E1A16] dark:text-[#F4EBDA] mb-6">
          بيانات الطبعة والمطابقة المرجعية
        </h3>
        <dl className="divide-y divide-[#E4DAC8] dark:divide-[#2D2821] font-modern text-sm">
          <div className="py-3 flex justify-between gap-4">
            <dt className="text-[#736450] dark:text-[#A99E8D]">الإصدار</dt>
            <dd className="font-medium text-[#1E1A16] dark:text-[#F4EBDA]">
              {EDITION_META.editionNumber}
            </dd>
          </div>
          <div className="py-3 flex justify-between gap-4">
            <dt className="text-[#736450] dark:text-[#A99E8D]">ترتيب وإعداد الطبعة</dt>
            <dd className="font-semibold text-[#0E3125] dark:text-[#DEC07D]">
              {EDITION_META.editorShort}
            </dd>
          </div>
          <div className="py-3 flex justify-between gap-4">
            <dt className="text-[#736450] dark:text-[#A99E8D]">الترقيم المرجعي</dt>
            <dd className="font-medium text-[#1E1A16] dark:text-[#F4EBDA] text-left">
              د. صبحي الصالح (خ · ك · ح · غ)
            </dd>
          </div>
          <div className="py-3 flex justify-between gap-4">
            <dt className="text-[#736450] dark:text-[#A99E8D]">الأبواب</dt>
            <dd className="font-medium text-[#1E1A16] dark:text-[#F4EBDA] text-left">
              الخُطب · الكتب · الحِكم · الغيبيات
            </dd>
          </div>
          <div className="py-3 flex justify-between gap-4">
            <dt className="text-[#736450] dark:text-[#A99E8D]">الخطوط المعتمدة</dt>
            <dd className="font-medium text-[#1E1A16] dark:text-[#F4EBDA]">
              Amiri · IBM Plex Arabic
            </dd>
          </div>
          <div className="py-3 flex justify-between gap-4">
            <dt className="text-[#736450] dark:text-[#A99E8D]">التاريخ</dt>
            <dd className="font-medium text-[#1E1A16] dark:text-[#F4EBDA] tabular-nums">
              {EDITION_META.yearHijri} / {EDITION_META.yearGregorian}
            </dd>
          </div>
        </dl>
      </div>
    );
  }

  if (spread.kind === 'dedication') {
    return (
      <div className="flex flex-col items-center justify-center h-full py-12 px-8 text-center">
        <p className="font-modern text-xs text-[#9A7B3E] dark:text-[#DEC07D] mb-4">
          إهداء الطبعة
        </p>
        <p className="font-classical text-2xl leading-[2.2] text-[#29231C] dark:text-[#EAE2D3] max-w-sm">
          إلى كل قارئٍ يبحث عن صفاء المعنى، وعمق الحكمة، وصدق الكلمة في زمن الضجيج…
        </p>
        <p className="font-modern text-xs text-[#736450] dark:text-[#A99E8D] mt-6 max-w-xs leading-relaxed">
          نسأل الله أن يكون هذا الكتاب جسراً ميسّراً بين فصاحة الأجداد ووعي الأجيال القادمة.
        </p>
      </div>
    );
  }

  if (spread.kind === 'preface') {
    const items = [
      {
        num: '١',
        title: 'مفردةٌ صعبة؟ المس الكلمة مباشرة',
        body: 'الكلمات التراثية تحمل خطاً ذهبياً منقطاً خفيفاً؛ المسها ليضيء معناها وجذرها في الصفحة اليسرى فوراً، ويمكنك إخفاء الخطوط من شريط القراءة.',
      },
      {
        num: '٢',
        title: 'جملةٌ مركّبة أو مجازٌ بليغ؟',
        body: 'عندما تجتمع عدة كلمات صعبة في جملة واحدة لا يكفي تفسير كل كلمة منفردة؛ لذلك نُفرد لها صياغةً معاصرةً كاملةً مع تنبيهٍ للّطيفة البلاغية.',
      },
      {
        num: '٣',
        title: 'ترقيم طبعتنا ومطابقة المرجع',
        body: 'أسفل كل صفحة رقم صفحتنا الخاصة وبجواره رقم الخطبة أو الكتاب أو الحكمة وصفحته في طبعة صبحي الصالح.',
      },
      {
        num: '٤',
        title: 'المشاركة عبر واتساب وبطاقة الاقتباس',
        body: 'اختر أي حكمة أو فقرة لنسخها موثّقةً أو مشاركة رابطها المباشر لتظهر بمعاينةٍ فاخرةٍ داخل المحادثة، أو تحميلها كبطاقة مصوّرة.',
      },
    ];

    return (
      <div className="flex flex-col min-h-full py-6 px-6 sm:px-9 text-right">
        <p className="font-modern text-xs text-[#9A7B3E] dark:text-[#DEC07D] mb-2">
          دليل استخدام الطبعة
        </p>
        <h3 className="font-classical text-3xl font-bold text-[#1E1A16] dark:text-[#F4EBDA]">
          كيف تقرأ هذا الكتاب
        </h3>
        <div className="h-px w-20 bg-[#C5A059]/60 my-4" />

        <div className="divide-y divide-[#E4DAC8] dark:divide-[#2D2821]">
          {items.map((item) => (
            <div key={item.num} className="py-4 flex items-start gap-4">
              <span className="font-classical text-2xl font-bold text-[#9A7B3E] dark:text-[#DEC07D] shrink-0 w-6 text-center">
                {item.num}
              </span>
                <div>
                <h4 className="font-modern text-base font-semibold text-[#1E1A16] dark:text-[#F4EBDA]">
                  {item.title}
                </h4>
                <p className="font-modern text-sm leading-[1.8] text-[#5C5246] dark:text-[#C5B9A7] mt-1">
                  {item.body}
                </p>
              </div>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={() => onJumpToPage(5)}
          className="mt-4 inline-flex items-center justify-center gap-2 py-2.5 px-5 rounded bg-[#0E3125] text-[#F8F4EC] font-modern text-xs font-medium hover:bg-[#144434] transition-colors cursor-pointer self-start"
        >
          <span>افتح الفهرس الشامل</span>
          <ArrowLeft className="w-3.5 h-3.5" />
        </button>
      </div>
    );
  }

  if (spread.kind === 'toc') {
    const hikmas = BOOK_SPREADS.filter((s) => s.section === 'hikma');
    const ghaybiyyat = BOOK_SPREADS.filter((s) => s.section === 'ghaybiyyat');
    const backPages = BOOK_SPREADS.filter((s) => s.section === 'back');

    return (
      <div className="flex flex-col min-h-full py-6 px-6 sm:px-9 text-right">
        <div className="mb-6">
          <h3 className="font-classical text-2xl font-bold text-[#0E3125] dark:text-[#DEC07D] mb-2.5">
            ثالثاً · باب قِصار الحِكم والمواعظ
          </h3>
          <div className="divide-y divide-[#E4DAC8] dark:divide-[#2D2821]">
            {hikmas.map((item) => (
              <button
                key={item.pageNumber}
                type="button"
                onClick={() => onJumpToPage(item.pageNumber, undefined, undefined, 'قبل الفهرس')}
                className="w-full py-3 flex items-baseline justify-between gap-4 text-right group cursor-pointer focus:outline-none focus-visible:bg-[#C5A059]/10 rounded px-1 -mx-1 transition-colors"
              >
                <div className="min-w-0">
                  <p className="font-classical text-xl text-[#1E1A16] dark:text-[#F4EBDA] group-hover:text-[#0E3125] dark:group-hover:text-[#DEC07D] transition-colors">
                    {item.title}
                  </p>
                  <p className="font-modern text-xs text-[#736450] dark:text-[#A99E8D] mt-0.5 tabular-nums">
                    {item.refLabel} · ص المرجع {item.refPage}
                  </p>
                </div>
                <span className="font-classical text-xl text-[#9A7B3E] dark:text-[#DEC07D] tabular-nums shrink-0">
                  ص {toArabicDigits(item.pageNumber)}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="mb-6">
          <h3 className="font-classical text-2xl font-bold text-[#0E3125] dark:text-[#DEC07D] mb-2.5">
            رابعاً · باب الغيبيات والملاحم ({toArabicDigits(ghaybiyyat.length)} خطب)
          </h3>
          <div className="divide-y divide-[#E4DAC8] dark:divide-[#2D2821]">
            {ghaybiyyat.map((item) => (
              <button
                key={item.pageNumber}
                type="button"
                onClick={() => onJumpToPage(item.pageNumber, undefined, undefined, 'قبل الفهرس')}
                className="w-full py-3 flex items-baseline justify-between gap-4 text-right group cursor-pointer focus:outline-none focus-visible:bg-[#C5A059]/10 rounded px-1 -mx-1 transition-colors"
              >
                <div className="min-w-0">
                  <p className="font-classical text-xl text-[#1E1A16] dark:text-[#F4EBDA] group-hover:text-[#0E3125] dark:group-hover:text-[#DEC07D] transition-colors">
                    {item.title}
                  </p>
                  <p className="font-modern text-xs text-[#736450] dark:text-[#A99E8D] mt-0.5 tabular-nums">
                    {item.refLabel} · ص المرجع {item.refPage}
                  </p>
                </div>
                <span className="font-classical text-xl text-[#9A7B3E] dark:text-[#DEC07D] tabular-nums shrink-0">
                  ص {toArabicDigits(item.pageNumber)}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="pt-4 border-t border-[#D6CEBE] dark:border-[#322C24]">
          <h3 className="font-classical text-xl font-bold text-[#5C5246] dark:text-[#C9BFA9] mb-2">
            خاتمة الكتاب والملاحق
          </h3>
          <div className="divide-y divide-[#E4DAC8] dark:divide-[#2D2821]">
            {backPages.map((item) => (
              <button
                key={item.pageNumber}
                type="button"
                onClick={() => onJumpToPage(item.pageNumber, undefined, undefined, 'قبل الفهرس')}
                className="w-full py-3 flex items-baseline justify-between gap-4 text-right group cursor-pointer hover:bg-[#C5A059]/10 rounded px-1 -mx-1 transition-colors"
              >
                <span className="font-modern text-sm text-[#1E1A16] dark:text-[#EAE2D3] group-hover:text-[#0E3125] dark:group-hover:text-[#DEC07D]">
                  {item.title}
                </span>
                <span className="font-classical text-lg text-[#9A7B3E] dark:text-[#DEC07D] tabular-nums shrink-0">
                  ص {toArabicDigits(item.pageNumber)}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (spread.kind === 'back-index') {
    const terms = buildAllGlossaryTerms();
    const secondHalf = terms.slice(Math.ceil(terms.length / 2));

    return (
      <div className="flex flex-col min-h-full py-6 px-6 sm:px-9 text-right">
        <p className="font-modern text-xs text-[#9A7B3E] dark:text-[#DEC07D] mb-1">
          تتمّة المعجم التراثي
        </p>
        <h3 className="font-classical text-3xl font-bold text-[#1E1A16] dark:text-[#F4EBDA]">
          كشاف الألفاظ التراثية (ب)
        </h3>
        <div className="h-px w-full bg-[#D6CEBE] dark:bg-[#322C24] my-4" />
        <div className="divide-y divide-[#E4DAC8] dark:divide-[#2D2821]">
          {secondHalf.map((item) => (
            <button
              key={item.glossId}
              type="button"
              onClick={() =>
                onJumpToPage(item.pageNumber, item.sentenceId, item.glossId, 'كشاف الألفاظ')
              }
              className="w-full py-2.5 flex items-baseline justify-between gap-3 text-right hover:bg-[#C5A059]/10 px-1.5 -mx-1.5 rounded transition-colors cursor-pointer"
            >
              <div className="min-w-0">
                <span className="font-classical text-lg font-bold text-[#1E1A16] dark:text-[#F4EBDA]">
                  {item.term}
                </span>
                <span className="font-modern text-xs text-[#736450] dark:text-[#A99E8D] mr-2">
                  ({item.root}) · {item.modernSynonym}
                </span>
              </div>
              <span className="font-modern text-xs text-[#9A7B3E] dark:text-[#DEC07D] tabular-nums shrink-0">
                ص {toArabicDigits(item.pageNumber)}
              </span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  // colophon-errata left page
  return (
    <div className="flex flex-col min-h-full py-6 px-6 sm:px-9 text-right">
      <p className="font-modern text-xs text-[#9A7B3E] dark:text-[#DEC07D] mb-1">
        مشاركة القرّاء في الضبط
      </p>
      <h3 className="font-classical text-3xl font-bold text-[#1E1A16] dark:text-[#F4EBDA]">
        الإبلاغ عن أي سهوٍ مطبعي
      </h3>
      <div className="h-px w-20 bg-[#C5A059]/60 my-5" />
      <p className="font-modern text-sm leading-relaxed text-[#5C5246] dark:text-[#B8AB98]">
        نرحّب بأي ملاحظة تتعلق بتشكيل حرف أو علامة ترقيم أو وضوح شرح؛ ليُصحَّح النص فوراً في النسخة الرقمية ويُعتمَد للطبعة الورقية القادمة.
      </p>

      <button
        type="button"
        onClick={() => onOpenErrata(spread)}
        className="mt-6 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-[#0E3125] text-[#F8F4EC] font-modern text-sm font-medium hover:bg-[#144434] transition-colors cursor-pointer self-start"
      >
        <AlertCircle className="w-4 h-4 text-[#DEC07D]" />
        <span>إرسال ملاحظة تصويب</span>
      </button>

      {savedErrata.length > 0 && (
        <div className="mt-8 pt-5 border-t border-[#D6CEBE] dark:border-[#322C24]">
          <p className="font-modern text-xs font-medium text-[#736450] dark:text-[#A99E8D] mb-3">
            الملاحظات المرسَلة من هذا الجهاز ({toArabicDigits(savedErrata.length)})
          </p>
          <div className="divide-y divide-[#E4DAC8] dark:divide-[#2D2821] max-h-44 overflow-y-auto book-scroll">
            {savedErrata.slice(0, 5).map((rep) => (
              <div key={rep.id} className="py-2.5 text-xs font-modern">
                <p className="font-medium text-[#1E1A16] dark:text-[#EAE2D3]">
                  ص {toArabicDigits(rep.pageNumber)}
                  {rep.refLabel ? ` · ${rep.refLabel}` : ''}
                </p>
                <p className="text-[#5C5246] dark:text-[#B8AB98] mt-0.5 line-clamp-2">
                  {rep.note}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="mt-auto pt-6 text-center">
        <ChapterDivider className="w-28 mx-auto mb-3" />
        <p className="font-classical text-sm text-[#736450] dark:text-[#A99E8D]">
          تمّ بعون الله نموذجُ المراجعة التفاعلي
        </p>
      </div>
    </div>
  );
}
