import {useState} from 'react';
import {ArrowLeft, BookOpenCheck, CheckCircle2, Clock, Layers, X} from 'lucide-react';
import {
  MASTER_CATALOG,
  MASTER_EDITION_STATS,
  resolveCatalogPageNumber,
  type MasterChapterUnit,
} from '../data/masterCatalog.ts';
import {BOOK_SPREADS} from '../data/nahjData.ts';
import {toArabicDigits} from '../utils/shareUtils.ts';

interface MasterCatalogModalProps {
  isOpen: boolean;
  onClose: () => void;
  onJumpToPage: (pageNumber: number, label?: string) => void;
}

const SECTION_FILTERS: Array<{
  key: 'all' | MasterChapterUnit['section'];
  label: string;
}> = [
  {key: 'all', label: 'الكل'},
  {key: 'khutba', label: 'الخُطب (٢٤١)'},
  {key: 'kitab', label: 'الكتب (٧٩)'},
  {key: 'hikma', label: 'الحِكم (٤٨٠)'},
  {key: 'ghaybiyyat', label: 'الغيبيات (٨)'},
];

export function MasterCatalogModal({
  isOpen,
  onClose,
  onJumpToPage,
}: MasterCatalogModalProps) {
  const [filter, setFilter] = useState<'all' | MasterChapterUnit['section']>('all');

  if (!isOpen) return null;

  const liveKhutbas = new Set(
    BOOK_SPREADS.filter((s) => s.section === 'khutba' || s.section === 'ghaybiyyat').map(
      (s) => s.refNumber,
    ),
  ).size;
  const liveKitabs = new Set(
    BOOK_SPREADS.filter((s) => s.section === 'kitab').map((s) => s.refNumber),
  ).size;
  const liveHikmas = new Set(
    BOOK_SPREADS.filter((s) => s.section === 'hikma').flatMap((s) =>
      s.sentences.map((st) => st.entryRefNum).filter((n): n is number => typeof n === 'number'),
    ),
  ).size;
  const liveGhaybiyyat = BOOK_SPREADS.filter((s) => s.section === 'ghaybiyyat').length;

  const visibleUnits =
    filter === 'all'
      ? MASTER_CATALOG
      : MASTER_CATALOG.filter((u) => u.section === filter);

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/70 backdrop-blur-xs p-3 sm:p-6 pt-10 sm:pt-14"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="catalog-modal-title"
    >
      <div
        className="w-full max-w-3xl max-h-[85dvh] flex flex-col rounded-lg bg-[#F8F4EC] dark:bg-[#1C1814] border border-[#C5A059]/45 shadow-2xl overflow-hidden text-right"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="shrink-0 flex items-center justify-between gap-3 px-5 py-4 border-b border-[#E4DAC8] dark:border-[#2F2922] bg-[#0E3125] text-[#F8F4EC]">
          <div>
            <h2
              id="catalog-modal-title"
              className="font-classical text-2xl sm:text-3xl font-bold text-[#DEC07D]"
            >
              خارطة الكتاب الكاملة (من الألف إلى الياء)
            </h2>
            <p className="font-modern text-xs text-[#D6CCB9] mt-0.5">
              {MASTER_EDITION_STATS.editionOwner} · مطابقة د. صبحي الصالح · {toArabicDigits(BOOK_SPREADS.length)} صفحة منجزة الآن
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق الخارطة"
            className="p-1.5 rounded text-[#E6D9BF] hover:bg-[#184434] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Summary Strip */}
        <div className="shrink-0 grid grid-cols-2 sm:grid-cols-4 gap-2 px-5 py-3 bg-[#EFE7D8]/70 dark:bg-[#231F1A] border-b border-[#E4DAC8] dark:border-[#2F2922] font-modern text-xs">
          <div>
            <span className="text-[#736450] dark:text-[#A99E8D] block">باب الخُطب</span>
            <strong className="text-[#0E3125] dark:text-[#F4EBDA] text-sm tabular-nums">
              {toArabicDigits(liveKhutbas)} / {toArabicDigits(MASTER_EDITION_STATS.totalCanonicalSermons)} خطبة
            </strong>
          </div>
          <div>
            <span className="text-[#736450] dark:text-[#A99E8D] block">باب الكتب</span>
            <strong className="text-[#0E3125] dark:text-[#F4EBDA] text-sm tabular-nums">
              {toArabicDigits(liveKitabs)} / {toArabicDigits(MASTER_EDITION_STATS.totalCanonicalLetters)} كتاباً
            </strong>
          </div>
          <div>
            <span className="text-[#736450] dark:text-[#A99E8D] block">باب الحِكم</span>
            <strong className="text-[#0E3125] dark:text-[#F4EBDA] text-sm tabular-nums">
              {toArabicDigits(liveHikmas)} / {toArabicDigits(MASTER_EDITION_STATS.totalCanonicalSayings)} حكمة
            </strong>
          </div>
          <div>
            <span className="text-[#736450] dark:text-[#A99E8D] block">باب الغيبيات</span>
            <strong className="text-[#8A6B2F] dark:text-[#DEC07D] text-sm tabular-nums">
              {toArabicDigits(liveGhaybiyyat)} / {toArabicDigits(MASTER_EDITION_STATS.curatedGhaybiyyatCount)} مكتملة
            </strong>
          </div>
        </div>

        {/* Filters */}
        <div className="shrink-0 flex flex-wrap items-center gap-1.5 px-5 py-3 border-b border-[#E4DAC8] dark:border-[#2F2922] font-modern text-xs">
          {SECTION_FILTERS.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setFilter(item.key)}
              className={`px-3 py-1.5 rounded transition-colors cursor-pointer whitespace-nowrap ${
                filter === item.key
                  ? 'bg-[#0E3125] text-[#F8F4EC] font-semibold'
                  : 'bg-[#EAE1D0]/70 dark:bg-[#2A241D] text-[#494035] dark:text-[#C9BFA9] hover:bg-[#DFD2BA] dark:hover:bg-[#342C24]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Units list */}
        <div className="flex-1 min-h-0 overflow-y-auto book-scroll px-5 py-4 space-y-4">
          <div className="flex items-start gap-2.5 p-3 rounded bg-[#F1E8D7]/80 dark:bg-[#27221B] border border-[#C5A059]/30 font-modern text-xs leading-relaxed text-[#433729] dark:text-[#D8CBB6]">
            <Layers className="w-4 h-4 text-[#8A6B2F] dark:text-[#DEC07D] shrink-0 mt-0.5" />
            <span>
              تضم الطبعة الكاملة <strong>{toArabicDigits(MASTER_EDITION_STATS.totalCanonicalEntries)} نصّاً</strong> ({MASTER_EDITION_STATS.estimatedPrintedPages}). الأقسام المميّزة بعلامة <strong>جاهز</strong> أو <strong>نصوص محقّقة</strong> مفتوحة للقراءة والشرح والقاموس الآن، وبقية المراحل مجدوَلة للإدخال والتحقيق تباعاً دون أي نصوص غير موثّقة.
            </span>
          </div>

          <div className="space-y-3">
            {visibleUnits.map((unit) => {
              const isReady = unit.status === 'ready';
              const isPartial = unit.status === 'partial';
              return (
                <article
                  key={unit.id}
                  className="rounded-md border border-[#E0D5C0] dark:border-[#322C24] bg-white/60 dark:bg-[#211D18] p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="font-classical text-xl font-bold text-[#0E3125] dark:text-[#F4EBDA]">
                        {unit.title}
                      </h3>
                      <p className="font-modern text-xs text-[#736450] dark:text-[#A99E8D] mt-0.5 tabular-nums">
                        {unit.refRange} · صبحي الصالح {unit.subhiPages}
                      </p>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-modern font-semibold shrink-0 ${
                        isReady
                          ? 'bg-[#0E3125]/12 text-[#0E3125] dark:bg-[#DEC07D]/18 dark:text-[#DEC07D]'
                          : isPartial
                            ? 'bg-[#C5A059]/20 text-[#7A5D24] dark:text-[#E5C982]'
                            : 'bg-[#E6DED0] text-[#5C5246] dark:bg-[#2E2821] dark:text-[#B8AB98]'
                      }`}
                    >
                      {isReady ? (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      ) : isPartial ? (
                        <BookOpenCheck className="w-3.5 h-3.5" />
                      ) : (
                        <Clock className="w-3.5 h-3.5" />
                      )}
                      <span>
                        {isReady
                          ? 'مكتمل وجاهز'
                          : isPartial
                            ? 'قيد التوسعة (نصوص محقّقة)'
                            : 'مجدوَل للتحقيق'}
                      </span>
                    </span>
                  </div>

                  <p className="font-modern text-xs sm:text-sm leading-relaxed text-[#494035] dark:text-[#CFC4B2] mt-2">
                    {unit.description}
                  </p>

                  {unit.liveEntries && unit.liveEntries.length > 0 && (
                    <div className="mt-3 pt-2.5 border-t border-[#EAE1D0] dark:border-[#302A22] flex flex-wrap gap-1.5">
                      {unit.liveEntries.map((entry) => {
                        const pageNum = resolveCatalogPageNumber(entry.slug);
                        if (!pageNum) return null;
                        return (
                          <button
                            key={`${unit.id}-${entry.slug}`}
                            type="button"
                            onClick={() => {
                              onJumpToPage(pageNum, 'قبل الخارطة');
                              onClose();
                            }}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#F5EFE2] dark:bg-[#2C261F] hover:bg-[#0E3125] hover:text-[#F8F4EC] dark:hover:bg-[#C5A059] dark:hover:text-[#0E241B] text-[11px] font-modern text-[#1E1A16] dark:text-[#EAE2D3] border border-[#DFD2BA] dark:border-[#3C342A] transition-colors cursor-pointer"
                          >
                            <span>{entry.label}</span>
                            <span className="opacity-75 tabular-nums">
                              (ص {toArabicDigits(pageNum)})
                            </span>
                            <ArrowLeft className="w-3 h-3 shrink-0" />
                          </button>
                        );
                      })}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
