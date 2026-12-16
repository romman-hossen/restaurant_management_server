# Restaurant Management Server

REST API built with Express 5, MongoDB (Mongoose) and Zod.
Client: https://github.com/romman-hossen/restaurant_management_client

## Run

```bash
npm install
cp .env.example .env   # then put your own MongoDB URI in .env
npm run dev
npm test
```

## API

| Method | Path              | Body                                                          |
| ------ | ----------------- | ------------------------------------------------------------- |
| GET    | `/`               |                                                               |
| POST   | `/auth/register`  | `first_name`, `last_name`, `email`, `phone_number`, `password` |
| POST   | `/auth/login`     | `email`, `password`                                           |
| POST   | `/categories`     | `name`, `description?`                                        |
| GET    | `/categories`     |                                                               |
| GET    | `/categories/:id` |                                                               |
| PATCH  | `/categories/:id` | `name?`, `description?`                                       |
| DELETE | `/categories/:id` |                                                               |

> The category routes have no authentication yet. Add it before deploying publicly.
