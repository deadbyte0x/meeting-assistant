# Meetly

Meetly — веб-приложение для анализа расшифровок встреч. Пользователь вставляет
текст встречи, отправляет его на сервер, а сервер через языковую модель
возвращает название встречи, краткое резюме и список задач с ответственными и
сроками. Результат можно скопировать одной кнопкой, история встреч хранится в
браузере.

Проект состоит из двух приложений:

- `Frontend` — интерфейс на React: форма, история встреч, вывод результата.
- `Backend` — API на NestJS: принимает расшифровку, обращается к LLM и
  возвращает готовый JSON.

У каждой части есть свой README с подробностями:
[Frontend/README.md](Frontend/README.md) и [Backend/README.md](Backend/README.md).

## Как связаны фронтенд и бэкенд

Вся связь идёт через один HTTP-эндпоинт: `POST /api/meetings/analyze`.

1. Пользователь вставляет расшифровку в поле и нажимает «Проанализировать
   встречу».
2. Frontend отправляет `POST`-запрос на `/api/meetings/analyze` с телом
   `{ "transcript": "текст расшифровки" }`.
3. Backend проверяет запрос: в теле должен быть только `transcript`, и это
   непустая строка. Затем собирает промпт и отправляет расшифровку в модель
   через OpenAI-совместимый API.
4. Модель возвращает JSON с заголовком, резюме и задачами. Backend проверяет
   его структуру, приводит даты к формату `YYYY-MM-DD`, отбрасывает пустые
   задачи и отдаёт результат фронтенду.
5. Frontend проверяет ответ, показывает резюме и задачи и сохраняет встречу в
   историю.

В Docker-режиме перед приложениями стоит nginx. Он раздаёт собранный фронтенд и
проксирует запросы к API на backend, поэтому браузер работает с одним адресом,
без отдельной настройки CORS.

```
Браузер
  │
  ▼
nginx :8080
  ├── /          → статика React (index.html, JS, CSS)
  └── /api/*     → backend :3000 → LLM API
```

При локальной разработке nginx не используется: фронтенд обращается к backend
напрямую по адресу `http://localhost:3000/api` (CORS на бэкенде включён).

Ключ и промпт к модели хранятся только на бэкенде и в браузер не попадают.

## Что умеет приложение

- Анализ расшифровки: заголовок встречи, краткое резюме и список задач с
  ответственными и сроками.
- История встреч в боковой панели: переключение между встречами и удаление.
  История сохраняется в `localStorage` и не пропадает после перезагрузки.
- Копирование резюме и списка задач в буфер обмена.
- Состояния загрузки и ошибки: во время запроса показываются скелетоны, при
  ошибке — сообщение и кнопка «Попробовать ещё раз», введённый текст остаётся
  на месте.
- Адаптивная вёрстка: на телефоне боковая панель выезжает по кнопке, на
  десктопе всегда видна.

## Структура репозитория

```
meeting-assistant/
├── Docker-compose.yml     # nginx, сборка фронтенда, backend
├── .env.example           # шаблон переменных для Docker
├── Frontend/              # React-приложение
│   ├── src/
│   ├── .env.example       # шаблон для локального запуска фронтенда
│   ├── Dockerfile
│   ├── nginx.conf
│   └── README.md
└── Backend/               # NestJS API
    ├── src/
    ├── test/
    ├── .env.example       # шаблон для локального запуска бэкенда
    ├── Dockerfile
    └── README.md
```

## Запуск через Docker Compose

Понадобятся Docker и Docker Compose.

### 1. Создать `.env` из шаблона

```bash
cp .env.example .env
```

В PowerShell:

```powershell
Copy-Item .env.example .env
```

Шаблон выглядит так:

```bash
#Frontend
VITE_API_BASE_URL=http://YOUR_DOMAIN/api

#Backend
YOUR_API_KEY=YOUR_KEY
BASE_URL=https://openrouter.ai/api/v1
MODEL=deepseek/deepseek-v4.1-flash-1214

PORT=3000
```

Что поменять:

- `YOUR_KEY` — ключ провайдера модели;
- `YOUR_DOMAIN` — домен, на котором будет открываться приложение. Для
  локального запуска на своей машине можно указать `/api` — тогда запросы
  пойдут на тот же адрес, где открыта страница;
- `BASE_URL` и `MODEL` — если используете другого провайдера или модель.

### 2. Запустить

```bash
docker compose up --build
```

### 3. Открыть

- приложение: http://localhost:8080
- API напрямую: http://localhost:3000/api

Остановить — `Ctrl+C`, затем `docker compose down`.

Что происходит при запуске: сервис `frontend-build` собирает React-приложение и
складывает готовые файлы в общий volume, после чего завершается. `nginx`
раздаёт эти файлы и проксирует API. `backend` стартует на порту 3000 и читает
переменные из корневого `.env`.

## Запуск без Docker

Нужен Node.js 22 или новее. Backend и frontend запускаются в двух отдельных
терминалах.

### Backend

```bash
cd Backend
npm install
cp .env.example .env
npm run start:dev
```

В `Backend/.env` заполните `YOUR_API_KEY`, `BASE_URL` и `MODEL`. Сервер
поднимется на http://localhost:3000.

### Frontend

```bash
cd Frontend
npm install
cp .env.example .env.local
npm run dev
```

В `Frontend/.env.local` замените `YOUR_DOMAIN` на `localhost:3000`, чтобы
получилось:

```bash
VITE_API_BASE_URL=http://localhost:3000/api
```

Приложение откроется на http://localhost:5173.

## Переменные окружения

Для Docker все переменные лежат в одном `.env` в корне репозитория. При
локальном запуске частей по отдельности у каждой части свой файл:

| Файл | Для чего | Куда копировать |
| --- | --- | --- |
| `.env.example` (корень) | Docker Compose | `.env` в корне |
| `Backend/.env.example` | локальный backend | `Backend/.env` |
| `Frontend/.env.example` | локальный frontend | `Frontend/.env.local` |

| Переменная | Кто использует | Обязательна | По умолчанию | Назначение |
| --- | --- | --- | --- | --- |
| `PORT` | backend | нет | `3000` | порт HTTP-сервера |
| `YOUR_API_KEY` | backend | да | — | ключ провайдера модели |
| `BASE_URL` | backend | да | — | адрес OpenAI-совместимого API |
| `MODEL` | backend | да | — | идентификатор модели |
| `VITE_API_BASE_URL` | frontend | нет | `/api` | база для запросов к API |

`VITE_API_BASE_URL` подставляется в бандл во время сборки фронтенда, поэтому
после её изменения фронтенд нужно пересобрать.

## API

Полное описание с примерами и кодами ошибок — в
[Backend/README.md](Backend/README.md). Коротко:

```http
POST /api/meetings/analyze
Content-Type: application/json

{ "transcript": "текст расшифровки" }
```

Ответ `201 Created`:

```json
{
  "title": "Планирование релиза",
  "analysis": {
    "summary": "Команда согласовала план релиза и сроки миграции.",
    "tasks": [
      {
        "title": "Подготовить релизные заметки",
        "assignee": "Анна",
        "dueDate": "2026-12-24"
      }
    ]
  }
}
```

Если ответственный или срок не названы, соответствующее поле будет `null`.

## Проверка бэкенда

```bash
curl -X POST http://localhost:3000/api/meetings/analyze \
  -H "Content-Type: application/json" \
  -d '{"transcript":"Анна: Михаил, закончишь миграцию к четвергу? Михаил: Да, к четвергу."}'
```

## Скрипты

Frontend (`cd Frontend`):

```bash
npm run dev       # dev-сервер на http://localhost:5173
npm run build     # проверка типов и сборка в dist/
npm run preview   # предпросмотр собранной версии
npm run lint      # ESLint
```

Backend (`cd Backend`):

```bash
npm run start:dev   # запуск с перезапуском при изменениях
npm run start:prod  # запуск собранной версии из dist/
npm run build       # сборка в dist/
npm run lint        # oxlint
npm run test        # тесты Vitest
npm run test:cov    # тесты с покрытием
npm run format      # Prettier
```
