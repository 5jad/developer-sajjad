# سجاد أمان: الموقع الشخصي

Next.js (static export) + TypeScript + Tailwind + shadcn/ui. العربية على `/` والإنكليزية على `/en/`.

```bash
npm install
npm run dev
npm run build      # الناتج في out/
```

- **النصوص والمشاريع:** `lib/content.ts`. قسم الأعمال يظهر عند إضافة أول مشروع إلى `projects`.
- **الصورة:** ضعها في `public/` ثم اكتب مسارها في `profile.portrait`.
- **التصميم:** `docs/design-system.md`.

## النشر

```bash
SITE_ADDRESS=example.com NEXT_PUBLIC_SITE_URL=https://example.com docker compose up -d --build
```

Caddy يصدر شهادة HTTPS للدومين تلقائياً.
