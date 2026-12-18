# Выбор времени для общей встречи

Курсовая работа · Вариант 21

[Swagger UI](https://morinavlada-cell.github.io/meet_api/) · [OpenAPI](docs/openapi.json) · [Интерфейс](https://morinavlada-cell.github.io/meet_web/)

Сервер хранит встречи и голоса в SQLite. Если несколько вариантов набрали одинаковое число голосов и делят первое место, сервер возвращает их все.

## Запуск в Docker

```sh
docker run --rm -p 127.0.0.1:8080:8080 -v meet-data:/data ghcr.io/morinavlada-cell/meet_api:latest
```

API доступен по адресу `http://localhost:8080`. Данные сохраняются в томе `meet-data`.

## Проверка через Swagger UI

1. Выполните `POST /polls` с примером из документации. Скопируйте `id` встречи и одно значение из `slots`.
2. В `PUT /polls/{id}/vote` укажите этот `id`, имя участника в `name` и выбранное время в массиве `choices`.
3. Выполните `GET /polls/{id}`. В `counts` у выбранного варианта будет один голос, а в `best` — выбранное время.

## Запуск из исходников

Нужен Node.js 24. В корне проекта выполните `npm test` для проверки или `npm start` для запуска сервера. Порт 8080 должен быть свободен.
