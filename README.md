# Notes App

A personal media tracking web application for keeping track of watched movies, TV shows, anime, watchlists, and favorite people (cast/crew), built with Node.js, Express, MongoDB, and EJS. Also serves as a learning project for Node.js and Express.js.

## Features

- **Authentication**: User registration, login, and logout using `bcrypt` password hashing and JWTs stored in cookies.
- **Movies & TV Shows**: Manage and browse movies (`/films/all`, `/films/gallery`, `/films/watchlist`, `/films/watched`) and TV shows (`/all-tvshows`, `/tvshows-gallery`, `/tvshows-to-download`).
- **Persons**: Browse and manage actors/crew (`/persons`, `/persons-fav`, `/persons-known`, `/persons-gallery`).
- **TMDB & Metadata Actions**: Load certifications, tags, cast/persons, and download movie, TV show, and person posters locally into `public/tmdb/` via `/actions` and `/download-posters`.
- **REST/AJAX API**: Endpoints under `/api/v1/` for querying movies, persons, favorite/known persons, and tags.
- **Logging & Pageviews**: Request logging with `morgan`, structured logging with `winston` and `winston-mongodb`, and pageview tracking middleware.

## Tech Stack

- **Backend**: Node.js (ES Modules), Express 5, EJS
- **Database**: MongoDB with Mongoose
- **Security & Validation**: `helmet`, `joi`, `bcrypt`, `jsonwebtoken`, `cookie-parser`, `compression`
- **HTTP & Utilities**: `axios`, `node-fetch`, `config`, `lodash`
- **Logging**: `morgan`, `winston`, `winston-mongodb`
- **Frontend**: EJS views, DataTables 1.12.1

## Prerequisites

- [Node.js](https://nodejs.org/)
- [MongoDB](https://www.mongodb.com/) running locally (defaults to `mongodb://localhost/` and database `mongo-test`)
- A TMDB API Bearer Token (for TMDB sync and poster download features)

## Configuration

Default settings live in `config/default.json`:

- `port`: `8000`
- `db_url`: `mongodb://localhost/`
- `db_name`: `moviebuff_db`

Sensitive values are mapped from environment variables via `config/custom-environment-variables.json`:

| Environment Variable | Description |
| --- | --- |
| `notes_jwt_private_key` | Secret key used to sign and verify JWTs |
| `tmdb_bearer_token` | TMDB API Bearer token |

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```

2. Set the required environment variables (PowerShell example):
   ```powershell
   $env:notes_jwt_private_key="your-secret-key"
   $env:tmdb_bearer_token="your-tmdb-bearer-token"
   ```

3. Start the server:
   ```bash
   npm start
   ```

4. Open `http://localhost:8000` in your browser.

## Project Structure

```text
├── config/       # Environment and app configuration files
├── data/         # Static JSON reference data and Letterboxd exports
├── middleware/   # Auth, error handling, and pageview tracking middleware
├── models/       # Mongoose schemas and models
├── public/       # Static assets, frontend scripts, and downloaded TMDB posters
├── routes/       # Express route handlers (auth, movies, tvshows, persons, api, actions)
├── services/     # Helper services (file operations, delays)
├── startup/      # Database, logger, and route initialization
├── views/        # EJS templates
└── index.js      # Application entry point
```

## Mongo Shell Snippets

### Remove duplicate `persons` by `imdb_id`

```javascript
var collection = db.persons;

// Find duplicates based on 'imdb_id'
var pipeline = [
    {
        $group: {
            _id: { imdb_id: "$imdb_id" },
            uniqueIds: { $addToSet: "$_id" },
            count: { $sum: 1 }
        }
    },
    {
        $match: {
            count: { $gt: 1 }
        }
    }
];

var duplicates = collection.aggregate(pipeline);

// Keep one instance of each unique document and delete the rest
duplicates.forEach(function (doc) {
    var uniqueIds = doc.uniqueIds.slice(1);
    collection.deleteMany({ _id: { $in: uniqueIds } });
});

print("Duplicates removed successfully.");
```

### Backfill missing `createdAt` on `movies`

```javascript
db.movies.updateMany(
    { createdAt: { $exists: false } },
    { $set: { createdAt: "2023-11-16T08:38:50.342+00:00" } }
);
```
