# Milk Subscription Manager

A frontend app for managing a milk delivery subscription: choose a plan, set quantity and address,
then pause, resume or cancel. A calendar shows which deliveries are scheduled and which are skipped.

Built with React, Context API, `useReducer` and `localStorage`. No backend needed.

## Features
- Plans: daily, alternate-day or weekly, with quantity and delivery address
- Pause, resume and cancel (cancellation asks for confirmation in an accessible modal)
- Calendar view: scheduled vs skipped dates update when a subscription is paused or resumed
- State managed with Context API + `useReducer`; saved to `localStorage` so it survives reloads
- Validation on every form field, responsive layout, keyboard-friendly and screen-reader labelled

## Run it
```bash
npm install
npm run dev
```

## How it works
- `src/context/SubscriptionContext.jsx` holds the reducer (ADD, PAUSE, RESUME, CANCEL, REMOVE) and persistence.
- `src/utils/schedule.js` decides if a date has a delivery and whether a pause window skips it.
  A pause covers `[from, to)`; an open pause has `to = null` until you resume.
- Pausing skips deliveries from today; resuming brings them back from today.

## Project structure
```
src/
  components/   SubscriptionForm, SubscriptionCard, CalendarView, ConfirmModal
  context/      SubscriptionContext (reducer + localStorage)
  utils/        schedule.js (date logic), catalog.js (products and plans)
```
