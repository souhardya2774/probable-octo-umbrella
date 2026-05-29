# GitHub Profile Analyzer API

A Node.js/Express backend service that analyzes GitHub user profiles using the GitHub public API and stores profile insights in a MySQL database.

## Features

- Analyze GitHub profiles and persist results in MySQL
- Store follower count, repo count, stars, languages, repo details, and metadata
- Retrieve analyzed profiles individually or with pagination
- Get aggregated statistics across all stored profiles
- Delete analyzed profiles

## Tech Stack

- Node.js
- Express.js
- MySQL
- Axios
- dotenv
- Helmet
- CORS
- Joi

## Prerequisites

- Node.js v14 or higher
- npm or yarn
- MySQL Server v5.7 or higher
- GitHub Personal Access Token (optional, recommended)

## Installation

1. Clone the repository:

```bash
cd "GitHub Profile Analyzer"
```

2. Install dependencies:

```bash
npm install
```

3. Create the environment file:

```bash
cp .env.example .env
```

4. Open `.env` and configure the database connection and optional GitHub token.

## Environment Configuration

Edit `.env` with your settings:

```env
GITHUB_TOKEN=your_github_personal_access_token_here
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password_here
DB_NAME=github_analyzer
PORT=5000
NODE_ENV=development
```

For managed MySQL with TLS support, use:

```env
DB_SSL=true
DB_SSL_CA_PATH=/path/to/ca.pem
# OR
DB_SSL_CA="-----BEGIN CERTIFICATE-----\n...\n-----END CERTIFICATE-----"
DB_SSL_REJECT_UNAUTHORIZED=false
```

## Database Setup

Create the database manually if needed:

```sql
CREATE DATABASE IF NOT EXISTS github_analyzer;
USE github_analyzer;
```

The application creates the required `profiles` table automatically when the server starts using `src/config/database-init.js`.

If you want to create the schema manually, use `database-schema.sql`.

## Run the Server

Development mode:

```bash
npm run dev
```

Production mode:

```bash
npm start
```

The API will be available at `http://localhost:5000` unless `PORT` is overridden.

## API Endpoints

### Base URL

`http://localhost:5000/api`

### Analyze GitHub Profile

`POST /api/analyze/:username`

Example:

```bash
curl -X POST http://localhost:5000/api/analyze/torvalds
```

### Get Single Profile

`GET /api/profile/:username`

Example:

```bash
curl http://localhost:5000/api/profile/torvalds
```

### Get All Profiles

`GET /api/profiles`

Query parameters:

- `page` (default: 1)
- `limit` (default: 20)

Example:

```bash
curl "http://localhost:5000/api/profiles?page=1&limit=10"
```

### Get Statistics

`GET /api/statistics`

Example:

```bash
curl http://localhost:5000/api/statistics
```

### Delete Profile

`DELETE /api/profile/:username`

Example:

```bash
curl -X DELETE http://localhost:5000/api/profile/torvalds
```

### Health Check

`GET /health`

Example:

```bash
curl http://localhost:5000/health
```

## Database Schema

The `profiles` table stores analyzed GitHub profile data.

Manual schema creation is available in `database-schema.sql`.

### profiles table

```sql
CREATE TABLE profiles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  github_username VARCHAR(255) NOT NULL UNIQUE,
  avatar_url VARCHAR(255),
  bio TEXT,
  location VARCHAR(255),
  company VARCHAR(255),
  blog VARCHAR(255),
  twitter_username VARCHAR(255),
  followers_count INT DEFAULT 0,
  following_count INT DEFAULT 0,
  public_repos_count INT DEFAULT 0,
  public_gists_count INT DEFAULT 0,
  total_stars INT DEFAULT 0,
  programming_languages JSON,
  top_repositories JSON,
  account_created_at DATETIME,
  last_analyzed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX(github_username),
  INDEX(created_at)
);
```

## Project Structure

```
GitHub Profile Analyzer/
├── src/
│   ├── config/
│   │   ├── database.js
│   │   └── database-init.js
│   ├── controllers/
│   │   └── ProfileController.js
│   ├── models/
│   │   └── ProfileModel.js
│   ├── routes/
│   │   └── profileRoutes.js
│   ├── services/
│   │   └── GitHubService.js
│   ├── utils/
│   │   └── response.js
│   └── server.js
├── package.json
├── .env.example
├── database-schema.sql
└── README.md
```

## Notes

- Do not commit `.env` to version control.
- Use a GitHub token to avoid public API rate limits.
- If using a managed MySQL service, ensure TLS variables are configured correctly.
