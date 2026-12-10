# RewardHub: Customer Loyalty Management System

RewardHub is a small demo store with a complete loyalty program built in. Customers
buy products, earn points on what they spend, redeem those points for coupon codes, and
spend the coupons at checkout. Admins manage the reward catalogue and program settings,
and watch the program through an analytics dashboard.

## Features

- **Store and cart** with server-side price calculation and stock control.
- **Points earning**: 1 point for every `spendPerPoint` rupees spent (default 10).
- **Points ledger**: every earn, redeem, and expire is a row, so history is auditable.
- **Expiry**: points expire `expiryDays` after they are earned (default 30).
- **Rewards and coupons**: redeeming a reward issues a unique `RH-` coupon code.
- **Coupon redemption**: coupons apply a flat or percent discount at checkout and can
  only be used once.
- **Customer account**: balance, expiring-soon total, ledger history, recent orders.
- **Admin area**: analytics (14-day chart, top customers, most redeemed rewards),
  customer list, reward management, and program settings.
- **Roles**: `customer` and `admin`, enforced on the server for every route.

## Stack

- Next.js (App Router) and React, JavaScript only
- MongoDB Atlas with Mongoose
- Tailwind CSS
- JSON Web Tokens with `jose` (HS256, 7 days, httpOnly cookie named `token`)
- `bcryptjs` for password hashing

Extra packages are limited to `mongoose`, `bcryptjs`, and `jose`. There is no Express,
no chart library, no UI library, no axios, and no auth library. Charts are plain
Tailwind div bars.

## Project structure

```
app/
  layout.js, page.js (store), globals.css
  login/, register/
  cart/, account/, rewards/, coupons/
  admin/, admin/customers/, admin/rewards/, admin/settings/
  api/
    auth/{register,login,logout,me}/
    products/, orders/, points/, rewards/, rewards/[id]/redeem/, coupons/
    admin/{rewards,rewards/[id],customers,settings,analytics}/
    cron/expire/
components/ Navbar, AuthForm, StatCard, DailyChart, ui
context/    AuthContext, CartContext
lib/        db, handler, auth, points, orders, discount, format, api
models/     User, Product, Order, PointsTransaction, Reward, Coupon, Settings
scripts/    seed.mjs
vercel.json
```

## Architecture and key design decisions

**One error wrapper.** `lib/handler.js` wraps every route: it connects to the database,
runs the handler, and converts errors into `{ message }` JSON with the right status code.
Routes therefore contain only business logic.

**The ledger is the source of truth.** `PointsTransaction` records every movement of
points. `User.pointsBalance` is a cached total kept in sync inside the same transaction,
so reads are cheap and the ledger still explains every point.

**FIFO spending.** Each earn row carries `remainingPoints` and `expiresAt`. Redeeming
consumes the soonest-expiring rows first, so points are used before they expire.

**Expiry is atomic.** Expiring a row is a `findOneAndUpdate` guarded by
`remainingPoints: { $gt: 0 }`. If two requests race, only one gets the old document and
the other skips, so points can never be expired twice.

**The server never trusts the client.** The cart sends only product ids and quantities.
Prices, subtotal, discount, total, and points are all recalculated on the server from the
database. The client-side discount preview uses the same `calcDiscount` function so the
number the customer sees matches the number charged.

**Transactions.** Placing an order and redeeming a reward run inside a single Mongoose
transaction: stock, coupon use, order, ledger, and balance all commit together or not at
all. Transactions require a replica set; MongoDB Atlas clusters are replica sets by
default, but a standalone local `mongod` will not support them.

**Rewards are deactivated, not deleted.** Coupons reference rewards, so removing a reward
would break history. Admin toggles `isActive` instead.

**Coupon status is partly computed.** `used` is stored; `expired` is computed on read
from `expiresAt` so no background job is needed for display.

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create a MongoDB Atlas cluster (the free tier works) and copy the connection string.

3. Copy the environment variables into `.env.local`:

   ```
   MONGODB_URI=mongodb+srv://USER:PASS@CLUSTER.mongodb.net/rewardhub
   JWT_SECRET=change-me-to-a-long-random-string
   CRON_SECRET=change-me-too
   ```

   `.env.example` lists the same keys with empty values.

4. Seed the demo data (idempotent, safe to run twice):

   ```bash
   node --env-file=.env.local scripts/seed.mjs
   ```

5. Start the dev server:

   ```bash
   npm run dev
   ```

6. Open http://localhost:3000.

## Demo logins

| Role     | Email                 | Password  |
| -------- | --------------------- | --------- |
| Customer | demo@rewardhub.dev    | Demo@123  |
| Admin    | admin@rewardhub.dev   | Admin@123 |

All demo accounts use `@rewardhub.dev` addresses.

The seed customer starts with 0 points. Place an order first, then redeem a reward. A
₹2,499 order earns 249 points, enough for the ₹150 off reward at 250 points after a
small second purchase.

## How expiry works

- When points are earned, a ledger row is created with `remainingPoints` equal to the
  points earned and `expiresAt` set to now plus `expiryDays`.
- Redeeming spends points FIFO and reduces `remainingPoints` on those earn rows.
- Expired points are cleaned up lazily, in three places:
  - `GET /api/auth/me`, so the navbar balance is always correct
  - `GET /api/account` data via `GET /api/points`, and before every redemption
  - `GET /api/cron/expire`, which expires points for every affected user
- Expiring a row sets `remainingPoints` to 0, subtracts from the user's balance, and
  writes an `expire` ledger row with negative points.
- Changing `expiryDays` in settings affects points earned afterwards, not existing rows.

## Deployment (Vercel)

1. Push the repository to GitHub.
2. Import the project in Vercel; the framework preset is detected automatically.
3. Add the environment variables `MONGODB_URI`, `JWT_SECRET`, and `CRON_SECRET` in the
   Vercel project settings.
4. In MongoDB Atlas, allow access from anywhere (`0.0.0.0/0`) or from Vercel's IPs.
5. Deploy. `vercel.json` registers a daily cron job hitting `/api/cron/expire` at
   midnight UTC. Vercel sends the secret as `Authorization: Bearer $CRON_SECRET`.
6. The auth cookie is `secure` only in production, so HTTPS deployments work as expected.

## Known limitations

- No email verification, password reset, or account editing.
- No register endpoint for admins; admin accounts come from the seed script.
- Product management is not exposed in the UI; products come from the seed script.
- Expiry runs lazily and on a daily cron, so between runs a stale balance can be visible
  until the next read triggers cleanup.
- Transactions need a replica set, so a single-node local `mongod` will not work.
- No pagination on history, orders, or customers; queries are capped at reasonable limits.
- No rate limiting on auth endpoints.
