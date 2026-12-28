export type Locale = "ar" | "en";
type Text = Record<Locale, string>;

export type Project = {
  title: Text;
  /** What it does and for whom, in one or two sentences. */
  summary: Text;
  tech: string[];
  url?: string;
};

export const profile = {
  name: { ar: "سجاد أمان", en: "Sajjad Aman" } satisfies Text,
  email: "eng.sajjad.aman@gmail.com",
  github: "https://github.com/5jad",
  /** Put the photo in public/ and set its path, e.g. "/portrait.jpg". */
  portrait: undefined as string | undefined,
};

/** The projects section stays hidden until this list has an entry. */
export const projects: Project[] = [];

/** A request's real order through the stack. */
export const route: { name: string; role: Text }[] = [
  {
    name: "Next.js / Flutter",
    role: {
      ar: "يضغط المستخدم زراً في الموقع أو التطبيق، فينطلق الطلب.",
      en: "Someone taps a button on the site or in the app, and a request sets off.",
    },
  },
  {
    name: "Cloudflare",
    role: {
      ar: "يستقبل الطلب ويصدّ الهجمات قبل أن تصل إلى الخادم.",
      en: "Receives it and turns attacks away before they reach the server.",
    },
  },
  {
    name: "Caddy",
    role: {
      ar: "يؤمّن الاتصال بشهادة HTTPS ويوجّه الطلب إلى الخدمة الصحيحة.",
      en: "Secures the connection with HTTPS and passes it to the right service.",
    },
  },
  {
    name: "Django Ninja",
    role: {
      ar: "يتحقق من الهوية والبيانات، وينفّذ منطق العمل.",
      en: "Checks identity and input, then runs the business logic.",
    },
  },
  {
    name: "PostgreSQL + Redis",
    role: {
      ar: "تُحفظ البيانات في PostgreSQL، ويبقى ما يتكرر طلبه جاهزاً في Redis.",
      en: "PostgreSQL keeps the data. Redis keeps the frequent answers close.",
    },
  },
  {
    name: "Celery",
    role: {
      ar: "يُنجز الأعمال الطويلة في الخلفية، فلا ينتظرها المستخدم.",
      en: "Finishes long jobs in the background, so nobody waits for them.",
    },
  },
];

export const skills: { area: Text; items: string }[] = [
  { area: { ar: "الباك إند", en: "Backend" }, items: "Python, Django, Django Ninja, PostgreSQL, Redis, Celery" },
  { area: { ar: "الويب", en: "Web" }, items: "TypeScript, React, Vite, Next.js, Tailwind CSS, shadcn/ui" },
  { area: { ar: "الموبايل", en: "Mobile" }, items: "Flutter" },
  { area: { ar: "النشر والمراقبة", en: "Deployment and monitoring" }, items: "Docker Compose, Caddy, Cloudflare, GitHub Actions, Sentry, Uptime Kuma" },
  { area: { ar: "أعرف أيضاً", en: "Also familiar with" }, items: "C++, C#, SQL Server" },
];

export const copy = {
  ar: {
    title: "سجاد أمان، مهندس حاسبات ومطوّر باك إند من النجف",
    description: "مهندس حاسبات من النجف. أبني الأنظمة التي تعمل خلف المواقع والتطبيقات باستخدام Django وPostgreSQL، من الفكرة إلى النشر.",
    skip: "انتقل إلى المحتوى",
    nav: { about: "عني", route: "كيف أبني", work: "أعمالي", contact: "تواصل" },
    switchTo: "English",
    headline: "أبني الجزء الذي لا تراه من التطبيق، وتعتمد عليه.",
    intro: "مهندس حاسبات من النجف، متخصص في الباك إند.",
    write: "راسلني",
    github: "حسابي على GitHub",
    aboutTitle: "عني",
    about: [
      "أنا سجاد، مهندس حاسبات من النجف. أبني مشاريع كاملة، من الواجهة إلى الخادم، لكن تركيزي على الباك إند: قاعدة بيانات مرتبة، وواجهات برمجية واضحة، ونظام يُنشر ويُراقَب.",
      "أستعين بالذكاء الاصطناعي في عملي اليومي، وأعمل حالياً على تأسيس شركة برمجية.",
    ],
    portraitAlt: "صورة سجاد أمان",
    routeTitle: "ماذا يحدث بعد ضغطة الزر",
    routeIntro: "هذا هو الستاك الذي أبني به، بالترتيب الذي يمر به الطلب. أرسل طلباً وتابعه.",
    send: "أرسل طلباً",
    sending: "الطلب في الطريق",
    delivered: "وصل الطلب",
    skillsTitle: "الأدوات",
    workTitle: "أعمالي",
    visit: "افتح المشروع",
    contactTitle: "عندك مشروع يحتاج باك إند؟",
    contact: "اكتب لي ما تريد بناءه ولمن، ونبدأ من هناك.",
    copy: "انسخ البريد",
    copied: "نُسخ البريد",
    place: "النجف، العراق",
  },
  en: {
    title: "Sajjad Aman, computer engineer and backend developer in Najaf",
    description: "Computer engineer in Najaf, Iraq. I build the systems behind websites and apps with Django and PostgreSQL, from idea to deployment.",
    skip: "Skip to content",
    nav: { about: "About", route: "How I build", work: "Work", contact: "Contact" },
    switchTo: "العربية",
    headline: "I build the part of the app you never see, and always rely on.",
    intro: "Computer engineer in Najaf, focused on backend.",
    write: "Email me",
    github: "My GitHub",
    aboutTitle: "About",
    about: [
      "I’m Sajjad, a computer engineer from Najaf, Iraq. I build complete projects, from interface to server, but my focus is the backend: a well-ordered database, clear APIs, and a system that is deployed and monitored.",
      "I work with AI tools every day, and I’m currently founding a software company.",
    ],
    portraitAlt: "Portrait of Sajjad Aman",
    routeTitle: "What happens after the tap",
    routeIntro: "This is the stack I build with, in the order a request meets it. Send one and follow it.",
    send: "Send a request",
    sending: "On its way",
    delivered: "Request delivered",
    skillsTitle: "Tools",
    workTitle: "Work",
    visit: "Open project",
    contactTitle: "Have a project that needs a backend?",
    contact: "Tell me what you want to build and who it’s for. We’ll start there.",
    copy: "Copy email",
    copied: "Email copied",
    place: "Najaf, Iraq",
  },
} as const;
