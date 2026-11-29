# Volna

Мессенджер в стиле Material You 3 + Liquid Glass. Чаты, группы, звонки (аудио и видео), стикеры, эмодзи, подарки за монеты с фейерверком, Volna Premium, значки профилей в виде фигур M3, вход через Telegram-бота.

- **Android 10+** — APK из [Releases](../../releases)
- **iOS 15+** — сайт в Safari → «Поделиться» → «На экран „Домой“» (работает как приложение)
- **Браузер** — GitHub Pages

Без сервера (пустой `web/config.js`) приложение запускается в **демо-режиме**: всё работает локально в браузере, собеседники отвечают автоматически.

## Как это устроено

| Часть | Где работает | Цена |
|---|---|---|
| Сайт / PWA (`web/`) | GitHub Pages | бесплатно |
| База, сообщения в реальном времени, звонки (сигналинг) | Supabase, бесплатный тариф | бесплатно |
| Вход и админ-команды (`supabase/functions`) | Supabase Edge Functions | бесплатно |
| Telegram-бот (коды входа) | вебхук на функцию `tg-bot` | бесплатно |

Cloudflare и свой сервер не нужны. Бесплатный проект Supabase засыпает после 7 дней без активности: тогда нажмите «Restore» в панели.

**Что публично, а что секретно.** `supabaseUrl` и `anon`-ключ в `web/config.js` видны всем: это нормально, их нельзя спрятать в сайте. Защищают данные правила RLS в `schema.sql`: чужие чаты не читаются, монеты, премиум и значки нельзя изменить с клиента. Токен бота и `service_role`-ключ хранятся **только** в секретах Supabase и в репозиторий не попадают.

## Запуск сервера (один раз, ~15 минут)

1. **Supabase.** Зарегистрируйтесь на supabase.com → New project. В Settings → API скопируйте `Project URL` и `anon public` ключ.
2. **База.** SQL Editor → New query → вставьте весь `supabase/schema.sql` → Run.
3. **Бот.** В Telegram у @BotFather: `/newbot` → получите токен и имя бота (например `volna_login_bot`). Узнайте свой Telegram ID у @userinfobot.
4. **Функции.** Установите Supabase CLI и выполните в папке репозитория:
   ```bash
   supabase login
   supabase link --project-ref <ref-из-URL>
   supabase secrets set TG_BOT_TOKEN=<токен> TG_BOT_USERNAME=volna_login_bot \
     TG_WEBHOOK_SECRET=<любая-длинная-строка> OWNER_TG_IDS=<ваш-telegram-id>
   supabase functions deploy auth --no-verify-jwt
   supabase functions deploy tg-bot --no-verify-jwt
   ```
5. **Вебхук бота** (откройте ссылку в браузере один раз):
   `https://api.telegram.org/bot<токен>/setWebhook?url=https://<ref>.supabase.co/functions/v1/tg-bot&secret_token=<та-же-строка>`
6. **Клиент.** Впишите в `web/config.js` `supabaseUrl`, `supabaseAnonKey`, `botUsername` и закоммитьте.
7. **Сайт.** В репозитории: Settings → Pages → Source: **GitHub Actions**. После пуша сайт появится по адресу `https://weqkj.github.io/volna/`.
8. **Релиз.** `git tag v0.2.0 && git push origin v0.2.0` — GitHub соберёт APK и выложит его в Releases.

## Вход

Пользователь нажимает «Войти через Telegram» → открывается бот → «Старт» → бот присылает 6-значный код → код вводится в Volna. Пароли и SMS не нужны. У каждого нового пользователя сразу **неделя Volna Premium бесплатно**.

## Команды владельца в боте

Работают только для ID из `OWNER_TG_IDS`.

| Команда | Что делает |
|---|---|
| `/coins @user 500` | начислить монеты (отрицательное число — списать) |
| `/premium @user 30` | выдать премиум на N дней |
| `/badge @user dev` | выдать значок |
| `/unbadge @user dev` | снять значок |
| `/badges` | список значков |
| `/user @user` | баланс, премиум, значки |
| `/stats` | число пользователей и сообщений |

Значки: `dev` Разработчик, `friend` Друг, `verified` Подтверждён, `mod` Модератор, `early` Ранний доступ, `vip` VIP. Новый значок — строка в таблице `badge_types` (формы: cookie, flower, sunny, clover, burst, gem, pill, heart) и в `BADGES` в `web/data.js`.

## Монеты

Монеты покупаются у **@nuxoku** в Telegram или в канале Volna; владелец начисляет их командой `/coins`. Тратятся на подарки (150–600) и продление Premium (300 монет = 30 дней, цена в `config.js` и `buy_premium()`).

## Звонки

WebRTC: сигналинг идёт через Supabase Realtime, голос и видео — напрямую между устройствами (STUN Google). В большинстве сетей этого хватает; за строгими корпоративными NAT нужен TURN-сервер (его можно добавить в `ICE` в `app.js`).

## Структура

```
web/                    сайт и приложение (index.html, app.js, data.js, style.css)
web/assets/             иконки, стикеры Donut, подарки (Lottie), звуки
supabase/schema.sql     таблицы, правила доступа, функции (подарки, премиум)
supabase/functions/     auth — вход по коду; tg-bot — бот и админ-команды
.github/workflows/      pages.yml — сайт; release.yml — APK и релиз
```

## iOS-приложение в App Store

Для нативной сборки под iOS нужен Mac с Xcode и аккаунт Apple Developer ($99 в год). Проект на Capacitor уже готов к этому (`npx cap add ios`). Без них на iOS 15+ Volna ставится как веб-приложение с экрана «Домой».

Стикеры и подарки — Lottie-анимации из сторонних наборов Telegram. Для публичного релиза лучше получить разрешение их авторов или заменить своими.
