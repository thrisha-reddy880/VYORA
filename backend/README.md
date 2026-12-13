# VYORA Backend

**VYORA** _(Vyapar + Aura)_ - **Smart business, simplified.**

The backend API for VYORA, an AI-powered multilingual business management platform
for Indian small businesses.

This is the foundation only: Express server, MongoDB connection, a health check,
and the folder structure the real features will grow into. The Adaption AI
integration is **not** part of this task.

---

## Tech stack

| Layer     | Choice                          |
| --------- | ------------------------------- |
| Runtime   | Node.js (18 or newer)           |
| Framework | Express 5                       |
| Database  | MongoDB with Mongoose           |
| Config    | dotenv                          |
| Dev tool  | nodemon                         |

---

## Requirements

- [Node.js](https://nodejs.org) 18 or newer (includes npm)
- A MongoDB instance - either local, or a free
  [MongoDB Atlas](https://www.mongodb.com/atlas) cluster

Check your versions:

```bash
node -v
npm -v
```

---

## Installation

```bash
# 1. Go to the backend folder
cd backend

# 2. Install dependencies
npm install

# 3. Create your environment file from the example
copy .env.example .env      # Windows
cp .env.example .env        # macOS / Linux
```

Open `.env` and set `MONGO_URI` to your own connection string.
If you run MongoDB locally, the default already works:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/vyora
```

> `.env` is ignored by git and must never be committed. Only `.env.example`
> (placeholders, no secrets) belongs in the repository.

---

## Running the server

```bash
npm run dev      # development - restarts on file changes (nodemon)
npm start        # production - plain node
```

On success you will see:

```
MongoDB connected: 127.0.0.1/vyora
VYORA API listening on http://localhost:5000 (development)
Health check: http://localhost:5000/api/health
```

If MongoDB is not reachable the server still starts, logs a warning, and reports
`"database": "disconnected"` from the health endpoint. This makes it easy to see
the difference between "the API is down" and "the database is down".

---

## npm scripts

| Script        | What it does                                    |
| ------------- | ----------------------------------------------- |
| `npm run dev` | Start with nodemon and auto-restart on changes  |
| `npm start`   | Start normally (use this in production)         |
| `npm run check` | Syntax-check the entry file                   |

---

## API endpoints

### `GET /api/health`

```json
{
  "success": true,
  "message": "VYORA API is running",
  "data": {
    "service": "vyora-backend",
    "status": "ok",
    "environment": "development",
    "database": "connected",
    "uptimeSeconds": 12.34,
    "timestamp": "2025-01-01T10:00:00.000Z"
  }
}
```

Test it from a terminal:

```bash
curl http://localhost:5000/api/health
```

### `GET /api`

Returns the API name, tagline and the list of available endpoints.

### Unknown routes

Any unmatched route returns `404` with the standard error shape:

```json
{
  "success": false,
  "message": "Route not found: GET /api/does-not-exist"
}
```

---

## Folder structure

```
backend/
├── server.js                      # Entry point: Express, CORS, JSON, startup
├── package.json
├── .env.example                   # Placeholders only - copy to .env
├── README.md
└── src/
    ├── config/
    │   ├── env.js                 # Reads .env and exports typed config
    │   └── db.js                  # Mongoose connect / status / disconnect
    ├── controllers/
    │   └── health.controller.js   # Health check logic
    ├── routes/
    │   ├── index.js               # Mounts every feature router under /api
    │   └── health.routes.js       # GET /api/health
    ├── middleware/
    │   ├── notFound.js            # 404 handler
    │   └── errorHandler.js        # Central JSON error handler
    ├── models/
    │   └── business.model.js      # Starter model showing the pattern
    └── utils/
        └── ApiError.js            # Throwable errors with status codes
```

### How a request flows

```
server.js  ->  /api  ->  routes/index.js  ->  health.routes.js
         ->  controllers/health.controller.js  ->  JSON response
```

If anything throws, `middleware/errorHandler.js` turns it into a JSON error.
If no route matches, `middleware/notFound.js` returns a 404.

---

## Adding a new feature

1. Create `src/models/<name>.model.js` with a Mongoose schema.
2. Create `src/controllers/<name>.controller.js` with the request logic.
3. Create `src/routes/<name>.routes.js` and export an Express router.
4. Mount it in `src/routes/index.js`:

```js
import businessRoutes from './business.routes.js';
router.use('/businesses', businessRoutes);
```

Then the endpoint is available at `/api/businesses`.

Use `ApiError` for expected failures so the response stays consistent:

```js
import ApiError from '../utils/ApiError.js';

throw ApiError.notFound('Business not found');
```

---

## Response shape

Success:

```json
{ "success": true, "message": "...", "data": { } }
```

Error:

```json
{ "success": false, "message": "...", "details": [] }
```

In development an error response also includes `stack` to speed up debugging.
It is hidden when `NODE_ENV=production`.

---

## Connecting the frontend

The React + Vite app in `../frontend` runs on `http://localhost:5173`, which is
already allowed by `CORS_ORIGIN` in `.env.example`. Point API calls at:

```
http://localhost:5000/api
```

Later, a Vite dev proxy or a single `VITE_API_URL` variable can replace the
hardcoded host.

---

## Troubleshooting

| Problem                                   | Fix                                                                 |
| ----------------------------------------- | ------------------------------------------------------------------- |
| `MongoDB connection failed: ... ECONNREFUSED` | Start MongoDB locally, or put an Atlas connection string in `.env` |
| `EADDRINUSE: address already in use :5000` | Another process uses the port - change `PORT` in `.env`             |
| Health shows `"database": "disconnected"` | The API is fine; only the database connection is down               |
| CORS error in the browser                 | Add the frontend origin to `CORS_ORIGIN` and restart the server     |

---

## Not included yet

- Adaption AI integration (planned as a separate task)
- Authentication and user accounts
- Business, invoice and inventory endpoints
- Automated tests

---

## Security notes

- No credentials or API keys are hardcoded anywhere in this codebase.
- `.env` is git-ignored at the repository root; `.env.example` holds placeholders only.
- Never paste a real MongoDB URI or API key into a file that is committed.
