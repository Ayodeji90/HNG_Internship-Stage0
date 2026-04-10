# HNG Backend Stage 0 — API Integration & Data Processing

A single GET endpoint that integrates with the [Genderize API](https://genderize.io) to classify names by gender and return a processed response.

## Endpoint

### `GET /api/classify?name={name}`

Classifies a name using the Genderize API and returns gender prediction data.

**Success Response (200 OK):**
```json
{
  "status": "success",
  "data": {
    "name": "john",
    "gender": "male",
    "probability": 0.99,
    "sample_size": 1234,
    "is_confident": true,
    "processed_at": "2026-04-01T12:00:00.000Z"
  }
}
```

**Error Responses:**
- `400` — Missing or empty `name` query parameter
- `422` — `name` is not a string
- `500` — Internal server error
- `502` — Upstream API failure

```json
{
  "status": "error",
  "message": "<error message>"
}
```

## Setup

```bash
npm install
npm start
```

The server runs on port `3000` by default. Set the `PORT` environment variable to change it.

## Tech Stack

- **Runtime:** Node.js
- **Framework:** Express
- **HTTP Client:** Axios
- **CORS:** Enabled for all origins (`Access-Control-Allow-Origin: *`)

## How It Works

1. Receives a `name` query parameter
2. Validates input (returns 400/422 on bad input)
3. Calls `https://api.genderize.io?name={name}`
4. Extracts `gender`, `probability`, and `count` (renamed to `sample_size`)
5. Computes `is_confident`: `true` when `probability >= 0.7` AND `sample_size >= 100`
6. Generates `processed_at` timestamp (UTC, ISO 8601) on every request
7. Returns the structured JSON response
