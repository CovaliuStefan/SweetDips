# Architecture

SweetDips is a small shop for chocolate dipped frozen bananas: a React app plus one serverless function that takes orders. This document explains how the pieces fit, why they are built this way, and what was wrong with the version before the rewrite.

The product copy in the app is in Romanian (the shop is local). Code, comments and docs are in English.

## System context

```mermaid
flowchart LR
    customer(["Customer"])

    subgraph browser["Browser (React app)"]
        ui["Pages and components"]
        cart["Redux cart<br/>persisted in localStorage"]
        menu["domain/menu.js<br/>prices for display"]
        ui --> cart
        ui --> menu
    end

    subgraph netlify["Netlify (one site)"]
        static["Static files<br/>(build output)"]
        fn["Function create-order<br/>validate, price, save"]
        prices["lib/pricing.js<br/>prices again on the server"]
        fn --> prices
    end

    firestore[("Firestore<br/>orders collection")]

    customer --> ui
    static -. "served to" .-> browser
    ui -- "POST /.netlify/functions/create-order" --> fn
    fn -- "Admin SDK (service account)" --> firestore
```

The browser never talks to Firebase. It only calls `create-order`. Firestore rules deny every client read and write (`firestore.rules`); the function uses the Admin SDK, which is not subject to the rules.

## How an order is placed

```mermaid
sequenceDiagram
    actor C as Customer
    participant App as React app
    participant Store as Redux cart<br/>(localStorage)
    participant Fn as create-order function
    participant DB as Firestore

    C->>App: Picks shape, topping, candy, sauce
    App->>Store: addItem(recipe)
    Store-->>App: Same recipe = same line, qty + 1
    Note over App: Total shown here is a preview<br/>(domain/menu.js)
    C->>App: Fills the delivery form, sends the order
    App->>Fn: POST customer, items, note
    Fn->>Fn: Origin allowed? Rate limit? Body under 16 KB?
    Fn->>Fn: Validate form fields and every item
    Fn->>Fn: Price every line again from menu.data.json<br/>(any price from the browser is ignored)
    Fn->>DB: set orders/SD-XXXXXX (Admin SDK)
    DB-->>Fn: ok
    Fn-->>App: 201 orderId, total, pieces
    App->>Store: clearCart()
    App-->>C: Confirmation page with the order id
```

Errors on the way back: `400` carries a `fields` object so the form can mark the wrong inputs, `502` means the order was fine but could not be saved (the message is generic, the real error stays in the function log). The full contract is in [`openapi.yaml`](openapi.yaml).

With `ORDERS_DRY_RUN=true` the function does everything except the database write, so a public demo works without any Firebase project.

## Domain model

Everything the shop sells is described in one data file, `client/store/src/domain/menu.data.json`.

```mermaid
erDiagram
    MENU ||--|{ SHAPE : has
    MENU ||--|{ TOPPING : has
    MENU ||--|{ CANDY : has
    MENU ||--|{ SAUCE : has

    SHAPE {
        string id "full | half | slice"
        int pieces "1 | 3 | 5"
    }
    TOPPING {
        string id "darkChocolate | whiteChocolate"
        int price "lei per piece"
    }
    CANDY {
        string id "oreo, twix, nuci, ..."
        int price "lei per piece, optional"
    }
    SAUCE {
        string id "caramelTopping, ..."
        int price "lei per piece, optional"
    }

    CART_LINE }o--|| SHAPE : uses
    CART_LINE }o--|| TOPPING : uses
    CART_LINE }o--o| CANDY : may_use
    CART_LINE }o--o| SAUCE : may_use
    CART_LINE {
        string id "shape|topping|candy|sauce"
        int qty "packs, 1 to 30"
    }

    ORDER ||--|{ ORDER_LINE : contains
    ORDER {
        string id "SD-XXXXXX"
        object customer "name, email, phone, city, street, payment"
        string note
        int pieces
        int total "computed by the server"
        string status "received"
        bool paid "false"
        string createdAt "ISO date"
    }
    ORDER_LINE {
        string shape
        string topping
        string candy
        string sauce
        int qty
        string description "Ciocolată neagră, Oreo"
        int pieces
        int price "computed by the server"
    }
```

Pricing rule: the price of one piece is `topping + candy (if any) + sauce (if any)`. A line costs `piece price x pieces in the pack x qty`. A "slice" pack is 5 pieces, a "half" pack is 3, a "full" banana is 1.

A cart line is identified by its recipe (`shape|topping|candy|sauce`). Adding the same recipe again raises `qty` instead of creating a second line, and editing a line into a recipe that already exists merges the two.

## Frontend structure

```mermaid
flowchart TB
    index["index.js<br/>Provider + PersistGate + ErrorBoundary"] --> app["App.js<br/>routes"]
    app --> layout["components/Layout<br/>header, cart drawer, footer"]
    layout --> pages

    subgraph pages["pages (lazy loaded except Home)"]
        home["Home /"]
        menu["Menu /meniu"]
        builder["Builder /compune"]
        checkout["Checkout /comanda"]
        done["OrderDone /comanda/multumim"]
        notfound["NotFound *"]
    end

    pages --> store["store/<br/>cartSlice (Redux Toolkit)<br/>persisted: localStorage"]
    pages --> domain["domain/<br/>menu.data.json + menu.js"]
    pages --> services["services/<br/>apiClient, ordersApi"]
    store --> domain
    services -- "POST" --> fn["netlify/functions/create-order"]
    pages --> styles["styles/<br/>tokens, base, ui"]
```

| Folder | What lives there |
| --- | --- |
| `domain/` | The menu data and the pure functions on it: prices, validation, descriptions. No React, no network. |
| `store/` | The cart as one Redux Toolkit slice (`addItem`, `updateItem`, `setQty`, `removeItem`, `clearCart`) and selectors for count, pieces and total. Only the cart is persisted. |
| `services/` | `apiClient` is a small `fetch` wrapper (timeout, JSON, one `ApiError` type); `ordersApi` sends the order. |
| `components/` | Layout (header, footer, cart drawer), error boundary, and one folder per page area (`home/`, `menu/`, `builder/`, `checkout/`, `shell/`) with the pieces that page uses; form validators live in `checkout/validators.js`. `cartUi.js` lets any page call `openCart()` without importing the drawer. |
| `pages/` | One file per route. Everything except Home is loaded with `React.lazy`. |
| `styles/` | `tokens.css` holds the design tokens, `base.css` the reset and typography, `ui.css` the shared classes (`.btn`, `.chip`, `.input`, `.skeleton`). |
| `assets/` | WebP images, used by name through `img('banana-in-hand')`. |

Design tokens use `light-dark()` with `color-scheme: light dark`, so the whole site follows the visitor's system theme (cream paper and cocoa ink in light, deep cocoa in dark) without a second stylesheet. The only bright color is banana yellow, strawberry red is kept for errors and small badges.

## What was wrong before

Facts about the original repository (before this rewrite):

- **The price was computed in the browser and written straight to Firestore from the browser.** The checkout summed the prices in the client and saved the order with that total, so anyone could save an order with any price. Orders were saved under a document id made from `new Date()` turned into a string.
- **`server/.env` was committed**, with a MySQL root password (`WORD`) in it. `server/index.js` was a leftover MySQL experiment: a `GET /` route that ran an `INSERT` on every request, with `cors()` open to every site.
- **Code from another project was still in the app:** Redux modules for users, products, cart and transactions, Firebase auth and Firestore helpers for a clothing store, and Stripe code with a hardcoded test key that called another project's payment server. The checkout never used Stripe; the order was saved with `paid: "none"`.
- **42 hardcoded, near-identical products** (`FullDark`, `HalfDarkOreo`, ...) in one data file, all using the same three product photos.
- **The cart UI was copy-pasted into four pages** (home, menu, create, checkout), each with its own state for the selected shape, topping, candy and sauce, and most styling as inline `style` props.
- **15.7 MB of PNG images**, some 3000 px wide and two close to 3 MB each, plus unused ones (a gym ball, a magnet, banana clip art).
- **Lorem ipsum** in the story, the menu and the shape descriptions, and ingredient names shown as code (`darkChocolateTopping`).

## Decisions and trade-offs

**The server prices the order again.** The browser only shows a preview. The function reads the product list from the request, ignores any price in it, and computes every line from the menu data. A tampered request can change what is ordered, not what it costs.

**No Firebase in the browser.** The app never needed accounts or live data: the menu is static and the cart is local. Removing the client SDK means no API keys in the bundle, a smaller bundle, and Firestore rules that can simply deny everything. The only writer is the function.

**Pay on delivery, not online payment.** The original shop already saved every order as unpaid (`paid: "none"`) with a cash or card choice, so the rewrite keeps that model: the form records whether the customer will pay cash or card at delivery and nothing is charged online. Adding Stripe Checkout would take: a second function that creates a Checkout Session from the already validated and priced order, a webhook function that verifies the Stripe signature and marks the order `paid: true`, and a success page that asks the server whether the session was paid instead of trusting the redirect.

**Images went from 15.7 MB to about 3 MB.** Everything was converted to WebP and anything wider than 1600 px was resized. Images that were not part of the shop (and one stock photo with a visible watermark) were dropped.

**The pricing exists twice, on purpose.** The app imports `src/domain/menu.js` (an ES module); a Netlify function is CommonJS and can't import it, so `netlify/functions/lib/pricing.js` has the same rules. Both read the same `menu.data.json`, so prices and ingredient names live in one place. A test in `netlify/functions/test/orders.test.js` computes the price of every possible recipe (shape x topping x candy x sauce) from the data file and checks that the server version agrees, so the two can't drift apart without the test failing.

**A cart line is a recipe plus a quantity.** The old cart stored one array entry per piece (a pack of slices was five entries, only the first removable). Now one line is one recipe with `qty` packs, and the piece count is derived from the shape.

**Small abuse protection, not a full defense.** Origin check, 16 KB body limit, per-IP rate limit and a honeypot field. The rate limit is kept in memory per function instance, so it only slows down simple abuse. A real deployment would put a CDN or WAF rule in front.

### Not done yet

- No online payment (see above).
- No admin page to read orders or change their status; for now orders are read in the Firebase console. The `status` field exists (`received`) but nothing moves it forward.
- No email to the customer or the shop when an order arrives.
- The menu can only be changed by editing `menu.data.json` and redeploying.
- The product photos for the menu are ingredient photos; the shop has no photo per finished recipe.
- Order ids are random, so an order status page by id would need a rate limit to stay safe from guessing.
