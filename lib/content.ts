export type Locale = "ar" | "en";

/** Public contact details, chosen by the owner. */
export const profile = {
  /** International format, digits only. */
  whatsapp: "9647726902924",
  email: "eng.sajjad.aman@gmail.com",
  github: "https://github.com/5jad",
  social: [
    { name: { ar: "انستغرام", en: "Instagram" }, href: "https://www.instagram.com/sj.c_/" },
    { name: { ar: "تليجرام", en: "Telegram" }, href: "https://t.me/sj1di" },
    { name: { ar: "لينكدإن", en: "LinkedIn" }, href: "https://www.linkedin.com/in/sajjad-aman-467359295" },
    { name: { ar: "فيسبوك", en: "Facebook" }, href: "https://www.facebook.com/share/159S6nxUtYe/" },
  ],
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
  /** The live site, when there is one. */
  site?: string;
  code?: string;
};

export const projects: Project[] = [
  {
    id: "awj",
    name: { ar: "أوج", en: "AWJ" },
    status: { ar: "موقع شغال، awjtech.net", en: "Live at awjtech.net" },
    line: {
      ar: "متجر حاسبات وطابعات وشبكات من النجف، تبني بيه تجميعتك قطعة قطعة وتحجز الصيانة من مكانك.",
      en: "A computer, printer and networking store in Najaf where you build your PC part by part and book repairs online.",
    },
    problem: {
      ar: "شركة وحدة تبيع أجهزة وتركب كاميرات وطاقة شمسية وتصلح حاسبات، وكل خدمة إلها أسئلتها وأسعارها.",
      en: "One company sells hardware, installs cameras and solar power, and repairs computers. Each service has its own questions and prices.",
    },
    solution: {
      ar: "موقع واحد بالعربي والإنكليزي: متجر بالدفع عند الاستلام، حجز صيانة، تتبع للطلب، ولوحة تدير المنتجات والطلبات والمحتوى.",
      en: "One site in Arabic and English: a store with cash on delivery, repair booking, order tracking, and a dashboard for products, orders and content.",
    },
    decision: {
      ar: "باني التجميعة يعرض القطع اللي تتوافق ويه بعضها فقط، حتى الزبون ما يشتري قطعة ما تركب.",
      en: "The PC builder shows only parts that work together, so a customer does not buy one that won't fit.",
    },
    stack: ["Next.js", "React", "Tailwind CSS", "Prisma", "PostgreSQL", "Three.js"],
    site: "https://awjtech.net",
  },
  {
    id: "sanad",
    name: { ar: "سند", en: "Sanad" },
    status: { ar: "موقع شغال، sanad-alisnad.com", en: "Live at sanad-alisnad.com" },
    line: {
      ar: "متجر هواتف جديدة ومستعملة مفحوصة، ويه الصيانة وقطع الغيار وبيع جهازك القديم.",
      en: "A store for new and inspected used phones, with repairs, spare parts and a way to sell your old one.",
    },
    problem: {
      ar: "الهاتف المستعمل قطعة وحدة ما إلها ثاني. إذا انحجز لشخصين، واحد منهم يجي للمحل على الفاضي.",
      en: "A used phone is one of a kind. If two people reserve it, one of them comes to the store for nothing.",
    },
    solution: {
      ar: "الزبون يحجز معاينة ويشوف الجهاز بالمحل قبل ما يشتريه. وبنفس الموقع: الطلبات، الصيانة، التتبع، وحسابات الموظفين وصلاحياتهم.",
      en: "Customers book a viewing and see the phone in store before buying. The same site handles orders, repairs, tracking, and staff accounts with permissions.",
    },
    decision: {
      ar: "الحجز يقفل سجل الجهاز بقاعدة البيانات، فما ينحجز مرتين. وآخر قطعة بالمخزون تنحجز 10 دقايق للي حطها بالسلة.",
      en: "Booking locks the phone's database row, so it can't be reserved twice. The last piece in stock is held for 10 minutes for whoever put it in the cart.",
    },
    stack: ["Django", "Django Ninja", "PostgreSQL", "Nginx"],
    site: "https://sanad-alisnad.com",
  },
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
];

/** Only tools with a trace in real projects. */
export const skills: { name: Text; items: string[] }[] = [
  { name: { ar: "الباك إند", en: "Backend" }, items: ["Django", "Django Ninja", "PostgreSQL", "Redis", "Celery", "ASP.NET Core"] },
  { name: { ar: "الويب", en: "Web" }, items: ["React", "Next.js", "TypeScript", "Tailwind CSS", "Three.js"] },
  { name: { ar: "الموبايل", en: "Mobile" }, items: ["Flutter"] },
  { name: { ar: "النشر", en: "Deployment" }, items: ["Docker", "Nginx", "Hostinger", "Cloudflare", "GitHub Actions"] },
];

const workshop: Text = { ar: "ورشة ويه امتحانات، IEEE Young Professionals Iraq وCode for Iraq، 2023", en: "Workshop with exams, IEEE Young Professionals Iraq and Code for Iraq, 2023" };
/** Images are in public/certificates/<id>.webp, with signatures and serial numbers blurred. */
export const certificates: { id: string; name: Text; by: Text; width: number; height: number }[] = [
  { id: "software-architecture", name: { ar: "معمارية البرمجيات", en: "Software architecture" }, by: workshop, width: 1144, height: 791 },
  { id: "network-administration", name: { ar: "إدارة الشبكات", en: "Network administration" }, by: workshop, width: 1143, height: 791 },
  { id: "personal-security", name: { ar: "الأمن الشخصي", en: "Personal security" }, by: workshop, width: 1146, height: 793 },
  { id: "ai-conference", name: { ar: "مؤتمر تطبيقات الذكاء الاصطناعي", en: "Applications of AI conference" }, by: { ar: "شهادة مشاركة، الجامعة الإسلامية بالنجف، 2025", en: "Certificate of participation, Islamic University in Najaf, 2025" }, width: 1200, height: 843 },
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
  description: "الموقع الشخصي لسجاد، مهندس حاسبات من النجف يركز على الباك إند: متجر أوج، متجر سند، لغة IRQ، ومشاريع ثانية.",
  skip: "انتقل إلى المشاريع",
  navLabel: "الفصول",
  otherLang: "English",
  nav: { roots: "جذوري", work: "مشاريعي", skills: "مهاراتي", certificates: "شهاداتي", ahead: "الجاي", contact: "نتواصل" },
  intro: "مهندس حاسبات من النجف. تعال أمشّيك بعالمي.",
  hold: "اضغط مطوّلاً وادخل",
  roots: { title: "جذوري", text: "من النجف. أحب الجزء اللي ما يشوفه أحد: الباك إند، وين تنحفظ البيانات وتنتخذ القرارات." },
  ahead: { title: "الجاي", text: "دا أأسس شركتي البرمجية، خطوة خطوة." },
  contact: { title: "وصلت. نتعرف؟", text: "هذا آخر الممر، وأول السوالف.", whatsapp: "واتساب", email: "الإيميل" },
  project: { details: "التفاصيل", problem: "المشكلة", solution: "الحل", decision: "القرار التقني", stack: "التقنيات", certificates: "شوف الشهادات", site: "زيارة الموقع", code: "الكود على GitHub", close: "إغلاق" },
  notFound: { title: "هذه الصفحة غير موجودة", back: "العودة إلى الرئيسية" },
};

const en: typeof ar = {
  dir: "ltr",
  name: "Sajjad",
  title: "Sajjad | Computer engineer from Najaf",
  description: "The personal site of Sajjad, a computer engineer from Najaf focused on the backend: the AWJ and Sanad stores, the IRQ language and more.",
  skip: "Skip to projects",
  navLabel: "Chapters",
  otherLang: "العربية",
  nav: { roots: "Roots", work: "Projects", skills: "Skills", certificates: "Certificates", ahead: "Next", contact: "Contact" },
  intro: "Computer engineer from Najaf. Come, let me walk you through my world.",
  hold: "Press and hold to enter",
  roots: { title: "Roots", text: "I'm from Najaf. I love the part nobody sees: the backend, where data is kept and decisions are made." },
  ahead: { title: "Next", text: "I'm founding my own software company, one step at a time." },
  contact: { title: "You made it. Shall we talk?", text: "The corridor ends here. The conversation starts.", whatsapp: "WhatsApp", email: "Email" },
  project: { details: "Details", problem: "The problem", solution: "The solution", decision: "The technical decision", stack: "Stack", certificates: "View certificates", site: "Visit the site", code: "Code on GitHub", close: "Close" },
  notFound: { title: "This page doesn't exist", back: "Back to home" },
};

export const content = { ar, en };
export type Content = typeof ar;
