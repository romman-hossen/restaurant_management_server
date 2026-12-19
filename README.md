# Restaurant Management Server

REST API built with Express 5, MongoDB (Mongoose) and Zod.
Client: https://github.com/romman-hossen/restaurant_management_client

## Run

```bash
npm install
cp .env.example .env   # then fill in MONGO_URI and BETTER_AUTH_URL
npm run dev
npm test
```

## Make the first admin

Register on the website first, then give that account admin rights:

```bash
npm run make-admin -- your@email.com
```

Log out and in again to see the dashboard.

## Login

Customers log in on the website with [Better Auth](https://www.better-auth.com).
The website then gives the browser a JWT that works for 15 minutes, and the
browser sends it here as `Authorization: Bearer <token>`.

This server checks the token with `jose-cjs`, using the public keys of the
website (`BETTER_AUTH_URL/api/auth/jwks`). It also looks in the database if the
login still exists, so a logout or a new password ends a token at once.

Coming from the older login? Run `npm run move-logins` once. It moves the
passwords to where Better Auth looks for them. Nobody needs a new password.

## Routes

**Open to everyone**

| Method | Path              | Notes                                                    |
| ------ | ----------------- | -------------------------------------------------------- |
| GET    | `/`               |                                                          |
| GET    | `/categories`     | filters: `search`, `status=active\|inactive`             |
| GET    | `/categories/:id` |                                                          |
| GET    | `/menu`           | filters: `search`, `category`, `status`, `limit`, `sort=popular`, `scope=shop` |
| GET    | `/menu/:id`       |                                                          |
| GET    | `/menu/:id/image` |                                                          |
| GET    | `/settings`       | name, contact, opening hours and social links            |
| POST   | `/messages`       | `name`, `email`, `subject`, `message`                    |

**Logged in**

| Method     | Path                       | Notes                                        |
| ---------- | -------------------------- | -------------------------------------------- |
| GET, PATCH | `/auth/me`                 | your own profile                             |
| POST       | `/orders`                  | `customerName`, `phone`, `paymentMethod`, `items: [{itemId, variant?, quantity}]` |
| GET        | `/orders/mine`             |                                              |
| PUT        | `/menu/:id/rating`         | `stars` 1 to 5, only for food from a completed order |
| POST       | `/reservations`            | `name`, `email`, `phone`, `date`, `time`, `guests`, `note?` |
| GET        | `/reservations/mine`       |                                              |
| PATCH      | `/reservations/:id/cancel` |                                              |

**Admin only**

| Method              | Path                              | Notes                             |
| ------------------- | --------------------------------- | --------------------------------- |
| POST, PATCH, DELETE | `/categories`, `/categories/:id`  | `name`, `slug?`, `description?`, `imageUrl?`, `isActive?` |
| POST, PATCH, DELETE | `/menu`, `/menu/:id`              | `name`, `category`, `image` or `imageUrl`, `description?`, `basePrice?`, `taxRate?`, `variants?`, `isAvailable?` |
| GET                 | `/orders`                         | newest 200                        |
| PATCH               | `/orders/:id/status`              | `pending → confirmed → preparing → ready → completed`, or `cancelled` |
| PATCH               | `/orders/:id/payment`             | `unpaid → paid → refunded`, or `failed`, then `paid` |
| DELETE              | `/orders/:id`                     |                                   |
| GET, PATCH, DELETE  | `/reservations`, `/reservations/:id` |                                |
| GET, POST           | `/customers`                      |                                   |
| PATCH, DELETE       | `/customers/:id`                  | `is_active` turns an account off  |
| POST                | `/customers/:id/password`         | `new_password`, for a customer who forgot theirs |
| GET, PATCH, DELETE  | `/messages`, `/messages/:id`      | `isRead`                          |
| PATCH               | `/settings`                       |                                   |
| GET                 | `/stats`, `/alerts`               | dashboard numbers and counters    |
| GET                 | `/audit-logs`, `/audit-logs/users` | filters: `user`, `action`, `entity`, `from`, `to` |

Uploaded pictures must be JPG, PNG or WEBP and at most 500 KB.
bKash, Nagad and Card are only noted on the order. No money is taken online.

## Email notifications

Optional. Put `SMTP_URL` (for example `smtps://user:password@smtp.example.com`)
and `MAIL_FROM` in `.env`, then fill in the restaurant email and switch on
"Email notifications" on the Settings page.

## Deploy on Vercel

`api/index.js` is the entry point. Add `MONGO_URI` and `BETTER_AUTH_URL` to the
Vercel project's environment variables and allow Vercel in MongoDB Atlas
Network Access, then:

```bash
vercel --prod
```
