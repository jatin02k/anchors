# TurfUp

TurfUp is a web app for finding sports turfs, checking hourly availability and rain forecasts, making bookings, and cancelling bookings with a refund estimate.

Live demo: https://anchors-zeta.vercel.app

## Demo account

Sign in at the live demo with:

* Email: demoaccount@gmail.com
* Password: demo1234

You can also create an account from the sign-up page. The demo account is shared, so other visitors may change its bookings or turf list.

## Features

* Sign up and sign in with email and password.
* Browse turfs and choose one to see its available hourly slots.
* View hourly rain chance and precipitation where forecast data is available.
* Book an open slot and view your bookings.
* Cancel a booking before its start time and see the calculated refund.
* Add a turf with its sport, address, hourly price, and opening hours.
* See a rain-check indication when the forecast shows a high chance of rain.

## How booking and refunds work

Each slot is one hour. A confirmed booking occupies that turf and time slot; cancelling releases it.

The cancellation preview calculates the refund using the current forecast and time remaining:

* 100% refund when the booking is at least 24 hours away.
* 100% refund when the forecast rain chance is at least 60%.
* 50% refund otherwise.
* Bookings can’t be cancelled after their slot starts.

Weather information comes from Open-Meteo. If the service is unavailable, bookings and slot availability can still work, though rain details may be missing.

## Technology

* Frontend: React, Vite, React Router, Tailwind CSS
* Backend: Node.js, Express
* Database: MongoDB with Mongoose
* Authentication: bcryptjs password hashing and JSON Web Tokens
* Weather: Open-Meteo hourly forecast API
* Address lookup: Geoapify geocoding API when adding or updating a turf

## Run locally

### Requirements

* Node.js compatible with Vite 8 (Node.js 20.19+ or 22.12+)
* MongoDB, either local or hosted

### Setup

1. Clone or download this repository.
2. From the project root, install dependencies:

npm install

3. Copy `server/.env.example` to `server/.env`.
4. Set the required environment variables in `server/.env`:

PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/turfup
CLIENT_ORIGIN=http://localhost:5173
JWT_SECRET=use-a-long-random-secret
GEOAPIFY_API_KEY=

`GEOAPIFY_API_KEY` is needed to look up turf addresses when adding or updating a turf. Open-Meteo weather forecasts do not require an API key.

5. Start the frontend and API in development mode:

npm run dev

The Vite client is served at `http://localhost:5173`, and the API listens on port `5000`.

### Other commands

Run a production client build:

npm run build

Start the API:

npm start

The root package uses npm workspaces to run the client and server together. You can also run their scripts individually from the project root:

npm run dev --workspace client
npm run dev --workspace server

## API overview

API routes are prefixed with `/api`. Protected routes require an `Authorization: Bearer <token>` header.

| Method | Path | Purpose | Authentication |
| :--- | :--- | :--- | :--- |
| GET | `/api/health` | Check API and database status | No |
| POST | `/api/auth/signup` | Create an account | No |
| POST | `/api/auth/login` | Sign in and receive a token | No |
| GET | `/api/turfs` | List turfs | No |
| POST | `/api/turfs` | Add a turf | Yes |
| PUT | `/api/turf/:id` | Update a turf you own | Yes |
| GET | `/api/bookings/slots?turfId=...&date=YYYY-MM-DD` | Get hourly availability and rain data | No |
| POST | `/api/bookings` | Book an available slot | Yes |
| GET | `/api/bookings/mine` | List your bookings | Yes |
| GET | `/api/bookings/:id/mine` | Get one of your bookings | Yes |
| GET | `/api/bookings/:id/cancel-preview` | Preview cancellation and refund | Yes |
| POST | `/api/bookings/:id/cancel` | Cancel a booking | Yes |


## Deployment

The repository includes a `vercel.json` configuration for deploying the Vite client and Express API on Vercel. Configure the server environment variables in the deployment settings, including `MONGODB_URI`, a private `JWT_SECRET`, and `CLIENT_ORIGIN`. Set `GEOAPIFY_API_KEY` if turf address lookups are needed.
