export type Locale = "ar" | "en";

/** Fill these in. Empty values show a marked placeholder and block deployment. */
export const profile = {
  /** International format, digits only, e.g. 9647XXXXXXXXX */
  whatsapp: "",
  email: "",
  github: "https://github.com/5jad",
};

export type Project = {
  name: string;
  problem: Record<Locale, string>;
  solution: Record<Locale, string>;
  decision: Record<Locale, string>;
  result: Record<Locale, string>;
  stack: string[];
  url?: string;
  /** Set for demo work that had no real client; the page labels it. */
  demo?: boolean;
};

export const projects: Project[] = [];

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
  title: "سجاد | مهندس برمجيات وباك إند من النجف",
  description: "أبني أنظمة كاملة لأصحاب المشاريع والشركات: لوحات تحكم، APIs، وتطبيقات موبايل، من قاعدة البيانات حتى النشر.",
  skip: "انتقل إلى المحتوى",
  navLabel: "التنقل الرئيسي",
  menu: "القائمة",
  lightMode: "الوضع الفاتح",
  otherLang: "English",
  nav: { work: "المشاريع", services: "الخدمات", process: "طريقة العمل", stack: "التقنيات", contact: "التواصل" },
  hero: {
    role: "مهندس حاسبات وباك إند، النجف",
    headline: "أبني أنظمة كاملة، من قاعدة البيانات حتى النشر.",
    lead: "إذا كان عملك يعتمد على الدفاتر والجداول ورسائل الواتساب، أحوّله إلى نظام واحد واضح يديره فريقك.",
    cta: "راسلني على واتساب",
    secondary: "شاهد المشاريع",
  },
  layers: [
    { name: "الواجهة", tech: "React / Flutter", text: "ما يراه زبونك وفريقك. ضغطة واحدة تبدأ منها كل العملية." },
    { name: "البوابة", tech: "Caddy", text: "كل طلب يمر من هنا: اتصال مشفّر، وتوجيه إلى المكان الصحيح." },
    { name: "العقل", tech: "Django", text: "قواعد عملك مكتوبة ككود: من يحق له ماذا، وكيف يُحسب كل شيء." },
    { name: "الذاكرة", tech: "PostgreSQL", text: "بياناتك محفوظة ومترابطة، وكل ما فوقها يعتمد عليها." },
  ],
  work: {
    title: "المشاريع",
    lead: "كل مشروع بأربعة أسئلة: ما المشكلة، كيف حُلّت، ما القرار التقني الأهم، وماذا تغيّر.",
    problem: "المشكلة",
    solution: "الحل",
    decision: "القرار التقني",
    result: "النتيجة",
    demo: "مشروع تجريبي",
    visit: "زيارة المشروع",
    empty: "مكان مشروع حقيقي",
    emptyText: "يُملأ من lib/content.ts قبل النشر.",
  },
  services: {
    title: "ماذا أبني لك",
    items: [
      { name: "أنظمة إدارة ولوحات تحكم", text: "المبيعات والمخزون والزبائن والصلاحيات في مكان واحد، بواجهة عربية." },
      { name: "APIs وربط الأنظمة", text: "باك إند موثّق يخدم موقعك وتطبيقك، ويربط الخدمات التي تستخدمها." },
      { name: "تطبيقات موبايل", text: "تطبيق واحد بـ Flutter يعمل على Android وiOS ويتصل بنفس النظام." },
      { name: "النشر والمراقبة", text: "سيرفر مضبوط ونشر آلي وتنبيه عند حدوث خطأ." },
    ],
  },
  process: {
    title: "من أول رسالة إلى التسليم",
    items: [
      { name: "نفهم المشكلة", text: "تشرح لي كيف يسير العمل اليوم وأين يتعطل." },
      { name: "نتفق على النطاق", text: "ما يدخل في النسخة الأولى وما يؤجَّل، مكتوباً قبل البدء." },
      { name: "أبني على مراحل", text: "ترى نسخة تعمل وتجرّبها، ونعدّل قبل الانتقال للمرحلة التالية." },
      { name: "أنشر وأسلّم", text: "النظام يعمل على السيرفر، مع شرح الاستخدام والكود." },
    ],
  },
  stack: {
    title: "التقنيات",
    groups: [
      { name: "الباك إند", items: ["Django", "Django Ninja", "PostgreSQL", "Redis", "Celery"] },
      { name: "الويب", items: ["React", "Next.js", "TypeScript", "Tailwind CSS"] },
      { name: "الموبايل", items: ["Flutter"] },
      { name: "النشر", items: ["Docker Compose", "Caddy", "Cloudflare", "GitHub Actions"] },
      { name: "المراقبة", items: ["Sentry", "Uptime Kuma"] },
    ],
  },
  contact: {
    title: "احكِ لي عن مشروعك",
    about: "أنا سجاد، مهندس حاسبات من النجف. أركّز على الباك إند، وأتابع المشروع كاملاً حتى يعمل عند المستخدم.",
    hint: "يكفي أن تكتب: ما عملك، وما الذي يأخذ وقتك أكثر من اللازم.",
    whatsapp: "واتساب",
    email: "البريد",
    missing: "يُضاف قبل النشر",
  },
  notFound: { title: "هذه الصفحة غير موجودة", back: "العودة إلى الرئيسية" },
};

const en: typeof ar = {
  dir: "ltr",
  name: "Sajjad",
  title: "Sajjad | Software and backend engineer in Najaf, Iraq",
  description: "I build complete systems for businesses: dashboards, APIs and mobile apps, from the database to deployment.",
  skip: "Skip to content",
  navLabel: "Main",
  menu: "Menu",
  lightMode: "Light mode",
  otherLang: "العربية",
  nav: { work: "Projects", services: "Services", process: "Process", stack: "Stack", contact: "Contact" },
  hero: {
    role: "Computer and backend engineer, Najaf",
    headline: "I build complete systems, from database to deployment.",
    lead: "If your business runs on notebooks, spreadsheets and WhatsApp messages, I turn it into one clear system your team can run.",
    cta: "Message me on WhatsApp",
    secondary: "See projects",
  },
  layers: [
    { name: "The interface", tech: "React / Flutter", text: "What your customers and team see. One press starts everything below." },
    { name: "The gate", tech: "Caddy", text: "Every request passes here: encrypted, then sent to the right place." },
    { name: "The mind", tech: "Django", text: "Your business rules as code: who can do what, and how everything adds up." },
    { name: "The memory", tech: "PostgreSQL", text: "Your data, stored and connected. Everything above depends on it." },
  ],
  work: {
    title: "Projects",
    lead: "Each project answers four questions: what was wrong, how it was solved, the key technical decision, and what changed.",
    problem: "Problem",
    solution: "Solution",
    decision: "Technical decision",
    result: "Result",
    demo: "Demo project",
    visit: "Visit project",
    empty: "Space for a real project",
    emptyText: "Filled in from lib/content.ts before launch.",
  },
  services: {
    title: "What I can build for you",
    items: [
      { name: "Management systems and dashboards", text: "Sales, stock, customers and permissions in one place, with an Arabic interface." },
      { name: "APIs and integrations", text: "A documented backend that serves your site and app, and connects the services you use." },
      { name: "Mobile apps", text: "One Flutter app for Android and iOS, connected to the same system." },
      { name: "Deployment and monitoring", text: "A configured server, automated releases, and an alert when something breaks." },
    ],
  },
  process: {
    title: "From first message to handover",
    items: [
      { name: "Understand the problem", text: "You show me how the work runs today and where it gets stuck." },
      { name: "Agree on scope", text: "What goes in the first version and what waits, in writing, before we start." },
      { name: "Build in stages", text: "You try a working version, and we adjust before the next stage." },
      { name: "Deploy and hand over", text: "The system runs on the server, and you get the code and a walkthrough." },
    ],
  },
  stack: {
    title: "Stack",
    groups: [
      { name: "Backend", items: ar.stack.groups[0].items },
      { name: "Web", items: ar.stack.groups[1].items },
      { name: "Mobile", items: ar.stack.groups[2].items },
      { name: "Deployment", items: ar.stack.groups[3].items },
      { name: "Monitoring", items: ar.stack.groups[4].items },
    ],
  },
  contact: {
    title: "Tell me about your project",
    about: "I'm Sajjad, a computer engineer from Najaf. I focus on the backend and see the whole project through until people are using it.",
    hint: "Two things are enough to start: what you do, and what takes more of your time than it should.",
    whatsapp: "WhatsApp",
    email: "Email",
    missing: "Added before launch",
  },
  notFound: { title: "This page doesn't exist", back: "Back to home" },
};

export const content = { ar, en };
export type Content = typeof ar;
