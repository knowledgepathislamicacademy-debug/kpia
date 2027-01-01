export interface AcademyCourse {
  id: string;
  order: number;
  title: string;
  arabicTitle: string;
  category: "Quran" | "Arabic" | "Islamic Studies";
  level: string;
  shortDescription: string;
  highlights: string[];
  featured: boolean;
}

export interface SeasonalProgramme {
  id: string;
  badge: string;
  title: string;
  arabicTitle: string;
  audience: string;
  shortDescription: string;
  highlights: string[];
}

export const ACADEMY_CONFIG = {
  brand: {
    fullName: "Knowledge Path Islamic Academy",
    shortName: "Knowledge Path Islamic Academy",
    initials: "KPIA",
    arabicName: "أكاديمية مسار العلم",
    mottoArabic: "وَقُل رَّبِّ زِدْنِي عِلْمًا",
    mottoTranslation: "My Lord, increase me in knowledge",
    tagline: "Structured Online Quran, Arabic & Islamic Studies for Families",
    description:
      "Live online Quran, Tajweed, Hifz, Arabic, and foundational Islamic studies with voice recitation practice, tutor feedback, and dedicated parent progress tracking.",
    copyrightYear: 2026,
  },

  contact: {
    email: "admissions@knowledgepathislamicacademy.com",
    phoneDisplay: "+234 (0) 7035826906",
    whatsappNumber: "2347035826906",
    whatsappDefaultMessage:
      "Assalamu Alaikum Knowledge Path Islamic Academy, I would like to enquire about enrolling in a programme.",
    locationSummary: "Live Online Classes · Flexible Timezones",
    scheduleSummary: "Flexible Morning, Evening & Weekend Slots",
    platforms: ["Zoom", "Google Meet"] as const,
  },

  navigation: {
    main: [
      { href: "/", label: "Home" },
      { href: "/about", label: "About" },
      { href: "/programmes", label: "Programmes" },
      { href: "/contact", label: "Contact" },
    ],
    footerAcademy: [
      { href: "/", label: "Home" },
      { href: "/about", label: "About Us" },
      { href: "/programmes", label: "Programmes" },
      { href: "/contact", label: "Contact & Trial" },
    ],
  },

  /**
   * 10 Core Subjects & Courses offered at Knowledge Path Islamic Academy (KPIA)
   */
  courses: [
    {
      id: "hifz",
      order: 1,
      title: "Qur’an Memorization (Hifz)",
      arabicTitle: "تحفيظ القرآن الكريم",
      category: "Quran",
      level: "Kids, Teens & Adults",
      shortDescription:
        "Structured new memorization (Sabaq) paired with consistent revision (Sabqi & Manzil) and tracked Surah/Juz milestones.",
      highlights: [
        "Individualized daily/weekly Hifz pacing",
        "Documented Surah & ayah handover logs",
      ],
      featured: true,
    },
    {
      id: "spelling",
      order: 2,
      title: "Spelling",
      arabicTitle: "التهجئة والقاعدة",
      category: "Quran",
      level: "Beginners & Young Learners",
      shortDescription:
        "Foundational Arabic letter recognition, vowel joining (Harakat), and accurate word spelling to prepare learners for fluent Qur’an reading.",
      highlights: [
        "Step-by-step Qa'idah & letter joining",
        "Voice note pronunciation checks",
      ],
      featured: true,
    },
    {
      id: "arabic-language",
      order: 3,
      title: "Arabic Language",
      arabicTitle: "اللغة العربية",
      category: "Arabic",
      level: "Beginners to Intermediate",
      shortDescription:
        "Practical Arabic reading, writing, vocabulary, and everyday comprehension taught through interactive live lessons.",
      highlights: [
        "Balanced reading, speaking & comprehension",
        "Written & audio homework feedback",
      ],
      featured: true,
    },
    {
      id: "fiqh",
      order: 4,
      title: "Fiqh",
      arabicTitle: "الفقه الإسلامي",
      category: "Islamic Studies",
      level: "All Age Groups",
      shortDescription:
        "Clear, age-appropriate rulings on purification (Taharah), Salah, fasting, and everyday acts of worship.",
      highlights: [
        "Practical step-by-step worship guidance",
        "Structured Q&A and comprehension checks",
      ],
      featured: true,
    },
    {
      id: "tawheed-aqeedah",
      order: 5,
      title: "Tawheed / Aqeedah",
      arabicTitle: "التوحيد والعقيدة",
      category: "Islamic Studies",
      level: "All Age Groups",
      shortDescription:
        "Sound foundational Islamic belief centered on knowing Allah, His Names and Attributes, and the pillars of Iman.",
      highlights: [
        "Clear, accessible belief foundations",
        "Age-tailored lessons for youth & adults",
      ],
      featured: true,
    },
    {
      id: "seerah",
      order: 6,
      title: "Seerah (Islamic History)",
      arabicTitle: "السيرة النبوية والتاريخ الإسلامي",
      category: "Islamic Studies",
      level: "Kids, Teens & Adults",
      shortDescription:
        "Inspiring lessons from the life of the Prophet ﷺ and key milestones in Islamic history connected to character and faith.",
      highlights: [
        "Chronological Seerah storytelling",
        "Practical reflections for daily life",
      ],
      featured: false,
    },
    {
      id: "hadeeth",
      order: 7,
      title: "Hadeeth",
      arabicTitle: "الحديث النبوي",
      category: "Islamic Studies",
      level: "Youth & Adults",
      shortDescription:
        "Memorization, vocabulary, and practical understanding of selected Prophetic traditions including foundational forty-hadeeth collections.",
      highlights: [
        "Guided memorization & key meanings",
        "Practical application in daily conduct",
      ],
      featured: false,
    },
    {
      id: "tafseer",
      order: 8,
      title: "Tafseer",
      arabicTitle: "تفسير القرآن الكريم",
      category: "Quran",
      level: "Teens & Adults",
      shortDescription:
        "Accessible explanation of selected Surahs and Juz ‘Amma so learners understand the message of the verses they recite.",
      highlights: [
        "Verse-by-verse meaning & context",
        "Connects recitation with reflection",
      ],
      featured: false,
    },
    {
      id: "adab-akhlaaq",
      order: 9,
      title: "Adab & Akhlaaq",
      arabicTitle: "الآداب والأخلاق الإسلامية",
      category: "Islamic Studies",
      level: "Kids & Youth",
      shortDescription:
        "Cultivating Islamic manners, respect for parents and teachers, honesty, gratitude, and good companionship.",
      highlights: [
        "Character-building habits for youth",
        "Parent-aligned moral reinforcement",
      ],
      featured: false,
    },
    {
      id: "duas-adhkar",
      order: 10,
      title: "Du’as & Adhkar",
      arabicTitle: "الأدعية والأذكار",
      category: "Islamic Studies",
      level: "All Age Groups",
      shortDescription:
        "Authentic daily supplications for morning, evening, Salah, sleep, and everyday moments with proper pronunciation and meaning.",
      highlights: [
        "Audio-assisted memorization & meaning",
        "Practical daily Sunnah routines",
      ],
      featured: true,
    },
  ] satisfies AcademyCourse[],

  /**
   * Seasonal & Term Cohort Tracks
   */
  seasonalProgrammes: [
    {
      id: "ramadan",
      badge: "Seasonal Cohort",
      title: "Ramadan Quran Mastery",
      arabicTitle: "إتقان القرآن في رمضان",
      audience: "Kids, Teens & Adults",
      shortDescription:
        "Focused recitation, Hifz revision, Tafseer reflections, and daily Du’as paced around Ramadan schedules.",
      highlights: ["Cohort placement & schedule", "Recitation audio guidance"],
    },
    {
      id: "holiday",
      badge: "Term Break Track",
      title: "Third Term Holiday Programme",
      arabicTitle: "البرنامج الصيفي والعطلة",
      audience: "Kids & Youth",
      shortDescription:
        "Structured school-break learning covering Spelling, Hifz, Adab & Akhlaaq, Fiqh basics, and daily Adhkar.",
      highlights: [
        "Automatic level placement",
        "Clear parent progress summary",
      ],
    },
  ] satisfies SeasonalProgramme[],

  portalFeatures: [
    "Automatic level placement & tutor matching",
    "Voice, file, and text homework submissions",
    "Written and audio tutor feedback",
    "Attendance tracking & tutor handover logs",
    "Unified parent dashboard & fee reminders",
  ],
} as const;

export function getWhatsAppUrl(customMessage?: string): string {
  const message = encodeURIComponent(
    customMessage ?? ACADEMY_CONFIG.contact.whatsappDefaultMessage,
  );
  return `https://wa.me/${ACADEMY_CONFIG.contact.whatsappNumber}?text=${message}`;
}
