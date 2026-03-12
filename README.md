## Express сервер: статичні файли, cookies, JWT

Цей проєкт демонструє:
- **статичні файли** (включно з `favicon.ico`) в Express;
- **збереження налаштувань користувача** (улюблена тема сайту) через **cookies**;
- **авторизацію користувачів через JWT**, збереження токена в `httpOnly` cookies та захищені маршрути.

### Встановлення та запуск

1. **Клонувати репозиторій**:

   ```bash
   git clone <URL_ВАШОГО_GIT_РЕПОЗИТОРІЮ>
   cd home-work-63
   ```

2. **Встановити залежності**:

   ```bash
   npm install
   ```

3. (Необовʼязково) Створити `.env` файл у корені проєкту:

   ```bash
   JWT_SECRET=your-super-secret-key
   PORT=3000
   ```

   Якщо `.env` відсутній, будуть використані значення за замовчуванням:
   - `JWT_SECRET=dev-secret-change-in-prod`
   - `PORT=3000`

4. **Запустити сервер**:

   ```bash
   npm start
   ```

   або для розробки з автоматичним перезапуском (якщо встановлено `nodemon` глобально або через `npx`):

   ```bash
   npx nodemon server.js
   ```

5. Відкрити у браузері:

   - Pug-сторінка: `http://localhost:3000/`
   - EJS-сторінка: `http://localhost:3000/ejs`

### Статичні файли та favicon

- Статичні файли обслуговуються з папки `public`:
  - `public/favicon.svg` — реальний SVG-favicon, який віддається для **всіх сторінок**, в тому числі згенерованих через Pug та EJS.
- У шаблонах Pug та EJS додано тег:

  ```html
  <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
  ```

  Це забезпечує відображення одного й того ж favicon на всіх сторінках.

### Шаблони Pug та EJS

- `views/index.pug` — головна сторінка, відображається за маршрутом `GET /`.
- `views/index.ejs` — аналогічна сторінка, відображається за маршрутом `GET /ejs`.

Обидві сторінки:
- показують поточну тему (`light` або `dark`), взяту з cookies;
- містять форму для зміни теми, яка відправляє запит на `/theme`;
- містять тег `<link rel="icon" href="/favicon.ico">`.

### Робота з cookies (улюблена тема)

Для роботи з cookies використовується пакет **`cookie-parser`**.

- **Маршрут для збереження теми**:

  - `POST /theme`
    - очікує тіло запиту `x-www-form-urlencoded` з полем `theme` (`light` або `dark`);
    - записує cookie `theme` з терміном дії **7 днів**;
    - повертає JSON-відповідь: `{ message: 'Theme saved', theme }`.

- **Використання теми у шаблонах**:

  - При запиті до `GET /` та `GET /ejs` сервер читає cookie `theme`;
  - якщо cookie немає — використовується значення `light` за замовчуванням;
  - тема передається в шаблон і використовується для CSS-класу `theme-light` або `theme-dark`.

### JWT авторизація

Для авторизації використовується **JWT** (пакет `jsonwebtoken`). Токен зберігається у **`httpOnly` cookie** під назвою `token`.

#### Маршрути авторизації

- `POST /auth/register`
  - тіло запиту (JSON або `x-www-form-urlencoded`):
    - `username` — логін користувача;
    - `password` — пароль користувача;
  - реєструє користувача в **in-memory масиві** (тільки для навчальних цілей, без БД та без хешування пароля);
  - повертає:
    - `201 Created` та `{ message: 'User registered' }` при успіху;
    - `409 Conflict`, якщо користувач з таким `username` вже існує.

- `POST /auth/login`
  - тіло запиту (JSON або `x-www-form-urlencoded`):
    - `username`
    - `password`
  - перевіряє, що користувач існує і пароль співпадає;
  - генерує JWT:
    - payload: `{ username }`
    - секрет: `JWT_SECRET` з `.env` або дефолтний
    - час життя: `1h`
  - встановлює cookie:
    - `token=<JWT>`
    - опції: `httpOnly: true`, `maxAge: 1 година`
  - відповідає JSON:
    - `{ message: 'Logged in', token: '<JWT>' }`

- `POST /auth/logout`
  - очищає cookie `token`;
  - повертає `{ message: 'Logged out' }`.

#### Захищені маршрути

- **Middleware**: `authenticateJWT`
  - читає cookie `token`;
  - перевіряє токен через `jwt.verify(...)`;
  - у разі успіху додає до `req.user` дані користувача (`{ username }`) і викликає `next()`;
  - у разі помилки повертає `401 Unauthorized`.

- **Приклад захищеного маршруту**:

  - `GET /auth/profile`
    - вимагає валідний JWT в cookie `token`;
    - при успіху повертає:
      ```json
      {
        "message": "Protected profile data",
        "user": { "username": "..." }
      }
      ```

### Огляд усіх маршрутів

Також є допоміжний маршрут:

- `GET /routes-info`
  - повертає JSON зі списком основних маршрутів:
    - `GET /`
    - `GET /ejs`
    - `POST /theme`
    - `POST /auth/register`
    - `POST /auth/login`
    - `GET /auth/profile`
    - `POST /auth/logout`

### Налаштування favicon

- Файл `public/favicon.svg` є повноцінним SVG-favicon.
- За бажанням ви можете додатково створити класичний `favicon.ico` і теж покласти його в `public`, але для роботи цього проєкту достатньо SVG-варіанту.

### Публікація в Git

1. Ініціалізувати репозиторій (якщо ще не існує) у папці з проєктом:

   ```bash
   git init
   git add .
   git commit -m "Initial Express server with favicon, cookies, JWT"
   ```

2. Створити репозиторій на GitHub (або іншому сервісі) та додати remote:

   ```bash
   git remote add origin <URL_ВАШОГО_REPO>
   git push -u origin master
   ```

3. Надати посилання на репозиторій для перевірки.

