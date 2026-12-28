import {findSpreadBySlug} from './nahjData.ts';

export interface MasterCatalogEntryRef {
  label: string;
  slug: string;
  refPage: string;
}

export interface MasterChapterUnit {
  id: string;
  section: 'front' | 'khutba' | 'kitab' | 'hikma' | 'ghaybiyyat' | 'back';
  title: string;
  refRange: string;
  subhiPages: string;
  description: string;
  status: 'ready' | 'partial' | 'planned';
  liveEntries?: MasterCatalogEntryRef[];
  entryCount: number;
}

export interface MasterEditionStats {
  totalCanonicalSermons: number;
  totalCanonicalLetters: number;
  totalCanonicalSayings: number;
  totalCanonicalEntries: number;
  curatedGhaybiyyatCount: number;
  estimatedPrintedPages: string;
  editionOwner: string;
}

export function resolveCatalogPageNumber(slug: string): number | undefined {
  return findSpreadBySlug(slug)?.pageNumber;
}

export const MASTER_EDITION_STATS: MasterEditionStats = {
  totalCanonicalSermons: 241,
  totalCanonicalLetters: 79,
  totalCanonicalSayings: 480,
  totalCanonicalEntries: 800,
  curatedGhaybiyyatCount: 8,
  estimatedPrintedPages: '٥٨٠ — ٦٢٠ ص (بصفحتين متقابلتين: متن + شرح)',
  editionOwner: 'ترتيب وإعداد وتصنيف: علي الأتات',
};

/**
 * Complete A-to-Z engineering architecture of Nahj al-Balagha aligned with
 * Dr. Subhi al-Salih's canonical edition (241 sermons, 79 letters, 480 sayings).
 * Uses stable route slugs resolved dynamically to exact page numbers — never stale!
 */
export const MASTER_CATALOG: MasterChapterUnit[] = [
  {
    id: 'front-matter',
    section: 'front',
    title: 'المقدّمات والمنهجية والفهرس',
    refRange: 'الصفحات التمهيدية',
    subhiPages: 'مدخل الطبعة',
    description:
      'الغلاف الجلدي الزمردي، صفحة العنوان والتوثيق باسم علي الأتات، الإهداء، دليل القراءة المزدوجة، والفهرس التفاعلي.',
    status: 'ready',
    entryCount: 5,
    liveEntries: [
      {label: 'صفحة العنوان وبيانات الطبعة', slug: 'title-colophon', refPage: '—'},
      {label: 'مقدّمة الطبعة ومنهجيّة القراءة', slug: 'preface', refPage: '—'},
      {label: 'فهرس الكتاب التفاعلي', slug: 'toc', refPage: '—'},
    ],
  },
  {
    id: 'khutba-1-30',
    section: 'khutba',
    title: 'الخُطب ١ — ٣٠ · التوحيد، الشقشقية، وبدايات الفتنة',
    refRange: 'خ ١ — ٣٠',
    subhiPages: 'ص ٣٩ — ٧٤',
    description:
      'مطلع التوحيد والتنزيه (خ ١)، الخطبة الشقشقية (خ ٣)، خطب الجمل والصفين الأولى، وتوجيهات الجهاد والإصلاح.',
    status: 'partial',
    entryCount: 30,
    liveEntries: [
      {label: 'الخطبة ١: التوحيد والخلق والملائكة والنبوة والحج (٦ ص)', slug: 'khutba/1', refPage: '٣٩ — ٤٧'},
      {label: 'الخطبة ٣: الشقشقية — كاملةً غير مختصرة (٤ ص)', slug: 'khutba/3', refPage: '٤٨ — ٥٠'},
      {label: 'الخطبة ١٣: نبوءة مسجد البصرة (ضمن الغيبيات)', slug: 'ghaybiyyat/13', refPage: '٥٥'},
    ],
  },
  {
    id: 'khutba-31-70',
    section: 'khutba',
    title: 'الخُطب ٣١ — ٧٠ · القتال على الحق والنهي عن الفرقة',
    refRange: 'خ ٣١ — ٧٠',
    subhiPages: 'ص ٧٥ — ١٠٥',
    description:
      'خطب صفين والنهروان، التحذير من الهوى، الاستعداد للآخرة، ومعايير الثبات عند التباس الحق بالباطل.',
    status: 'planned',
    entryCount: 40,
  },
  {
    id: 'khutba-71-110',
    section: 'khutba',
    title: 'الخُطب ٧١ — ١١٠ · الغرّاء، الأشباح، وبشائر الهداية',
    refRange: 'خ ٧١ — ١١٠',
    subhiPages: 'ص ١٠٦ — ١٦٢',
    description:
      'الخطبة الغرّاء (خ ٨٣)، خطبة الأشباح (خ ٩١)، خطبة البصائر (خ ٩٣)، راية الحق ونجوم الهدى (خ ١٠٠)، والصلوات على النبي (خ ١٠١).',
    status: 'partial',
    entryCount: 40,
    liveEntries: [
      {label: 'الخطبة ٨٣: الخطبة الغرّاء — موسّعة (٣ ص)', slug: 'khutba/83', refPage: '١٠٧ — ١١٠'},
      {label: 'الخطبة ٩١: خطبة الأشباح — موسّعة (٤ ص)', slug: 'khutba/91', refPage: '١٢٤ — ١٣٢'},
      {label: 'الخطبة ٩٣: سلوني قبل أن تفقدوني (ضمن الغيبيات)', slug: 'ghaybiyyat/93', refPage: '١٣٧'},
      {label: 'الخطبة ١٠٠: راية الحق ونجوم الهدى (ضمن الغيبيات)', slug: 'ghaybiyyat/100', refPage: '١٤٥'},
    ],
  },
  {
    id: 'khutba-111-160',
    section: 'khutba',
    title: 'الخُطب ١١١ — ١٦٠ · صفوف القتال والملاحم واستنطاق القرآن',
    refRange: 'خ ١١١ — ١٦٠',
    subhiPages: 'ص ١٦٣ — ٢٢٩',
    description:
      'تنظيم الصفوف بصفين، خطب الملاحم الكبرى بالبصرة والكوفة، بيان ميزان الحق والعدل وإحياء الكتاب والسنّة.',
    status: 'partial',
    entryCount: 50,
    liveEntries: [
      {label: 'الخطبة ١٢٨: الملاحم وعلم الغيب (ضمن الغيبيات)', slug: 'ghaybiyyat/128', refPage: '١٨٣'},
      {label: 'الخطبة ١٣٨: بشارة العدل وإحياء الكتاب (ضمن الغيبيات)', slug: 'ghaybiyyat/138', refPage: '١٩٥'},
      {label: 'الخطبة ١٥٠: الإيماء إلى الملاحم (ضمن الغيبيات)', slug: 'ghaybiyyat/150', refPage: '٢٠٨'},
      {label: 'الخطبة ١٥٨: استنطاق القرآن ومآل الدول (ضمن الغيبيات)', slug: 'ghaybiyyat/158', refPage: '٢٢٣'},
    ],
  },
  {
    id: 'khutba-161-195',
    section: 'khutba',
    title: 'الخُطب ١٦١ — ١٩٥ · التوحيد الدقيق والقاصعة وهمّام',
    refRange: 'خ ١٦١ — ١٩٥',
    subhiPages: 'ص ٢٣٠ — ٣٠٩',
    description:
      'خطبة الغيبيات (خ ١٨٧)، والخطبة القاصعة (خ ١٩٢)، وخطبة همّام الجامعة في صفات المتّقين (خ ١٩٣).',
    status: 'partial',
    entryCount: 35,
    liveEntries: [
      {label: 'الخطبة ١٨٧: المعروفون في السماء (ضمن الغيبيات)', slug: 'ghaybiyyat/187', refPage: '٢٧٧'},
      {label: 'الخطبة ١٩٢: الخطبة القاصعة — موسّعة (٤ ص)', slug: 'khutba/192', refPage: '٢٨٥ — ٣٠٣'},
      {label: 'الخطبة ١٩٣: خطبة همّام (المتّقين) — موسّعة (٤ ص)', slug: 'khutba/193', refPage: '٣٠٣ — ٣٠٨'},
    ],
  },
  {
    id: 'khutba-196-241',
    section: 'khutba',
    title: 'الخُطب ١٩٦ — ٢٤١ · الزهد والوعظ ومراثي النبي والزهراء',
    refRange: 'خ ١٩٦ — ٢٤١',
    subhiPages: 'ص ٣١٠ — ٣٦٤',
    description:
      'خطب ختام الدنيا والآخرة، المحاسبة والتقوى، مراثي رسول الله (ص) ووصايا العفو والسماحة.',
    status: 'planned',
    entryCount: 46,
  },
  {
    id: 'kitab-1-30',
    section: 'kitab',
    title: 'الكتب ١ — ٣٠ · المكاتبات السياسية والدعوة للوحدة',
    refRange: 'ك ١ — ٣٠',
    subhiPages: 'ص ٣٦٥ — ٣٩١',
    description:
      'رسائل الإمام إلى أهل الأمصار والأمراء والقادة في أصول البيعة والعدل وحقن الدماء.',
    status: 'planned',
    entryCount: 30,
  },
  {
    id: 'kitab-31-52',
    section: 'kitab',
    title: 'الكتب ٣١ — ٥٢ · الوصايا التربوية وأصول الإدارة والحُكم',
    refRange: 'ك ٣١ — ٥٢',
    subhiPages: 'ص ٣٩٢ — ٤٢٦',
    description:
      'يتقدّمها كتاب الإمام الجامع في وصيته لولده الحسن (ع) ورسالته إلى عثمان بن حنيف (ك ٤٥) ووصيته للحسن والحسين (ك ٤٧).',
    status: 'partial',
    entryCount: 22,
    liveEntries: [
      {label: 'الكتاب ٣١ (١/٣): الاستهلال والتقوى والتوحيد', slug: 'kitab/31', refPage: '٣٩٢ — ٣٩٥'},
      {label: 'الكتاب ٣١ (٢/٣): الاعتبار بالتاريخ والميزان الذهبي', slug: 'kitab/31-part2', refPage: '٣٩٣ — ٤٠١'},
      {label: 'الكتاب ٣١ (٣/٣): الغاية من الوجود وعزّة الحرية', slug: 'kitab/31-part3', refPage: '٣٩٨ — ٤٠٥'},
      {label: 'الكتاب ٤٥ (١/٣): عتاب الوليمة وميزان القدوة', slug: 'kitab/45', refPage: '٤١٦ — ٤١٧'},
      {label: 'الكتاب ٤٥ (٢/٣): التضامن مع الجائعين وترك الترف', slug: 'kitab/45-part2', refPage: '٤١٧ — ٤١٨'},
      {label: 'الكتاب ٤٥ (٣/٣): الشجرة البرية ووداع الدنيا', slug: 'kitab/45-part3', refPage: '٤١٨ — ٤١٩'},
      {label: 'الكتاب ٤٧: وصيته للحسن والحسين (ع)', slug: 'kitab/47', refPage: '٤٢١'},
    ],
  },
  {
    id: 'kitab-53-79',
    section: 'kitab',
    title: 'الكتب ٥٣ — ٧٩ · عهد مالك الأشتر ورسائل العدالة',
    refRange: 'ك ٥٣ — ٧٩',
    subhiPages: 'ص ٤٢٧ — ٤٦٦',
    description:
      'الوثيقة الدستورية الخالدة إلى مالك الأشتر النخعي عند توليته مصر، وبقية الرسائل إلى العمال والقضاة ومنها ك ٦١ لكميل بن زياد.',
    status: 'partial',
    entryCount: 27,
    liveEntries: [
      {label: 'الكتاب ٥٣ (١/٤): الديباجة والرحمة والمساواة', slug: 'kitab/53', refPage: '٤٢٧ — ٤٢٨'},
      {label: 'الكتاب ٥٣ (٢/٤): استقلال القضاء ونزاهة القضاة', slug: 'kitab/53-part2', refPage: '٤٣٤ — ٤٣٥'},
      {label: 'الكتاب ٥٣ (٣/٤): الخراج وعمارة الأرض والفقراء', slug: 'kitab/53-part3', refPage: '٤٣٧ — ٤٣٩'},
      {label: 'الكتاب ٥٣ (٤/٤): باب الحاكم المفتوح ونزاهة العهد', slug: 'kitab/53-part4', refPage: '٤٤١ — ٤٤٤'},
      {label: 'الكتاب ٦١: رسالته إلى كميل بن زياد', slug: 'kitab/61', refPage: '٤٥٠'},
    ],
  },
  {
    id: 'hikma-1-100',
    section: 'hikma',
    title: 'الحِكم ١ — ١٠٠ · بواكير الحِكمة وضبط النفس',
    refRange: 'ح ١ — ١٠٠',
    subhiPages: 'ص ٤٦٩ — ٤٨٦',
    description:
      'أولى الحكم المأثورة: آداب الفتنة، الطمع، الفقر والغنى، قيمة الإنسان بعمله، وحسن الصحبة.',
    status: 'ready',
    entryCount: 100,
    liveEntries: [
      {label: 'الحِكم ١ — ٣: الفتنة والطمع وحكم النفس', slug: 'hikma/1', refPage: '٤٦٩'},
      {label: 'الحِكم ٤ — ٥: العقل والمشورة والعزيمة', slug: 'hikma/4', refPage: '٤٧٠'},
      {label: 'الحِكم ٦ — ٨: حفظ السرّ والصدقة وخلق الإنسان', slug: 'hikma/6', refPage: '٤٧٠'},
      {label: 'الحِكم ٩ — ١١: تقلّب الدنيا والعفو عند المقدرة', slug: 'hikma/9', refPage: '٤٧٠'},
      {label: 'الحِكم ١٢ — ١٤: الإخوان وشكر النعم', slug: 'hikma/12', refPage: '٤٧٠'},
      {label: 'الحِكم ١٥ — ١٧: المقادير وسياق الأحكام', slug: 'hikma/15', refPage: '٤٧١'},
      {label: 'الحِكم ١٨ — ٢٠: الأجل وإقالة ذوي المروءات', slug: 'hikma/18', refPage: '٤٧١'},
      {label: 'الحِكم ٢١ — ٢٣: الفرص والثبات وميزان العمل', slug: 'hikma/21', refPage: '٤٧١ — ٤٧٢'},
      {label: 'الحِكم ٢٤ — ٢٦: الإغاثة والاستدراج وفلتات اللسان', slug: 'hikma/24', refPage: '٤٧٢'},
      {label: 'الحِكم ٢٧ — ٣٠: إخفاء الزهد وقرب الأجل والستر', slug: 'hikma/27', refPage: '٤٧٢'},
      {label: 'الحِكمة ٣١: دعائم الإيمان الأربع وشُعبها', slug: 'hikma/31', refPage: '٤٧٣ — ٤٧٤'},
      {label: 'الحِكم ٣٢ — ٣٤: السماحة والاقتصاد وترك المنى', slug: 'hikma/32', refPage: '٤٧٤'},
      {label: 'الحِكم ٣٥ — ٣٧: طول الأمل ودهاقين الأنبار', slug: 'hikma/35', refPage: '٤٧٤'},
      {label: 'الحِكمة ٣٨: وصيّة الأربع والأربع للحسن', slug: 'hikma/38', refPage: '٤٧٥'},
      {label: 'الحِكم ٣٩ — ٤٠: الفرائض ولسان العاقل', slug: 'hikma/39', refPage: '٤٧٥'},
      {label: 'الحِكم ٤١ — ٤٢: العقل والمرض وحطّ السيئات', slug: 'hikma/41', refPage: '٤٧٥ — ٤٧٦'},
      {label: 'الحِكم ٤٣ — ٤٥: خبّاب بن الأرت والقانع والولاء', slug: 'hikma/43', refPage: '٤٧٦'},
      {label: 'الحِكم ٤٦ — ٤٨: العُجب وموازين الشخصية والحزم', slug: 'hikma/46', refPage: '٤٧٦ — ٤٧٧'},
      {label: 'الحِكم ٤٩ — ٥١: تأليف القلوب وستر العيوب', slug: 'hikma/49', refPage: '٤٧٧'},
      {label: 'الحِكم ٥٢ — ٥٥: العفو والسخاء والعقل وصنفا الصبر', slug: 'hikma/52', refPage: '٤٧٧ — ٤٧٨'},
      {label: 'الحِكم ٥٦ — ٦٠: الغربة والقناعة والمال واللسان', slug: 'hikma/56', refPage: '٤٧٨'},
      {label: 'الحِكم ٦١ — ٦٥: التحية والشفيع وغفلة الدنيا', slug: 'hikma/61', refPage: '٤٧٨ — ٤٧٩'},
      {label: 'الحِكم ٦٦ — ٧٠: حفظ الكرامة وبذل القليل والاعتدال', slug: 'hikma/66', refPage: '٤٧٩'},
      {label: 'الحِكم ٧١ — ٧٣: كمال العقل والدهر وتأديب النفس', slug: 'hikma/71', refPage: '٤٧٩ — ٤٨٠'},
      {label: 'الحِكم ٧٤ — ٧٦: نَفَس المرء والمعدود واشتباه الأمور', slug: 'hikma/74', refPage: '٤٨٠'},
      {label: 'الحِكمة ٧٧: خبر ضرار بن ضمرة وخطاب الدنيا', slug: 'hikma/77', refPage: '٤٨٠ — ٤٨١'},
      {label: 'الحِكمة ٧٨: القضاء والقدر وحرية الاختيار', slug: 'hikma/78', refPage: '٤٨١ — ٤٨٢'},
      {label: 'الحِكم ٧٩ — ٨٠: الحكمة ضالّة المؤمن', slug: 'hikma/79', refPage: '٤٨٢'},
      {label: 'الحِكم ٨١ — ٨٢: قيمة المرء والوصية بالخمس', slug: 'hikma/81', refPage: '٤٨٢ — ٤٨٣'},
      {label: 'الحِكم ٨٣ — ٨٦: الثناء وقول لا أدري ورأي الشيخ', slug: 'hikma/83', refPage: '٤٨٣'},
      {label: 'الحِكم ٨٧ — ٩٠: الاستغفار وضابط الظن ومنهج الفقيه', slug: 'hikma/87', refPage: '٤٨٣ — ٤٨٤'},
      {label: 'الحِكم ٩١ — ٩٣: طرائف الحكم والعمل ومضلّات الفتن', slug: 'hikma/91', refPage: '٤٨٤'},
      {label: 'الحِكم ٩٤ — ٩٦: حقيقة الخير والتقوى وانقلاب الموازين', slug: 'hikma/94', refPage: '٤٨٤ — ٤٨٥'},
      {label: 'الحِكم ٩٧ — ١٠٠: الرعاية والاسترجاع وتواضع المدح', slug: 'hikma/97', refPage: '٤٨٥ — ٤٨٦'},
    ],
  },
  {
    id: 'hikma-101-300',
    section: 'hikma',
    title: 'الحِكم ١٠١ — ٣٠٠ · العلم والعمل والأخلاق والناس',
    refRange: 'ح ١٠١ — ٣٠٠',
    subhiPages: 'ص ٤٨٧ — ٥٢٨',
    description:
      'تتقدّمها حكمة كميل بن زياد الجامعة (ح ١٤٧: القلوب أوعية)، وقيم التواضع والصفح وآفات اللسان.',
    status: 'ready',
    entryCount: 200,
    liveEntries: [
      {label: 'الحِكم ١٠١ — ١٠٣: قضاء الحوائج وانقلاب الموازين والإزار المرقوع', slug: 'hikma/101', refPage: '٤٨٦ — ٤٨٧'},
      {label: 'الحِكمة ١٠٤: حديث نوف البكالي في سهر الليل', slug: 'hikma/104', refPage: '٤٨٧'},
      {label: 'الحِكم ١٠٥ — ١٠٧: الفرائض والحدود والعالم غير العامل', slug: 'hikma/105', refPage: '٤٨٧ — ٤٨٨'},
      {label: 'الحِكمة ١٠٨: تشريح القلب البشري وتقلّباته', slug: 'hikma/108', refPage: '٤٨٨'},
      {label: 'الحِكم ١٠٩ — ١١٢: النمرقة الوسطى وإقامة الحق وسهل بن حنيف', slug: 'hikma/109', refPage: '٤٨٨ — ٤٨٩'},
      {label: 'الحِكمة ١١٣: ثمانية عشر ميزاناً للعقل والخُلق', slug: 'hikma/113', refPage: '٤٨٩'},
      {label: 'الحِكم ١١٤ — ١١٦: ضابط الظن والعمر الفاني والاستدراج', slug: 'hikma/114', refPage: '٤٨٩ — ٤٩٠'},
      {label: 'الحِكم ١١٧ — ١٢٠: الغلو والجفاء والفرصة ومَثَل الدنيا وقريش', slug: 'hikma/117', refPage: '٤٩٠'},
      {label: 'الحِكم ١٢١ — ١٢٣: العملان وموعظة الجنازة وخصال السعادة', slug: 'hikma/121', refPage: '٤٩٠ — ٤٩١'},
      {label: 'الحِكم ١٢٤ — ١٢٥: ضابط الغيرة ونسبة الإسلام الجامعة', slug: 'hikma/124', refPage: '٤٩١'},
      {label: 'الحِكم ١٢٦ — ١٢٩: العجائب الستّ والهمّ وطبّ البرد وعِظم الخالق', slug: 'hikma/126', refPage: '٤٩١ — ٤٩٢'},
      {label: 'الحِكمة ١٣٠: خطاب القبور بظاهر الكوفة', slug: 'hikma/130', refPage: '٤٩٢'},
      {label: 'الحِكمة ١٣١: الردّ الخالد على ذامّ الدنيا', slug: 'hikma/131', refPage: '٤٩٢ — ٤٩٣'},
      {label: 'الحِكم ١٣٢ — ١٣٥: نداء المَلَك وحقوق الصداقة والأربع المتلازمة', slug: 'hikma/132', refPage: '٤٩٣'},
      {label: 'الحِكم ١٣٦ — ١٤٠: ثمار العبادات والصدقة والاقتصاد', slug: 'hikma/136', refPage: '٤٩٣ — ٤٩٤'},
      {label: 'الحِكم ١٤١ — ١٤٤: قلّة العيال والتودّد والهمّ والصبر', slug: 'hikma/141', refPage: '٤٩٤'},
      {label: 'الحِكم ١٤٥ — ١٤٦: روح الصيام وتحصين الإيمان والمال', slug: 'hikma/145', refPage: '٤٩٤ — ٤٩٥'},
      {label: 'الحكمة ١٤٧: وصية كميل بن زياد الجامعة', slug: 'hikma/147', refPage: '٤٩٥'},
      {label: 'الحِكم ١٤٨ — ١٤٩: المرء مخبوء تحت لسانه ومعرفة القدر', slug: 'hikma/148', refPage: '٤٩٥ — ٤٩٦'},
      {label: 'الحِكمة ١٥٠: الموعظة الجامعة في محاسبة النفس', slug: 'hikma/150', refPage: '٤٩٦ — ٤٩٧'},
      {label: 'الحِكم ١٥١ — ١٥٥: تقلّب الأيام والصبر والذمم', slug: 'hikma/151', refPage: '٤٩٧'},
      {label: 'الحِكم ١٥٦ — ١٦٠: إقامة الحجّة والمعاتبة والاستبداد', slug: 'hikma/156', refPage: '٤٩٧ — ٤٩٨'},
      {label: 'الحِكم ١٦١ — ١٦٥: المشورة والسرّ والفقر وحدّ الطاعة', slug: 'hikma/161', refPage: '٤٩٨'},
      {label: 'الحِكم ١٦٦ — ١٧٠: الإنصاف والإعجاب وترك الذنب', slug: 'hikma/166', refPage: '٤٩٨ — ٤٩٩'},
      {label: 'الحِكم ١٧١ — ١٧٥: أعداء ما جهلوا ومواجهة الهيبة', slug: 'hikma/171', refPage: '٤٩٩'},
      {label: 'الحِكم ١٧٦ — ١٨٠: سعة الصدر واللجاجة ورقّ الطمع', slug: 'hikma/176', refPage: '٤٩٩ — ٥٠٠'},
      {label: 'الحِكم ١٨١ — ١٨٥: ثمرة الحزم والصمت عن الحكم واليقين', slug: 'hikma/181', refPage: '٥٠٠'},
      {label: 'الحِكم ١٨٦ — ١٩٠: الظالم البادي والرحيل والخلافة', slug: 'hikma/186', refPage: '٥٠٠ — ٥٠١'},
      {label: 'الحِكمة ١٩١: الإنسان غرض المنايا والليل والنهار', slug: 'hikma/191', refPage: '٥٠١'},
      {label: 'الحِكم ١٩٢ — ١٩٥: خازن لغيرك وإقبال القلوب والعفو', slug: 'hikma/192', refPage: '٥٠١ — ٥٠٢'},
      {label: 'الحِكم ١٩٦ — ٢٠٠: طرائف الحكمة وكلمة حقّ والغوغاء', slug: 'hikma/196', refPage: '٥٠٢'},
      {label: 'الحِكم ٢٠١ — ٢٠٥: حفظ الأجل والمعروف ووعاء العلم', slug: 'hikma/201', refPage: '٥٠٢ — ٥٠٣'},
      {label: 'الحِكم ٢٠٦ — ٢١٠: الحلم ومحاسبة النفس وبشارة المستضعفين', slug: 'hikma/206', refPage: '٥٠٣ — ٥٠٤'},
      {label: 'الحِكمة ٢١١: ثلاث عشرة درّةً في السياسة والأخلاق', slug: 'hikma/211', refPage: '٥٠٤'},
      {label: 'الحِكم ٢١٢ — ٢١٥: العُجب والإغضاء ولين العود والخلاف', slug: 'hikma/212', refPage: '٥٠٤'},
      {label: 'الحِكم ٢١٦ — ٢٢٠: جواهر الرجال وبروق المطامع والعدالة', slug: 'hikma/216', refPage: '٥٠٤ — ٥٠٥'},
      {label: 'الحِكم ٢٢١ — ٢٢٥: العدوان والحياء وسباعية السيادة', slug: 'hikma/221', refPage: '٥٠٥'},
      {label: 'الحِكم ٢٢٦ — ٢٣٠: أركان الإيمان والقناعة والحياة الطيبة', slug: 'hikma/226', refPage: '٥٠٥ — ٥٠٦'},
      {label: 'الحِكم ٢٣١ — ٢٣٥: العدل والإحسان والمبارزة وصفة العاقل', slug: 'hikma/231', refPage: '٥٠٦ — ٥٠٧'},
      {label: 'الحِكم ٢٣٦ — ٢٤٠: عبادة الأحرار والحجر الغصيب', slug: 'hikma/236', refPage: '٥٠٧'},
      {label: 'الحِكم ٢٤١ — ٢٤٥: يوم المظلوم وحقّ كل نعمة', slug: 'hikma/241', refPage: '٥٠٧ — ٥٠٨'},
      {label: 'الحِكم ٢٤٦ — ٢٥٠: نفار النعم وفسخ العزائم', slug: 'hikma/246', refPage: '٥٠٨'},
      {label: 'الحِكم ٢٥١ — ٢٥٢: فلسفة التشريعات والفرائض العشرين', slug: 'hikma/251', refPage: '٥٠٨ — ٥٠٩'},
      {label: 'الحِكم ٢٥٣ — ٢٥٦: الوصيّة والحدّة وقلّة الحسد', slug: 'hikma/253', refPage: '٥٠٩'},
      {label: 'الحِكم ٢٥٧ — ٢٦٠: إدخال السرور والصدقة والاستدراج', slug: 'hikma/257', refPage: '٥٠٩ — ٥١٠'},
      {label: 'الحِكم ٢٦١ — ٢٦٥: ميزان الحق وصحبة السلطان وحفظ العقب', slug: 'hikma/261', refPage: '٥١٠ — ٥١١'},
      {label: 'الحِكم ٢٦٦ — ٢٦٩: توثيق العلم وهمّ الغد ونوعا العاملين', slug: 'hikma/266', refPage: '٥١١ — ٥١٢'},
      {label: 'الحِكم ٢٧٠ — ٢٧٢: حُلي الكعبة والأموال الأربعة والمداحض', slug: 'hikma/270', refPage: '٥١٢ — ٥١٣'},
      {label: 'الحِكم ٢٧٣ — ٢٧٥: يقين الرزق والعمل بالعلم وآفات الطمع', slug: 'hikma/273', refPage: '٥١٣ — ٥١٤'},
      {label: 'الحِكم ٢٧٦ — ٢٨٠: الاستعاذة من الرياء والمداومة والفرائض', slug: 'hikma/276', refPage: '٥١٤ — ٥١٥'},
      {label: 'الحِكم ٢٨١ — ٢٨٥: الرويّة والعقل وحجاب الغفلة والتسويف', slug: 'hikma/281', refPage: '٥١٥ — ٥١٦'},
      {label: 'الحِكم ٢٨٦ — ٢٨٨: تقلّب الدهر وسرّ القدر وحظر العلم', slug: 'hikma/286', refPage: '٥١٦ — ٥١٧'},
      {label: 'الحِكم ٢٨٩ — ٢٩٠: صفة الأخ في الله وشكر النِّعم', slug: 'hikma/289', refPage: '٥١٧ — ٥١٨'},
      {label: 'الحِكم ٢٩١ — ٢٩٥: تعزية الأشعث ورثاء النبي وميزان الأصدقاء', slug: 'hikma/291', refPage: '٥١٨ — ٥١٩'},
      {label: 'الحِكم ٢٩٦ — ٣٠٠: الاعتبار والخصومة وقدرة الله في الحساب', slug: 'hikma/296', refPage: '٥١٩ — ٥٢٠'},
    ],
  },
  {
    id: 'hikma-301-480',
    section: 'hikma',
    title: 'الحِكم ٣٠١ — ٤٨٠ · خواتيم الحكمة والبصائر الجامعة',
    refRange: 'ح ٣٠١ — ٤٨٠',
    subhiPages: 'ص ٥٢٩ — ٥٦٢',
    description:
      'الختام الجامع للحكم المقتضبة والمواعظ التربوية وتوازن الدنيا والآخرة في حياة المسلم.',
    status: 'partial',
    entryCount: 180,
    liveEntries: [
      {label: 'الحِكم ٣٠١ — ٣٠٥: ترجمان العقل وحاجة المعافى وعفّة الغيور', slug: 'hikma/301', refPage: '٥٢٠ — ٥٢١'},
      {label: 'الحِكم ٣٠٦ — ٣١٠: الأجل الحارس والثُّكل وفراسة المؤمنين', slug: 'hikma/306', refPage: '٥٢١ — ٥٢٢'},
      {label: 'الحِكم ٣١١ — ٣١٥: إقبال القلوب ونبأ القرآن وآداب الخطّ', slug: 'hikma/311', refPage: '٥٢٢ — ٥٢٣'},
      {label: 'الحِكم ٣١٦ — ٣٢٠: جواب اليهودي والاستعاذة من الفقر وأدب السؤال', slug: 'hikma/316', refPage: '٥٢٣ — ٥٢٤'},
    ],
  },
  {
    id: 'ghaybiyyat-curated',
    section: 'ghaybiyyat',
    title: 'رابعاً · باب الغيبيات والملاحم (تصنيف: علي الأتات)',
    refRange: '٨ خطب منتقاة ومحقّقة',
    subhiPages: 'موزّعة ص ٥٥ — ٢٧٧',
    description:
      'باب موضوعي فريد يجمع الخطب الثماني الصريحة في الملاحم والإخبارات المستقبلية والتفريق العلمي بين الغيب الذاتي والعلم النبوي — مكتمل وجاهز بالكامل مع الشرح والقاموس.',
    status: 'ready',
    entryCount: 8,
    liveEntries: [
      {label: 'الخطبة ١٢٨: الملاحم وعلم الغيب', slug: 'ghaybiyyat/128', refPage: '١٨٣'},
      {label: 'الخطبة ١٣٨: بشارة العدل وإحياء الكتاب', slug: 'ghaybiyyat/138', refPage: '١٩٥'},
      {label: 'الخطبة ١٣: نبوءة مسجد البصرة', slug: 'ghaybiyyat/13', refPage: '٥٥'},
      {label: 'الخطبة ٩٣: سلوني قبل أن تفقدوني', slug: 'ghaybiyyat/93', refPage: '١٣٧'},
      {label: 'الخطبة ١٠٠: راية الحق ونجوم الهدى', slug: 'ghaybiyyat/100', refPage: '١٤٥'},
      {label: 'الخطبة ١٥٠: الإيماء إلى الملاحم', slug: 'ghaybiyyat/150', refPage: '٢٠٨'},
      {label: 'الخطبة ١٥٨: استنطاق القرآن ومآل الدول', slug: 'ghaybiyyat/158', refPage: '٢٢٣'},
      {label: 'الخطبة ١٨٧: المعروفون في السماء', slug: 'ghaybiyyat/187', refPage: '٢٧٧'},
    ],
  },
  {
    id: 'back-matter',
    section: 'back',
    title: 'كشّاف الألفاظ التراثية ومنهجية صفر أخطاء',
    refRange: 'الملاحق العلمية',
    subhiPages: 'خاتمة الطبعة',
    description:
      'معجم هجائي مرتبط بكل كلمة في المتن، وضوابط التحقيق والاعتماد الثلاثي مع نموذج الإبلاغ عن أي سهو مطبعي.',
    status: 'ready',
    entryCount: 2,
    liveEntries: [
      {label: 'كشاف الألفاظ التراثية', slug: 'back-index', refPage: '—'},
      {label: 'التوثيق ومنهجية صفر أخطاء', slug: 'colophon-errata', refPage: '—'},
    ],
  },
];
