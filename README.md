# СберТренажёр

Квиз-тренажёр для подготовки к собеседованию аналитика (банковские продукты, аналитика и метрики, SQL, Python и AI/LLM).

- Первая версия: квиз из 10 вопросов с разбором после каждого ответа + итог с разбором ошибок.
- Вопросы: `questions.js` (window.SBER_QUESTIONS) — 100 штук, по 25 на тему.
- Дизайн: мобильный, крупные кнопки; можно установить как приложение (PWA).
- Прод: https://diantus.mooo.com/sber/ (nginx location /sber/ в /etc/nginx/sites-enabled/site).

## Разработка

1. Правки в этой папке; версии файлов — `?v=N` в index.html.
2. Проверка банка вопросов: `node tests/test_schema.js` (запускать из корня проекта).
3. Тест интерфейса: открыть в браузере через локальный сервер, затем через прод-адрес (мобильный размер 390px).
4. Деплой: скопировать index.html, app.js, style.css, questions.js, manifest.webmanifest, icon.svg, icon-192.png, icon-512.png в /var/www/site/sber/, `chown -R www-data:www-data /var/www/site/sber`, проверить curl'ом прод-адрес.

## Как добавить вопросы

Добавьте объект в массив в `questions.js`:

```js
{ id: 101, topic: "bank", q: "Текст вопроса?", options: ["A", "B", "C", "D"], correct: 0, expl: "Почему верно." }
```

Темы: `bank`, `analytics`, `sql`, `python`. Затем — `node tests/test_schema.js` и деплой.
