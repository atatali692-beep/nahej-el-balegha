export type BookSection = 'front' | 'khutba' | 'kitab' | 'hikma' | 'ghaybiyyat' | 'back';

export type VerificationStatus =
  | 'draft'
  | 'linguist_reviewed'
  | 'scholar_approved'
  | 'locked';

export type SpreadKind =
  | 'half-title'
  | 'title-colophon'
  | 'dedication'
  | 'preface'
  | 'toc'
  | 'content'
  | 'back-index'
  | 'colophon-errata';

export interface WordGloss {
  id: string;
  /** Exact substring inside the parent sentence text */
  match: string;
  /** Clean vocalized display term */
  term: string;
  /** Root in Arabic morphology */
  root: string;
  /** Exact meaning in this specific context */
  meaningInContext: string;
  /** Concise modern equivalent */
  modernSynonym: string;
}

export interface BookSentence {
  id: string;
  /** Optional label for individual sayings inside a page (e.g., الحكمة ١) */
  entryLabel?: string;
  /** Permanent slug for direct WhatsApp sharing of this exact saying/passage */
  entrySlug?: string;
  /** Reference number (Subhi al-Salih) if different from page ref */
  entryRefNum?: number;
  /** Locked classical vocalized text (read-only canonical text) */
  text: string;
  /** Coherent modern Arabic paraphrase explaining the entire sentence */
  modernExplanation: string;
  /** Marks sentences with multiple archaic words or complex metaphors */
  isComplexMetaphor?: boolean;
  /** Optional note explaining why literal word meanings alone aren't enough */
  metaphorNote?: string;
  /** Optional historical occasion or rhetorical insight */
  rhetoricalNote?: string;
  /** Individual archaic/difficult words linked inside this sentence */
  wordGlosses: WordGloss[];
}

export type TextCompleteness = 'full' | 'major-sections' | 'excerpt';

export interface BookSpread {
  /** Custom edition page number (starting from 1) */
  pageNumber: number;
  kind: SpreadKind;
  section: BookSection;
  /** URL slug for deep linking, e.g. 'khutba/1', 'kitab/53', 'hikma/1' */
  routeSlug: string;
  /** Short running header label */
  runningTitle: string;
  /** Main display title */
  title: string;
  /** Optional subtitle / opening summary */
  subtitle?: string;
  /** Canonical reference edition label (e.g. صبحي الصالح: الخطبة ١) */
  refLabel?: string;
  /** Canonical reference page number (e.g. ٣٩) */
  refPage?: string;
  /** Canonical reference numeric entry ID */
  refNumber?: number;
  /** Explicit scholarly completeness state against Subhi al-Salih edition */
  completeness?: TextCompleteness;
  /** Verification pipeline status */
  verificationStatus: VerificationStatus;
  /** Content checksum for zero-error lock */
  integrityCode?: string;
  /** Audio metadata (optional tracks for classical reading & spoken commentary) */
  hasAudioReady?: boolean;
  audioDurationLabel?: string;
  /** Body sentences (for content spreads) */
  sentences: BookSentence[];
}

export interface ReaderPreferences {
  fontSizeScale: number; // 0.9 to 1.35
  showWordUnderlines: boolean;
  nightMode: boolean;
  bookmarkPage: number | null;
  lastVisitedPage: number;
  audioRate: number;
}

export interface ErrataReport {
  id: string;
  pageNumber: number;
  refLabel?: string;
  sentenceId?: string;
  excerpt: string;
  note: string;
  reporterName?: string;
  createdAt: string;
}

export interface BookEditionMetadata {
  title: string;
  subtitle: string;
  author: string;
  compiler: string;
  editor: string;
  editorShort: string;
  editionName: string;
  editionNumber: string;
  referenceEdition: string;
  yearHijri: string;
  yearGregorian: string;
  publisherNote: string;
}
