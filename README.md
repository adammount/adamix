# Adamix

**Русский** · [English](./README.en.md)

Видеохостинг: загрузка и транскодинг видео в несколько разрешений, каналы, плейлисты, студия автора. Self-hosted альтернатива YouTube на одном VPS.

[![Live Demo](https://img.shields.io/badge/Live_Demo-adamics.uk-0A84FF?style=for-the-badge)](https://adamics.uk)
[![Кейс](https://img.shields.io/badge/Кейс-adammount.org-1C1C1E?style=for-the-badge)](https://adammount.org/projects/adamix)
[![Source](https://img.shields.io/badge/Source-GitHub-181717?style=for-the-badge&logo=github)](https://github.com/adammount/adamix)

> **Тестовый аккаунт:** `maddixmusic@test.com` / `123456`
> Любой канал из демо-данных доступен по схеме `<slug>@test.com` с тем же паролем — например `johnsummit@test.com`, `novasessions@test.com`.

![Demo](./assets/demo.gif)

## Что внутри

Пет-проект под портфолио, где хотелось взять домен, в котором фронтенд не сводится к формам и таблицам, а бэкенд — к CRUD.

Сложность здесь в двух вещах: тяжёлые файлы и время. Видео надо принять, перекодировать в несколько разрешений и показать пользователю прогресс, пока это происходит. А на клиенте — плеер, который переключает качество, не теряя позицию, и не мешает набирать комментарий.

Ограничение — один VPS без облачных сервисов и без бюджета на инфраструктуру. Хранилище и обработка сделаны своими силами.

Из этого выросли решения ниже.

## Стек

| | |
|---|---|
| **Frontend** | Next.js 16 (App Router, Turbopack), React 19, TypeScript strict, TanStack Query, Redux Toolkit, React Hook Form, Tailwind CSS 4 (CSS-first), SCSS-модули, axios, jose, react-hotkeys-hook |
| **Backend** | NestJS 11 (модульный монолит), PostgreSQL 17, Prisma 7 (driver adapter `@prisma/adapter-pg`), fluent-ffmpeg, helmet, class-validator |
| **Авторизация** | JWT (access короткоживущий, refresh в HttpOnly-cookie), Argon2, reCAPTCHA, подтверждение почты, edge-проверка в middleware |
| **Внешнее** | Nodemailer + Mailgun, @react-email, Google reCAPTCHA |
| **Инфраструктура** | Turborepo + bun workspaces, Docker Compose (db + backend + frontend), Next.js standalone, деплой через Dokploy, PWA на собственном service worker |

## Решения, которыми доволен

### Транскодинг без стриминг-сервера

При загрузке backend через `ffprobe` читает исходное разрешение и берёт из набора 360p–4K только те профили, которые не превышают оригинал — апскейла не бывает. Каждое разрешение кодируется последовательно и кладётся в свою поддиректорию (`uploads/videos/<quality>/<file>`), поэтому плеер переключает качество простой подменой URL: ни манифестов, ни отдельного стриминг-сервера.

Ответ на загрузку отдаётся сразу после сохранения оригинала, кодирование идёт в фоне. Клиент получает имя файла и опрашивает `GET /upload-file/status/:fileName`. Прогресс считается сквозным по всем разрешениям — доля текущего профиля складывается с уже завершёнными, — поэтому шкала растёт монотонно, а не сбрасывается на каждом проходе.

### Поллинг, который сам себя останавливает

Статус обработки — обычный `useQuery` с динамическим `refetchInterval`: функция читает последнее значение прогресса и возвращает интервал, пока он меньше 100, и `false` при завершении. Опрос прекращается без `useEffect`-таймеров и ручной очистки, форма публикации разблокируется реактивно. Тост об успехе подгружается динамическим `import()`, чтобы `react-hot-toast` не попадал в бандл страницы загрузки.

### Плеер — композиция хуков, а не компонент-монолит

Каждая ответственность вынесена отдельно: `usePlayPause`, `useVideoProgress`, `useVideoVolume`, `useVideoQuality`, `useFullScreen`, `useSkipTime`, `useVideoHotkeys`. Все принимают общий `ref` на `<video>` и собираются в `useVideoPlayer`, поэтому поведение меняется по частям.

При смене качества позиция сохраняется: хук запоминает `currentTime`, подменяет `src` на другой профиль и восстанавливает время. Визуально это смена битрейта, а не перезапуск ролика.

### Горячие клавиши, не мешающие вводу

Пробел обрабатывается собственным `keydown`-слушателем с проверкой `target`: если фокус в `input`, `textarea` или `contenteditable`, событие пропускается — иначе видео вставало бы на паузу при наборе комментария. Остальное (`←/→` перемотка, `↑/↓` громкость, `m`, `f`, `t`) объявлено через `react-hotkeys-hook` с `preventDefault` на стрелках, чтобы страница не скроллилась.

### Проверка доступа до рендера, но не вместо сервера

Refresh-токен живёт только в HttpOnly-cookie и недоступен JS, access — короткоживущий, пароли на Argon2. Приватные разделы (`/studio`, `/my`) закрыты в Next.js middleware: токен верифицируется через `jose` прямо на edge, и неавторизованный редиректится до того, как отрендерится страница. При этом источник истины остаётся на API: ресурсы студии проверяются на владение, чужой `id` возвращает 403.

### Серверный стейт не дублируется в стор

Лента, видео, каналы, плейлисты, комментарии, история — всё живёт в TanStack Query с инвалидацией по ключам после мутаций. Redux Toolkit оставлен исключительно под сессию: пользователь, `isLoggedIn`, access-токен. Серверные сущности в стор не копируются.

### PWA с раздельными кешами и осознанными исключениями

Собственный service worker без workbox разводит трафик по трём версионированным кешам — статика, изображения, runtime — по стратегии stale-while-revalidate, старые кеши удаляются в `activate`. Навигация при офлайне падает на кешированную страницу или `/offline`.

Принципиально исключены `/api/` и `/uploads/`: ответы API должны быть свежими, а кеширование видеофайлов быстро переполнило бы квоту и сломало бы range-запросы плеера.

## Функциональность

**Зритель**
- Лента, тренды, категории, полнотекстовый поиск, рекомендации с исключением просмотренного
- Плеер: качество с сохранением позиции, перемотка, громкость, полноэкранный и театральный режимы, ambient-подсветка
- Плейлисты, лайки, история просмотров, подписки, комментарии

**Автор**
- Загрузка видео с транскодингом и индикацией прогресса
- Студия: свои видео с поиском и пагинацией, создание, редактирование, удаление, обложки и теги
- Канал: баннер, аватар, счётчик подписчиков

**Общее**
- Регистрация и вход с reCAPTCHA, подтверждение почты, настройки профиля и канала
- PWA: установка на устройство, офлайн-страница, кеширование статики
- Адаптив от мобильного до десктопа

## Архитектура

Монорепо на Turborepo + bun workspaces: два приложения с общим тулингом и единым `.env` для прод-стека.

```
apps/
  backend/               # NestJS, модульный монолит
    src/
      auth/              # JWT-стратегия, guards, refresh-токены
      media/             # загрузка, транскодинг ffmpeg, пайпы валидации
      video/             # публичные видео, studio/ (CRUD автора), comment/
      channel/ user/ playlist/ category/ watch-history/ settings/
      email/             # @react-email шаблоны
    prisma/schema/       # схема, разбитая по доменам
  frontend/              # Next.js App Router
    src/
      app/               # (public) / auth / my / studio / offline
      components/ui/     # video-player (композиция хуков), video-card, ...
      services/          # слой доступа к API
      server-actions/    # middlewares защиты роутов (edge)
      store/             # Redux Toolkit: только сессия
    public/sw.js         # service worker
docker-compose.yml       # прод: db + backend + frontend
docker-compose.dev.yml   # dev: только PostgreSQL
```

На бэкенде бизнес-логика в сервисах, Prisma используется напрямую — слой репозиториев-обёрток не заводил, он бы ничего не добавил. Валидация входящих данных — DTO с class-validator, загружаемые файлы проходят через пайпы проверки типа и папки назначения.

### Известные ограничения

Транскодинг выполняется в процессе Node.js, прогресс хранится в памяти (`Map`). Для одного инстанса это работает, но состояние не переживает рестарт и не масштабируется горизонтально. Следующий шаг — вынести обработку в очередь (BullMQ + Redis) с отдельным воркером и статусом в БД; тогда же логично перевести хранилище на S3-совместимое с раздачей через CDN.

## Запуск

Требуется [Bun](https://bun.sh) ≥ 1.2.8, Docker и установленный ffmpeg.

```bash
git clone https://github.com/adammount/adamix.git
cd adamix
bun install

# 1. Поднять PostgreSQL
bun run db:dev

# 2. Создать .env из примеров и заполнить значения
cp apps/backend/.env.example apps/backend/.env
cp apps/frontend/.env.example apps/frontend/.env

# 3. Применить схему к БД и засидить демо-данными
cd apps/backend && bun run db:reset && bun run seed:run && cd ../..

# 4. Запустить backend (4200) и frontend (3000)
bun run dev
```

Прод-стек целиком поднимается из корня:

```bash
cp .env.example .env     # заполнить значения
docker compose up -d --build
```

Обязательные переменные: `DATABASE_URL`, `JWT_SECRET`, `CLIENT_URL`, `API_URL`, `RECAPTCHA_SECRET_KEY`, SMTP-доступы, `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_RECAPTCHA_SITE_KEY` — полный список в `.env.example`.

## Дизайн

Макет и визуальная система — собственная разработка: сетка на масштабируемом `rem`, стеклянные поверхности, ambient-подсветка плеера от кадра видео.

---

Подробный кейс: [adammount.org/projects/adamix](https://adammount.org/projects/adamix)

[GitHub](https://github.com/adammount) · [LinkedIn](https://www.linkedin.com/in/shamil-aydemirov-18a761429) · [adammount.org](https://adammount.org)
