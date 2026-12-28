import {useEffect, useState} from 'react';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Image as ImageIcon,
  X,
} from 'lucide-react';
import type {BookSentence, BookSpread} from '../types/book.ts';
import {
  buildCanonicalUrl,
  buildShareText,
  buildWhatsAppShareUrl,
  generateQuoteCardDataUrl,
} from '../utils/shareUtils.ts';

interface ShareModalProps {
  isOpen: boolean;
  spread: BookSpread;
  sentence?: BookSentence;
  onClose: () => void;
}

export function ShareModal({
  isOpen,
  spread,
  sentence,
  onClose,
}: ShareModalProps) {
  const [includeExplanation, setIncludeExplanation] = useState(true);
  const [includeLink, setIncludeLink] = useState(true);
  const [copied, setCopied] = useState(false);
  const [cardTheme, setCardTheme] = useState<'emerald' | 'ivory'>('emerald');
  const [cardUrl, setCardUrl] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [activeTab, setActiveTab] = useState<'share' | 'card'>('share');

  const activeSentence = sentence || spread.sentences[0];

  useEffect(() => {
    if (!isOpen) {
      setCopied(false);
      setCardUrl(null);
      setActiveTab('share');
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || activeTab !== 'card' || !activeSentence) return;
    let cancelled = false;
    setIsGenerating(true);
    generateQuoteCardDataUrl({
      spread,
      sentence: activeSentence,
      theme: cardTheme,
      includeExplanation,
    })
      .then((url) => {
        if (!cancelled) {
          setCardUrl(url);
          setIsGenerating(false);
        }
      })
      .catch(() => {
        if (!cancelled) setIsGenerating(false);
      });
    return () => {
      cancelled = true;
    };
  }, [isOpen, activeTab, activeSentence, spread, cardTheme, includeExplanation]);

  if (!isOpen) return null;

  const shareText = buildShareText({
    spread,
    sentence: activeSentence,
    includeExplanation,
    includeLink,
  });

  const directUrl = buildCanonicalUrl(
    activeSentence?.entrySlug || spread.routeSlug,
  );
  const whatsappUrl = buildWhatsAppShareUrl(shareText);

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDownloadCard = () => {
    if (!cardUrl) return;
    const a = document.createElement('a');
    a.href = cardUrl;
    a.download = `nahj-page-${spread.pageNumber}.png`;
    a.click();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-xs p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-modal-title"
    >
      <div
        className="w-full max-w-lg rounded-lg bg-[#F8F4EC] dark:bg-[#1C1814] border border-[#C5A059]/40 shadow-2xl overflow-hidden text-right"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-[#E4DAC8] dark:border-[#2F2922]">
          <div>
            <h2
              id="share-modal-title"
              className="font-classical text-2xl font-bold text-[#0E3125] dark:text-[#F4EBDA]"
            >
              نسخ ومشاركة عبر واتساب
            </h2>
            <p className="font-modern text-xs text-[#736450] dark:text-[#A99E8D] mt-0.5">
              {activeSentence?.entryLabel || spread.refLabel || spread.title}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="p-2 rounded-md text-[#6D604F] dark:text-[#A99E8D] hover:bg-[#EAE1D0] dark:hover:bg-[#2B251E] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Tabs */}
        {activeSentence && (
          <div className="px-6 pt-4">
            <div className="flex items-center gap-1 p-1 rounded-md bg-[#EAE1D0]/80 dark:bg-[#29231C]">
              <button
                type="button"
                onClick={() => setActiveTab('share')}
                className={`flex-1 py-2 text-xs font-modern font-medium rounded transition-colors cursor-pointer ${
                  activeTab === 'share'
                    ? 'bg-[#0E3125] text-[#F8F4EC]'
                    : 'text-[#5C5246] dark:text-[#B8AB98]'
                }`}
              >
                رابط ونص للواتساب
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('card')}
                className={`flex-1 py-2 text-xs font-modern font-medium rounded transition-colors cursor-pointer inline-flex items-center justify-center gap-1.5 ${
                  activeTab === 'card'
                    ? 'bg-[#0E3125] text-[#F8F4EC]'
                    : 'text-[#5C5246] dark:text-[#B8AB98]'
                }`}
              >
                <ImageIcon className="w-3.5 h-3.5" />
                <span>بطاقة اقتباس مصوّرة</span>
              </button>
            </div>
          </div>
        )}

        {/* Body */}
        <div className="p-6 max-h-[75vh] overflow-y-auto book-scroll">
          {activeTab === 'share' ? (
            <div className="space-y-4">
              {/* Options */}
              <div className="flex flex-wrap items-center gap-5 font-modern text-xs text-[#3B332A] dark:text-[#DDD2BE]">
                {activeSentence && (
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={includeExplanation}
                      onChange={(e) => setIncludeExplanation(e.target.checked)}
                      className="accent-[#0E3125] w-4 h-4 rounded"
                    />
                    <span>تضمين الشرح المعاصر</span>
                  </label>
                )}
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={includeLink}
                    onChange={(e) => setIncludeLink(e.target.checked)}
                    className="accent-[#0E3125] w-4 h-4 rounded"
                  />
                  <span>إرفاق رابط الكتاب المباشر</span>
                </label>
              </div>

              {/* Preview Box */}
              <div className="rounded-md p-4 bg-[#EFE7D8]/70 dark:bg-[#25201A] border border-[#DED2BC] dark:border-[#342E26]">
                <pre className="whitespace-pre-wrap font-classical text-base leading-[1.95] text-[#1E1A16] dark:text-[#EFE7D8] text-right">
                  {shareText}
                </pre>
              </div>

              {/* Direct link copy strip */}
              <div className="flex items-center justify-between gap-2 px-3 py-2 rounded bg-[#FFFFFF]/70 dark:bg-[#171410] border border-[#DED2BC] dark:border-[#342E26] text-xs font-modern">
                <span className="text-[#5C5246] dark:text-[#A99E8D] truncate dir-ltr text-left">
                  {directUrl}
                </span>
                <button
                  type="button"
                  onClick={() => handleCopy(directUrl)}
                  className="text-[#0E3125] dark:text-[#DEC07D] font-medium hover:underline shrink-0 cursor-pointer"
                >
                  نسخ الرابط
                </button>
              </div>

              {/* Primary actions */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 min-w-[160px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-md bg-[#0E3125] text-[#F8F4EC] font-modern text-sm font-medium hover:bg-[#144434] transition-colors whitespace-nowrap"
                >
                  <ExternalLink className="w-4 h-4 text-[#DEC07D]" />
                  <span>مشاركة عبر واتساب</span>
                </a>
                <button
                  type="button"
                  onClick={() => handleCopy(shareText)}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-md border border-[#C5A059]/60 text-[#1E1A16] dark:text-[#F4EBDA] font-modern text-sm font-medium hover:bg-[#C5A059]/15 transition-colors cursor-pointer whitespace-nowrap"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4 text-[#0E3125] dark:text-[#DEC07D]" />
                      <span>تمّ النسخ</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>نسخ النص الموثّق</span>
                    </>
                  )}
                </button>
              </div>

              <p className="font-modern text-[11px] text-[#736450] dark:text-[#A99E8D] leading-relaxed">
                عند لصق الرابط في واتساب يظهر عنوان الحكمة ومقتطفها تلقائياً بمعاينة فاخرة تقود القارئ إلى نفس الصفحة داخل الكتاب.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 font-modern text-xs">
                  <button
                    type="button"
                    onClick={() => setCardTheme('emerald')}
                    className={`px-3 py-1.5 rounded border cursor-pointer transition-colors ${
                      cardTheme === 'emerald'
                        ? 'bg-[#0E3125] text-[#F8F4EC] border-[#C5A059]'
                        : 'border-[#DED2BC] dark:border-[#342E26] text-[#5C5246] dark:text-[#B8AB98]'
                    }`}
                  >
                    خلفية زمردية مذهّبة
                  </button>
                  <button
                    type="button"
                    onClick={() => setCardTheme('ivory')}
                    className={`px-3 py-1.5 rounded border cursor-pointer transition-colors ${
                      cardTheme === 'ivory'
                        ? 'bg-[#EFE7D8] text-[#1E1A16] border-[#9A7B3E]'
                        : 'border-[#DED2BC] dark:border-[#342E26] text-[#5C5246] dark:text-[#B8AB98]'
                    }`}
                  >
                    ورق عاجي كلاسيكي
                  </button>
                </div>

                <label className="inline-flex items-center gap-2 font-modern text-xs text-[#3B332A] dark:text-[#DDD2BE] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={includeExplanation}
                    onChange={(e) => setIncludeExplanation(e.target.checked)}
                    className="accent-[#0E3125] w-4 h-4 rounded"
                  />
                  <span>مع الشرح</span>
                </label>
              </div>

              <div className="flex justify-center rounded-md bg-[#120F0C]/90 p-3 border border-[#C5A059]/30 min-h-[300px] items-center">
                {isGenerating ? (
                  <p className="font-modern text-xs text-[#DEC07D]">
                    جارٍ رسم البطاقة بدقة عالية…
                  </p>
                ) : cardUrl ? (
                  <img
                    src={cardUrl}
                    alt="بطاقة اقتباس جاهزة للمشاركة"
                    className="max-h-[380px] w-auto rounded shadow-xl"
                  />
                ) : (
                  <p className="font-modern text-xs text-[#CFC5B4]">
                    تعذّر إنشاء البطاقة حالياً.
                  </p>
                )}
              </div>

              <button
                type="button"
                disabled={!cardUrl || isGenerating}
                onClick={handleDownloadCard}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-md bg-[#0E3125] text-[#F8F4EC] font-modern text-sm font-medium hover:bg-[#144434] disabled:opacity-50 transition-colors cursor-pointer"
              >
                <Download className="w-4 h-4 text-[#DEC07D]" />
                <span>تحميل البطاقة (PNG لحالات واتساب)</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
