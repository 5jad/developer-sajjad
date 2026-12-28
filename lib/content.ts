export type Locale = "ar" | "en";

/** Public contact details, chosen by the owner. */
export const profile = {
  /** International format, digits only. */
  whatsapp: "9647726902924",
  email: "eng.sajjad.aman@gmail.com",
  github: "https://github.com/5jad",
};

type Text = Record<Locale, string>;

export type Project = {
  id: string;
  /** Written in light above the water. */
  name: Text;
  status: Text;
  line: Text;
  problem: Text;
  solution: Text;
  decision: Text;
  stack: string[];
  code?: string;
};

export const projects: Project[] = [
  {
    id: "irq",
    name: { ar: "IRQ", en: "IRQ" },
    status: { ar: "الإصدار 0.10.0، مفتوحة المصدر", en: "Version 0.10.0, open source" },
    line: {
      ar: "لغة برمجة صممتها حتى يكون الكود اللي يكتبه الذكاء الاصطناعي سهل الفحص وصعب الخطأ الصامت.",
      en: "A programming language I designed so that code written by AI is easy to check and hard to get silently wrong.",
    },
    problem: {
      ar: "نماذج الذكاء الاصطناعي تكتب الكود بسرعة، بس أخطاءها هادئة: قيمة فارغة ما تعالجت، أو رقم فاض وما حد انتبه.",
      en: "AI models write code quickly, but their mistakes are quiet: an empty value nobody handled, or a number that overflowed unnoticed.",
    },
    solution: {
      ar: "لغة صارمة بمترجم مكتوب بـ Rust. الخطأ جزء من النوع، والحساب ما يفيض بصمت، وما يوصل البرنامج للملفات إلا بصلاحية صريحة.",
      en: "A strict language with a compiler written in Rust. Errors are part of the type, arithmetic never overflows silently, and a program reaches files only with explicit permission.",
    },
    decision: {
      ar: "كل دالة تكدر تحمل عقد. العقد ينفحص وقت التشغيل، وأمر irq verify يحاول يثبته لكل المدخلات بـ Z3 أو ينطي مثال يكسره.",
      en: "Any function can carry a contract. It is checked at run time, and irq verify tries to prove it for every input with Z3, or gives an example that breaks it.",
    },
    stack: ["Rust", "Z3", "GitHub Actions"],
    code: "https://github.com/5jad/irq-code",
  },
  {
    id: "kashad",
    name: { ar: "KASHAD", en: "KASHAD" },
    status: { ar: "قيد التطوير", en: "In development" },
    line: {
      ar: "منصة تربط المبرمجين المبتدئين بمشاريع حقيقية، ويه مراجع يتابع شغلهم خطوة بخطوة.",
      en: "A platform that connects new programmers with real projects, with a reviewer following their work step by step.",
    },
    problem: {
      ar: "المبرمج المبتدئ يحتاج خبرة حتى ياخذ مشروع، ويحتاج مشروع حتى ياخذ خبرة.",
      en: "A new programmer needs experience to get a project, and a project to get experience.",
    },
    solution: {
      ar: "تقييم للدخول، بعده مشاريع بمقاعد وتاسكات ومراجعة عبر GitHub، وتنتهي بشهادة إلها رمز تحقق.",
      en: "An entry assessment, then projects with seats, tasks and review through GitHub, ending in a certificate with a verification code.",
    },
    decision: {
      ar: "كل الفلوس تمر من دفتر قيد مزدوج واحد: مجموع كل حركة صفر، ما تتكرر حتى لو انضغط الزر مرتين، وما تنمسح.",
      en: "All money goes through one double-entry ledger: every movement sums to zero, never repeats even if the button is pressed twice, and is never deleted.",
    },
    stack: ["Django", "Django Ninja", "PostgreSQL", "Redis", "Celery", "Channels", "Next.js"],
    code: "https://github.com/5jad/Kashad",
  },
  {
    id: "questguard",
    name: { ar: "QuestGuard", en: "QuestGuard" },
    status: { ar: "مشروع التخرج، 2026", en: "Graduation project, 2026" },
    line: {
      ar: "نظام يحمي أسئلة الامتحانات الوزارية من التسريب بالتشفير.",
      en: "A system that uses encryption to protect ministerial exam papers from leaks.",
    },
    problem: {
      ar: "ملف الأسئلة يمر على أكثر من يد قبل يوم الامتحان، وتسريب واحد يكفي حتى يضيع تعب الكل.",
      en: "An exam paper passes through several hands before exam day, and one leak is enough to undo everyone's work.",
    },
    solution: {
      ar: "المخوّلين فقط يرفعون ملفات الأسئلة ويشفرونها ويوزعونها. عرضته بمعرض البرمجيات الرابع بجامعة الكوفة، 2026.",
      en: "Only authorised users can upload, encrypt and distribute the papers. I presented it at the 4th Programming Expo, University of Kufa, 2026.",
    },
    decision: {
      ar: "تشفير ملفات الـ PDF نفسها بـ AES-256، حتى ما يفيد الملف اللي ياخذه بدون صلاحية.",
      en: "The PDF files themselves are encrypted with AES-256, so a copy taken without permission is of no use.",
    },
    stack: ["ASP.NET Core MVC", "Entity Framework Core", "SQL Server"],
  },
  {
    id: "talabat",
    name: { ar: "طلبات", en: "Talabat" },
    status: { ar: "قيد التطوير", en: "In development" },
    line: {
      ar: "منصة لمكاتب الطلبات: الزبون يلصق الرابط، المكتب يدز السعر، والزبون يوافق ويتابع.",
      en: "A platform for ordering offices: the customer pastes a link, the office sends a price, and the customer approves and follows along.",
    },
    problem: {
      ar: "الطلب من المواقع عن طريق مكتب يحتاج سعر وموافقة ومتابعة لكل قطعة.",
      en: "Buying from online stores through an office means a price, an approval and tracking for every single item.",
    },
    solution: {
      ar: "صفحة للزبون ولوحة للمكتب على نفس الطلب، وكل قطعة إلها مرحلتها.",
      en: "A page for the customer and a desk for the office, both on the same order, with a stage for each item.",
    },
    decision: {
      ar: "السعر ما يتعدل أبداً. أي تغيير يصير عرض جديد، والقديم يبقى بالسجل.",
      en: "A price is never edited. Any change becomes a new quote, and the old one stays on record.",
    },
    stack: ["Django", "Django Ninja", "PostgreSQL", "React", "TypeScript"],
    code: "https://github.com/5jad/talabat",
  },
];

export function missingContent(): string[] {
  const missing: string[] = [];
  if (!/^\d{10,15}$/.test(profile.whatsapp)) missing.push("profile.whatsapp");
  if (!profile.email.includes("@")) missing.push("profile.email");
  if (projects.length === 0) missing.push("projects");
  return missing;
}

const ar = {
  dir: "rtl" as "rtl" | "ltr",
  name: "سجاد",
  title: "سجاد | مهندس حاسبات من النجف",
  description: "الموقع الشخصي لسجاد، مهندس حاسبات من النجف يركز على الباك إند: لغة IRQ، منصة KASHAD، ومشاريع ثانية.",
  skip: "انتقل إلى المشاريع",
  navLabel: "الفصول",
  otherLang: "English",
  pause: "أوقف الحركة",
  play: "شغّل الحركة",
  nav: { roots: "جذوري", work: "مشاريعي", ahead: "الجاي", contact: "نتواصل" },
  intro: "مهندس حاسبات من النجف. تعال أمشّيك بعالمي.",
  hold: "اضغط مطوّلاً وادخل",
  roots: { title: "جذوري", text: "من النجف. أحب الجزء اللي ما يشوفه أحد: الباك إند، وين تنحفظ البيانات وتنتخذ القرارات." },
  ahead: { title: "الجاي", text: "دا أأسس شركتي البرمجية، خطوة خطوة." },
  contact: { title: "وصلت. نتعرف؟", text: "هذا آخر الممر، وأول السوالف.", whatsapp: "واتساب", email: "الإيميل" },
  project: { details: "التفاصيل", problem: "المشكلة", solution: "الحل", decision: "القرار التقني", stack: "التقنيات", code: "الكود على GitHub", close: "إغلاق" },
  notFound: { title: "هذه الصفحة غير موجودة", back: "العودة إلى الرئيسية" },
};

const en: typeof ar = {
  dir: "ltr",
  name: "Sajjad",
  title: "Sajjad | Computer engineer from Najaf",
  description: "The personal site of Sajjad, a computer engineer from Najaf focused on the backend: the IRQ language, the KASHAD platform and more.",
  skip: "Skip to projects",
  navLabel: "Chapters",
  otherLang: "العربية",
  pause: "Pause motion",
  play: "Play motion",
  nav: { roots: "Roots", work: "Projects", ahead: "Next", contact: "Contact" },
  intro: "Computer engineer from Najaf. Come, let me walk you through my world.",
  hold: "Press and hold to enter",
  roots: { title: "Roots", text: "I'm from Najaf. I love the part nobody sees: the backend, where data is kept and decisions are made." },
  ahead: { title: "Next", text: "I'm founding my own software company, one step at a time." },
  contact: { title: "You made it. Shall we talk?", text: "The corridor ends here. The conversation starts.", whatsapp: "WhatsApp", email: "Email" },
  project: { details: "Details", problem: "The problem", solution: "The solution", decision: "The technical decision", stack: "Stack", code: "Code on GitHub", close: "Close" },
  notFound: { title: "This page doesn't exist", back: "Back to home" },
};

export const content = { ar, en };
export type Content = typeof ar;
