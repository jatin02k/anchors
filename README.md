# MERN starter

Minimal React + Vite + Tailwind CSS client and Express + MongoDB (Mongoose) API.

## Requirements

- Node.js 20.19+ (or 22.12+)
- MongoDB running locally or a MongoDB connection URI

## Setup

```sh
npm install
```

Copy `server/.env.example` to `server/.env` and set `MONGODB_URI`.

```sh
npm run dev
```

The client runs at <http://localhost:5173> and the API at <http://localhost:5000>.
Vite proxies `/api` requests to the API server. Example endpoint: `GET /api/health`.

For production, run `npm run build`, then set `CLIENT_ORIGIN` to the deployed
client URL and start the API with `npm start`.
