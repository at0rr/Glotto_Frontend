# Глоттохронология · Лабораторная работа № 6

Клиентское приложение для просмотра и публикации карточек языков, связанных со списками Сводеша. В каталоге можно выбрать год расхождения языков, а в видеоленте — посмотреть описание, процент лексических совпадений и дополнительные сведения о языке. Процент совпадений и дата расхождения вводятся при публикации карточки.

Цель работы — завершить интерфейс пользователя на React, хранить состояние авторизации и фильтра в Redux Toolkit и вызывать API карточек через асинхронные действия и сгенерированный Axios-клиент.

Фронтенд использует React, TypeScript, Vite, React Router, React-Bootstrap, Redux Toolkit, Axios и OpenAPI Generator. Сервер работает на Go и Gin, использует PostgreSQL, Redis и MinIO. [Репозиторий бэкенда, ветка `Frontend_Glotto`](https://github.com/at0rr/Glottochronology/tree/Frontend_Glotto)

## Страницы

| Маршрут | Страница | Что можно сделать |
| --- | --- | --- |
| `/` | Видеолента | Посмотреть карточку языка с видео, раскрыть описание и атрибуты, перейти к следующей карточке. После входа можно поставить или снять лайк. |
| `/grid` | Плитка | Просмотреть опубликованные карточки, выбрать год расхождения в календаре или сбросить фильтр. Календарь поддерживает годы с 2000 г. до н. э. до текущего года. Автор карточки или администратор может её удалить. |
| `/login` | Вход | Войти по логину и паролю. После входа в нижнем меню появляется кнопка «Выход». |
| `/add` | Добавление | После входа создать черновик с названием, флагом и видео. На втором шаге заполнить описание, процент совпадений, дату расхождения, языковую семью и размер списка, затем опубликовать карточку. |

## Запуск фронтенда

Понадобятся Git, Node.js 22.12+ и npm. Команды выполняются в корне ветки `Redux_API`, где лежат `package.json` и `vite.config.ts`.

```bash
git clone --branch Redux_API https://github.com/at0rr/Glotto_Frontend.git
cd Glotto_Frontend
npm ci
npm run dev
```

Откройте [http://localhost:3000](http://localhost:3000). Для демонстрации без бэкенда откройте ленту и плитку в гостевом режиме. При ошибке запроса обе страницы используют карточки из [`src/data/mock.ts`](src/data/mock.ts).

## Запуск с бэкендом

В отдельном терминале запустите PostgreSQL, Redis, MinIO и Adminer. Понадобятся Docker Compose и Go 1.26+.

```bash
git clone --branch Frontend_Glotto https://github.com/at0rr/Glottochronology.git
cd Glottochronology
docker compose up -d
```

Создайте в корне бэкенда файл `.env` со значениями для локальных контейнеров. Замените значение `JWT_SECRET` своим случайным секретом.

```dotenv
DB_HOST=localhost
DB_PORT=5432
DB_USER=myuser
DB_PASS=mypassword
DB_NAME=glotto_db
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=
MINIO_ENDPOINT=localhost:9000
MINIO_ACCESS_KEY=root
MINIO_SECRET_KEY=rootpassword
MINIO_BUCKET=glotto
MINIO_USE_SSL=false
MINIO_PUBLIC_URL=http://localhost:9000
JWT_SECRET=replace-with-a-random-local-secret
JWT_EXPIRES_IN=3600
```

Создайте бакет `glotto` в консоли MinIO (`http://localhost:9001`). Для демонстрационных флагов и видео включите чтение без авторизации в этом локальном бакете. Если установлен клиент `mc`, выполните следующие команды. [Документация MinIO](https://docs.min.io/aistor/reference/cli/mc-anonymous/mc-anonymous-set/)

```bash
mc alias set glotto-local http://localhost:9000 root rootpassword
mc anonymous set download glotto-local/glotto
```

```bash
go run ./cmd/migrate
go run ./cmd/glottochronology
```

API доступен на порту `8080`, [Swagger UI](http://localhost:8080/swagger/index.html) — по пути `/swagger/index.html`, [Adminer](http://localhost:8082) — на порту `8082`. Для подключения к PostgreSQL из Adminer укажите сервер `postgres` и параметры БД из `.env`.

На новой БД создайте тестового пользователя через `POST http://localhost:8080/api/auth/register` в Swagger UI или Postman. Отправьте JSON с полями `login` и `password`, затем используйте эти данные на странице «Вход». На чистой БД каталог пуст до первой публикации.

## Redux и запросы

| Раздел store | Поля | Назначение |
| --- | --- | --- |
| `auth` | `token`, `isAuthenticated`, `user` | Хранит состояние входа, данные пользователя и его роль. |
| `filters` | `searchYear` | Хранит выбранный год. Пустая строка означает «Все годы». |
| `languages` | `items`, `feedItem`, `draftItem`, `loading`, `error` | Хранит плитку, текущую карточку видеоленты, черновик и состояние запроса. |

[`configureStore`](src/store/index.ts) подключает редьюсеры и стандартный thunk middleware. При выборе года `GridPage` записывает его в `filters.searchYear` и запускает `fetchLanguages`. Запрос отправляется на `GET /api/swadesh-lists?mode=year&value=1500`, где `1500` — пример выбранного года. Для дат до н. э. отправляется отрицательное число. При сбросе фильтра параметр `value` опускается.

Действия [`languagesSlice.ts`](src/store/languagesSlice.ts) используют `createAsyncThunk` и класс `LanguagesApi` из [`src/api/generated/api.ts`](src/api/generated/api.ts).

| Thunk | Сгенерированный метод |
| --- | --- |
| `fetchLanguages` | `apiSwadeshListsGet` |
| `fetchFeed` | `apiSwadeshListsFeedGet` |
| `fetchDraft` | `apiSwadeshListsDraftGet` |
| `createLanguage` | `apiSwadeshListsPost` |
| `publishLanguage` | `apiSwadeshListsIdPublishPut` |
