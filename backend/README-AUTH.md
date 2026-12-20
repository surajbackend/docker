# User authentication API

This backend uses Express, PostgreSQL and Redis. Passwords are hashed with Node.js `scrypt`; authentication tokens are signed as HS256 JWTs using Node.js `crypto`, so no extra npm packages are required.

## Required environment variables

Add these to the project root `.env` file (the same environment file already used by Docker Compose):

```env
PORT=3000
DATABASE_URL=postgresql://USER:PASSWORD@postgres-db:5432/DATABASE_NAME
REDIS_URL=redis://redis-cache:6379
JWT_SECRET=replace_with_a_random_secret_at_least_32_characters_long
```

Use the actual PostgreSQL username, password and database from your existing Docker Compose configuration. When running Node directly on the host, use `localhost` and the published ports instead of the Docker service names.

Generate a strong secret with:

```bash
openssl rand -hex 32
```

The server creates the `users` table automatically at startup if it does not already exist. It does not delete or modify existing rows.

## Endpoints

- `POST /api/users/register`
- `POST /api/users/login`
- `GET /api/users/profile` (requires `Authorization: Bearer YOUR_TOKEN`)

### Register body

```json
{
  "name": "Test User",
  "email": "test@example.com",
  "password": "StrongPassword123"
}
```

### Login body

```json
{
  "email": "test@example.com",
  "password": "StrongPassword123"
}
```

### Profile header

```text
Authorization: Bearer YOUR_TOKEN
```

Successful register/login responses return `data.user` and `data.token`. Never commit `.env` or share your JWT secret.
