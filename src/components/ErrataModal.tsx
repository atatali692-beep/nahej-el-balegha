import {useState} from 'react';
import {Check, X} from 'lucide-react';
import type {BookSentence, BookSpread, ErrataReport} from '../types/book.ts';
import {toArabicDigits} from '../utils/shareUtils.ts';

interface ErrataModalProps {
  isOpen: boolean;
  spread: BookSpread;
  sentence?: BookSentence;
  onClose: () => void;
  onSubmitted: (report: ErrataReport) => void;
}

export function ErrataModal({
  isOpen,
  spread,
  sentence,
  onClose,
  onSubmitted,
}: ErrataModalProps) {
  const [note, setNote] = useState('');
  const [reporterName, setReporterName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  if (!isOpen) return null;

  const handleClose = () => {
    setDone(false);
    setError(null);
    setNote('');
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (note.trim().length < 4) {
      setError('يرجى كتابة وصف مختصر للملاحظة أو الحركة المراد مراجعتها.');
      return;
    }
    setError(null);
    setIsSubmitting(true);

    const payload = {
      pageNumber: spread.pageNumber,
      refLabel: sentence?.entryLabel || spread.refLabel || spread.title,
      sentenceId: sentence?.id,
      excerpt: sentence ? sentence.text.slice(0, 140) : spread.title,
      note: note.trim(),
      reporterName: reporterName.trim() || undefined,
    };

    try {
      const res = await fetch('/api/errata', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const data = (await res.json()) as {report: ErrataReport};
        onSubmitted(data.report);
      } else {
        onSubmitted({
          id: `LOCAL-${Date.now()}`,
          ...payload,
          createdAt: new Date().toISOString(),
        });
      }
    } catch {
      // Offline fallback: store cleanly locally
      onSubmitted({
        id: `LOCAL-${Date.now()}`,
        ...payload,
        createdAt: new Date().toISOString(),
      });
    } finally {
      setIsSubmitting(false);
      setDone(true);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-xs p-4"
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="errata-modal-title"
    >
      <div
        className="w-full max-w-md rounded-lg bg-[#F8F4EC] dark:bg-[#1C1814] border border-[#C5A059]/40 shadow-2xl overflow-hidden text-right"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 px-6 py-4 border-b border-[#E4DAC8] dark:border-[#2F2922]">
          <h2
            id="errata-modal-title"
            className="font-classical text-2xl font-bold text-[#0E3125] dark:text-[#F4EBDA]"
          >
            الإبلاغ عن خطأ مطبعي
          </h2>
          <button
            type="button"
            onClick={handleClose}
            aria-label="إغلاق"
            className="p-1.5 rounded text-[#6D604F] dark:text-[#A99E8D] hover:bg-[#EAE1D0] dark:hover:bg-[#2B251E] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          {done ? (
            <div className="text-center py-4 space-y-3">
              <div className="w-11 h-11 rounded-full bg-[#0E3125] text-[#DEC07D] flex items-center justify-center mx-auto">
                <Check className="w-5 h-5" />
              </div>
              <p className="font-classical text-xl font-bold text-[#1E1A16] dark:text-[#F4EBDA]">
                جزاكم الله خيراً على مساهمتكم في الضبط
              </p>
              <p className="font-modern text-xs text-[#5C5246] dark:text-[#B8AB98] leading-relaxed">
                سُجّلت ملاحظتكم على الصفحة {toArabicDigits(spread.pageNumber)} لإحالتها إلى لجنة المراجعة قبل التحديث القادم والطبعة الورقية.
              </p>
              <button
                type="button"
                onClick={handleClose}
                className="mt-3 px-6 py-2 rounded bg-[#0E3125] text-[#F8F4EC] font-modern text-xs font-medium cursor-pointer"
              >
                عودة إلى الكتاب
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 font-modern">
              <div className="p-3 rounded bg-[#EFE7D8]/75 dark:bg-[#25201A] border border-[#DED2BC] dark:border-[#342E26] text-xs">
                <p className="font-medium text-[#0E3125] dark:text-[#DEC07D]">
                  صفحة {toArabicDigits(spread.pageNumber)} ·{' '}
                  {sentence?.entryLabel || spread.refLabel || spread.title}
                </p>
                {sentence && (
                  <p className="font-classical text-sm text-[#3B332A] dark:text-[#DDD2BE] mt-1 line-clamp-2">
                    {sentence.text}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-[#3B332A] dark:text-[#DDD2BE] mb-1.5">
                  وصف الملاحظة أو التشكيل المقترح *
                </label>
                <textarea
                  rows={3}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="مثال: حركة آخر كلمة… أو اقتراح توضيح لفظ…"
                  className="w-full px-3 py-2 rounded bg-white/80 dark:bg-[#14110E] border border-[#DED2BC] dark:border-[#342E26] text-sm text-[#1E1A16] dark:text-[#F4EBDA] focus:outline-none focus:ring-2 focus:ring-[#C5A059]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#3B332A] dark:text-[#DDD2BE] mb-1.5">
                  الاسم الكريم (اختياري)
                </label>
                <input
                  type="text"
                  value={reporterName}
                  onChange={(e) => setReporterName(e.target.value)}
                  placeholder="للتوثيق في سجل المراجعة"
                  className="w-full px-3 py-2 rounded bg-white/80 dark:bg-[#14110E] border border-[#DED2BC] dark:border-[#342E26] text-sm text-[#1E1A16] dark:text-[#F4EBDA] focus:outline-none focus:ring-2 focus:ring-[#C5A059]"
                />
              </div>

              {error && (
                <p className="text-xs text-[#8A2424] dark:text-[#E5989B]">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-2.5 rounded bg-[#0E3125] text-[#F8F4EC] text-sm font-medium hover:bg-[#144434] disabled:opacity-60 transition-colors cursor-pointer"
              >
                {isSubmitting ? 'جارٍ الإرسال…' : 'إرسال إلى لجنة التحقيق'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
