# VP agency · Website

Сайт https://vpagency.de. Next.js 16 (App Router), CSS Modules, хостинг Vercel.
Язык сайта немецкий. Обновлено 21.12.2026.

## Запуск

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # проверка сборки перед пушем
```

Для формы локально нужен файл `.env.local` (образец: `.env.example`).

## Где что лежит

| Что | Где |
|---|---|
| Тексты главной и общих блоков | `src/content/home.ts`, `src/content/home-more.ts` |
| Услуги, технологии, каталог | `src/content/catalog.ts`, `service-pages.ts`, `tech-*.ts` |
| Проекты (кейсы) | `src/content/cases.ts`, картинки в `public/projects` |
| Глоссарий | `src/data/glossar.ts` |
| Юридические данные (компания, хостинг) | `src/data/legal.ts` |
| Компоненты страниц | `src/components/home/*` |
| Стили и токены дизайна | `src/components/home/home.module.css` |
| SEO: title, description, canonical | `src/lib/seo.ts`, metadata в `src/app/**/page.tsx` |
| Разметка schema.org | `src/lib/schema.ts` |
| Форма заявки (сервер) | `src/app/api/anfrage/route.ts` |
| Форма заявки (интерфейс) | `src/components/home/AnfrageForm.tsx` |
| Аналитика | `src/components/Analytics.tsx`, `src/lib/track.ts` |
| Скрипт Google-таблицы заявок | `scripts/anfrage-sheet.gs` |
| Бренд: профиль, контент, концепция | `brand/` |

Стайлгайд и маркетинговые документы ведутся в проекте Claude «vpagency»
(`claude/styleguide.md`, план соцсетей, промпты для картинок).

## Правила текстов

- Пишем о ситуации владельца бизнеса, а не о технологиях.
- В конце заголовков, предложений и описаний точку не ставим.
- Длинное тире «—» в текстах сайта не используем.
- На кнопках нет слова «kostenlos».

## Форма заявки

Форма отправляет `POST /api/anfrage`. Сервер проверяет поля и защиту от ботов
(скрытое поле, минимум 3 секунды на форме), отправляет письмо с файлами через
SMTP и, если задан `SHEET_WEBHOOK_URL`, добавляет строку в Google-таблицу.

С заявкой уходят: тип входа (`problem` или `aufgabe`), описание, имя, телефон,
e-mail (необязательно), страница, «дверь», источник (UTM или referrer), файлы.
Файлы до 4 МБ вместе: это лимит запроса на Vercel.

Без настроек SMTP сервер отвечает 503, а форма показывает телефон.

### Переменные окружения (Vercel → Settings → Environment Variables)

Отмечать окружения **Production** и **Preview**. После добавления или
изменения переменных нужен **Redeploy**: старые сборки их не видят.

| Переменная | Сейчас (временно) |
|---|---|
| SMTP_HOST | smtp.gmail.com |
| SMTP_PORT | 465 |
| SMTP_USER | vpagency.de@gmail.com |
| SMTP_PASS | пароль приложения Google (16 символов), не обычный пароль |
| MAIL_FROM | `VP agency Website <vpagency.de@gmail.com>` |
| MAIL_TO | vpagency.de@gmail.com |
| SHEET_WEBHOOK_URL, SHEET_WEBHOOK_SECRET | не заданы (таблица не подключена) |
| NEXT_PUBLIC_UMAMI_WEBSITE_ID | не задан (аналитика не подключена) |

Позже временный Gmail заменить ящиком на домене (почта домена обслуживается
ALL-INKL, MX уже настроен).

## Аналитика

Umami Cloud, регион EU, без cookies. Скрипт подключается, только если задан
`NEXT_PUBLIC_UMAMI_WEBSITE_ID`. События: `anfrage-oeffnen`, `anfrage-gesendet`,
`anfrage-fehler`, `telefon`, `email`, `leistung`, `technik`, `projekt`,
остальные клики `klick` (с текстом, страницей и областью).

## Домен и DNS

- DNS и почта домена: ALL-INKL (KAS), ns5/ns6.kasserver.com.
- `vpagency.de` ведёт на Vercel.
- `www.vpagency.de` пока ведёт на старый сервер ALL-INKL: нужно добавить www
  в Vercel (Domains, редирект на vpagency.de) и поменять запись `www` в KAS.

## Ветки и выкладка

- `main` = живой сайт.
- `launch-seo-blockers` = SEO, рабочая форма, аналитика, обновлённые
  юридические тексты. Тестовая сборка Vercel:
  https://vp-agency-git-launch-seo-blockers-valleriis-projects.vercel.app
  (открывается только после входа в Vercel). После проверки формы
  ветка сливается в `main`.

## Перед запуском

- [ ] Форма: переменные SMTP на Vercel, Redeploy, тестовая заявка дошла
- [x] Контактный адрес на сайте: vpagency.de@gmail.com (временно; позже ящик на домене)
- [ ] `www.vpagency.de` → Vercel
- [ ] Слить `launch-seo-blockers` в `main`
- [ ] Umami: аккаунт (регион EU), ID сайта на Vercel
- [ ] Google Search Console и Bing Webmaster Tools (проверка через DNS в KAS)
- [ ] Impressum и Datenschutz проверены юристом; договоры обработки данных
      с Vercel, Google, Umami
