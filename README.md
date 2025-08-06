# Short URL API

A simple REST API for creating short URLs, redirecting to the original URL, and tracking click counts. Built with Node.js, Express, and Redis.

## Features

- **Create short URL** – `POST /api/shorten`
- **Redirect** – `GET /:shortId`
- **Metrics** – `GET /api/metrics/:shortId`

## Prerequisites

- Node.js 18+
- Redis server running locally (`redis://localhost:6379`) or set `REDIS_URL` env variable.

## Installation

```bash
npm install
```

## Running the Server

```bash
npm start
# or for development with nodemon (install globally if needed)
nodemon app.js
```

The server listens on port `3000` by default. Set the `PORT` environment variable to change it.

## API Endpoints

### Create Short URL

```
POST /api/shorten
Content-Type: application/json
{
  "url": "https://example.com"
}
```

**Response**

```json
{
  "shortId": "a1b2c3d4",
  "url": "https://example.com"
}
```

### Redirect

`GET /{shortId}` will redirect (302) to the original URL and increment click count.

### Get Click Count

```
GET /api/metrics/{shortId}
```

**Response**

```json
{
  "shortId": "a1b2c3d4",
  "count": 42
}
```

## OpenAPI Specification

The API is documented in `openapi.yaml`. Tools like Swagger UI or Redoc can consume this file.

## Testing

Tests are written with Jest and Supertest.

```bash
npm test
```

The tests cover:

- Creating a short URL.
- Redirecting and incrementing click count.
- Handling unknown short IDs.

## Project Structure

```
├─ app.js                 # Express entry point
├─ redisClient.js         # Redis client setup
├─ openapi.yaml           # API spec
├─ tests/
│  └─ api.test.js         # Jest test suite
└─ package.json           # Dependencies & scripts
```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `REDIS_URL` | Redis connection URL | `redis://localhost:6379` |
| `PORT` | Server port | `3000` |

## License

MIT © 2025
