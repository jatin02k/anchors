# TurfUp

TurfUp is a turf booking and rain-check starter with a React/Vite client and an Express/MongoDB API.

## Run locally

- Node.js 20.19+ (or 22.12+)
- MongoDB running locally or a MongoDB connection URI

Copy `server/.env.example` to `server/.env`, set `MONGODB_URI` and a private `JWT_SECRET`, then run:

```sh
npm install
npm run dev
```

If you use the workspace-local Node install and PowerShell cannot find `npm`, add it to the current terminal's PATH first:

```powershell
$env:PATH = "$((Get-Location).Path)\.tools\node-v24.24.0-win-x64;$env:PATH"
npm.cmd install
npm.cmd run dev
```

The client is at <http://localhost:5173> and the API is at <http://localhost:5000>.

## Main API paths

- `POST /api/auth/signup`, `POST /api/auth/login`
- `GET /api/turfs`, `POST /api/turfs`, `PUT /api/turf/:id`
- `GET /api/bookings/slots?turfId=...&date=YYYY-MM-DD`
- `POST /api/bookings`, `GET /api/bookings/mine`, `POST /api/bookings/:id/cancel`

Turf coordinates may be supplied directly. If omitted, turf creation geocodes its address with Geoapify. Hourly precipitation is fetched from Open-Meteo; if the weather service is unavailable, slot availability still loads without rain details.
