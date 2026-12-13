# MASKAR Perfumes Manager

A Windows desktop app that runs the day-to-day sales and stock of a real perfume business: products, orders, customers, raw materials, perfume formulas, expenses and invoices. It works in one place, with MongoDB as the shared data store.

The app also connects to an **n8n + Telegram bot** that turns a chat message into an order. Google Gemini reads the message, then the bot checks stock, creates the customer and order, updates stock, and sends a receipt back.

> Built for and used by MASKAR Perfumes.

## Features

- **Dashboard**: sales, profit and expense overview with charts.
- **Products and inventory**: products with prices, stock levels, and a configurable low-stock threshold.
- **Orders and invoices**: create and edit orders, then export a printable invoice as a PDF.
- **Customers**: customer records linked to their order history.
- **Raw materials and formulas**: track oils, alcohol and bottles. A calculator works out how much material each perfume needs and updates stock.
- **Accounting**: expenses, income and profit.
- **Three languages**: English, Arabic (right-to-left) and Turkish.
- **Light and dark themes.**
- **Backup and restore**: export or import all data as a ZIP file.
- **Security**:
  - Admin login with bcrypt-hashed passwords.
  - The database connection string is encrypted with Electron `safeStorage` and is never stored in the code.
  - Renderer isolation through a `preload` bridge, so the UI has no direct Node.js access.

## Tech stack

| Layer | Technology |
|---|---|
| Desktop shell | Electron 30, electron-builder (portable `.exe`) |
| UI | Vanilla JavaScript, HTML and CSS (no framework) |
| Data | MongoDB (Atlas or self-hosted) through the official Node.js driver |
| Automation | n8n workflow, Telegram Bot API, Google Gemini |

## Architecture

```
Renderer (src/*.js pages)  ──IPC──►  main.js (Electron main process)  ──►  MongoDB
        ▲                                                               ▲
   preload.js (safe API bridge)                       n8n Telegram bot ─┘
```

Every database operation goes through named IPC channels such as `db:orders:create` and `db:products:updateStock`. Each channel checks the login before it touches data.

## Getting started

```bash
git clone https://github.com/Abdulhamid-Al-Mallah/maskar-perfumes-manager.git
cd maskar-perfumes-manager
npm install
npm start          # run in development
npm run dist       # build a portable Windows .exe into dist/
```

On first launch, the app asks for a MongoDB connection string and creates the admin account. See [`.env.example`](.env.example) for the optional environment variables.

### Telegram bot (optional)

1. Import `n8n_telegram_workflow.json` into n8n.
2. Add your Telegram and MongoDB credentials in n8n.
3. Set the `GEMINI_API_KEY` environment variable on the n8n server.

## Project structure

```
main.js          Electron main process: DB access, auth, IPC, PDF and backup
preload.js       Safe bridge between the UI and the main process
src/
  core.js        App shell, navigation, i18n, auth screens
  pg-*.js        One file per page (dashboard, orders, products, inventory...)
  index.css      Styling (light and dark themes)
  print.css      Invoice print layout
```
