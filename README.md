# SweetDips

[![CI](https://github.com/CovaliuStefan/SweetDips/actions/workflows/ci.yml/badge.svg)](https://github.com/CovaliuStefan/SweetDips/actions/workflows/ci.yml)

A small online shop for chocolate dipped frozen bananas on a stick. Visitors pick a ready made recipe from the menu or build their own (shape, chocolate, candy, sauce), see the price update, and place an order for delivery. Orders are saved by a serverless function that checks them and prices them again on the server.

Originally a small project from 2023, rewritten to be one I can show: one clear data model, a tested pricing and order flow, no secrets in the repo, and a design system that follows the visitor's light or dark theme.

**Live demo:** _add your Netlify link here_

The shop is local, so the text in the app is in Romanian. Code, comments and docs are in English.

## Screenshots

| Home | Menu |
| --- | --- |
| ![Home page](docs/screenshots/home.png) | ![Menu page](docs/screenshots/menu.png) |

| Build your own | Checkout |
| --- | --- |
| ![Builder page](docs/screenshots/builder.png) | ![Checkout page](docs/screenshots/checkout.png) |

<img src="docs/screenshots/mobile.png" alt="Home page on a phone" width="260">

## Features

- Menu of ready made recipes, in dark or white chocolate, with candy and sauce options.
- Builder: choose the shape (whole banana, halves, slices), the chocolate, one candy and one sauce, with the price updating as you choose.
- Cart in a drawer on every page. The same recipe is one line with a quantity; the cart survives a refresh.
- Checkout form with field by field validation, an order summary and a confirmation page with the order id.
- Server side order validation and pricing, so the total can't be changed from the browser.
- Light and dark theme from the system setting, keyboard friendly, responsive from 360 px.

## Stack

| Part | Technology |
| --- | --- |
| App | React 18, React Router 6 (lazy routes) |
| State | Redux Toolkit, redux-persist (cart in localStorage) |
| Styling | Plain CSS with design tokens, `light-dark()` colors |
| Order API | One Netlify function (Node), `firebase-admin` |
| Database | Firestore, written only by the function |
| Tests | Jest and React Testing Library (app), `node:test` (function) |
| CI | GitHub Actions |
| Hosting | Netlify (free plan is enough) |

## Architecture

```mermaid
flowchart LR
    customer(["Customer"]) --> app["React app<br/>menu, builder, cart"]
    app -- "POST create-order" --> fn["Netlify function<br/>validate, price, save"]
    fn -- "Admin SDK" --> db[("Firestore<br/>orders")]
```

The browser never talks to Firebase and the price it shows is only a preview: the function reads the same menu data and computes the total again. More diagrams (the order sequence, the data model, the frontend structure) and the reasons behind the choices are in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md). The API contract is in [docs/openapi.yaml](docs/openapi.yaml).

## Run it locally

You need Node 20 or newer.

```bash
cd client/store
npm install
npm start
```

The app opens on http://localhost:3000. The menu, the builder and the cart work with no keys at all.

Placing an order calls the Netlify function, which `npm start` does not run. Two ways to try it:

```bash
# from client/store: runs the app and the function together on http://localhost:8888
ORDERS_DRY_RUN=true npx netlify dev
```

`ORDERS_DRY_RUN=true` validates and prices the order exactly like in production but does not save it, so you don't need a Firebase project. To save orders for real, set `FIREBASE_SERVICE_ACCOUNT` instead (see below). All variables are listed in [`client/store/.env.example`](client/store/.env.example).

## Deploy for free on Netlify

**With no keys at all (demo):** import the repo in Netlify and add no environment variables (the `netlify.toml` in the repository root already points Netlify at `client/store`, nothing to type in the dashboard). Everything works; orders are checked and priced on the server but not saved, and the confirmation page says it is a demo.

**To save orders for real:**

1. Push the repo to GitHub and import it in Netlify.
2. Nothing to set: the base directory, build command, publish folder and functions folder are all in `netlify.toml` at the repository root.
3. Add the environment variables in Site settings, Environment variables:
   - `FIREBASE_SERVICE_ACCOUNT`: the JSON of a Firebase service account (Project settings, Service accounts, Generate new private key), or the same JSON as base64. Orders are saved in the `orders` collection.
   - `ORDERS_DRY_RUN=true` forces demo mode even when a service account is set.
   - `ALLOWED_ORIGINS` (optional): your own domain, if the site is served from one besides the Netlify URL.
4. In the Firebase console paste the rules from [`firestore.rules`](firestore.rules): they deny every browser access, the function uses the Admin SDK and is not affected.

## Security notes

- The total is computed on the server from the menu data, any price sent by the browser is ignored.
- The browser has no Firebase access: no client SDK, no API keys in the bundle, and Firestore rules that deny everything.
- The function checks the origin of the request, limits the body to 16 KB, rate limits per IP, validates every field and every ingredient, and answers errors without internal details. A hidden honeypot field catches simple bots.
- Secrets (the service account) exist only as server environment variables. `.env` files are ignored by git, only `.env.example` is committed.

### Security cleanup needed

The original repo had `server/.env` committed, with a MySQL root password in it. The file is removed in this version but it is still in the git history. **Change that MySQL password** (and anywhere it was reused). If you want the history clean too, purge the file with [`git filter-repo`](https://github.com/newren/git-filter-repo) (`git filter-repo --path server/.env --invert-paths`) and force push, and tell anyone who has a clone to re-clone.

## Tests

```bash
# app: pricing, validation and the cart
cd client/store && npm test

# order function: validation, server pricing, abuse limits
cd client/store && npm run test:functions
```

The function tests include one that prices every possible recipe from the data file and checks that the server and the app compute the same number. Both run in CI on every push.

## Project structure

```
.
├── client/store/
│   ├── src/
│   │   ├── domain/         menu.data.json, menu.js (prices, validation), tests
│   │   ├── store/          Redux Toolkit cart slice, persistence, tests
│   │   ├── services/       fetch wrapper and the orders API call
│   │   ├── components/     layout, cart drawer, error boundary, shared pieces
│   │   ├── pages/          one file per route (home, menu, builder, checkout, ...)
│   │   ├── styles/         design tokens, reset, shared UI classes
│   │   └── assets/         optimised WebP images
│   ├── netlify/functions/
│   │   ├── create-order.js the HTTP handler (origin, limits, errors)
│   │   ├── lib/            validation, pricing, order creation, Firestore access
│   │   └── test/           function tests
│   ├── netlify.toml        build, functions, redirects, security headers
│   └── .env.example
├── docs/                   ARCHITECTURE.md, openapi.yaml, screenshots
├── firestore.rules         deny all (only the function writes)
└── .github/workflows/      CI
```

## Authors

Covaliu Stefan-Rebis and Tudor Vlad-Andrei (original shop, 2023).
