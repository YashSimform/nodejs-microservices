# Environment Variables Reference

Quick reference guide for all environment variables used across microservices.

## Quick Setup

Run the setup script to create all `.env` files:
```bash
./setup-env.sh
```

## Shared Variables

These variables should have the **same value** across all services:

| Variable | Description | Example |
|----------|-------------|---------|
| `JWT_SECRET` | Secret key for JWT token signing/verification | `your-super-secret-jwt-key` |
| `INTERNAL_SERVICE_KEY` | Key for inter-service communication | `internal-service-key` |
| `NODE_ENV` | Environment (development/production) | `development` |

## API Gateway

**File:** `api-gateway/.env`

| Variable | Description | Default |
|----------|-------------|---------|
| `GATEWAY_PORT` | Port for API Gateway | `3000` |
| `AUTH_SERVICE_URL` | URL of Auth Service | `http://localhost:3001` |
| `USER_SERVICE_URL` | URL of User Service | `http://localhost:3002` |
| `PRODUCT_SERVICE_URL` | URL of Product Service | `http://localhost:3003` |
| `NODE_ENV` | Environment | `development` |

## Auth Service

**File:** `services/auth-service/.env`

| Variable | Description | Default |
|----------|-------------|---------|
| `AUTH_SERVICE_PORT` | Port for Auth Service | `3001` |
| `MONGODB_URI` | MongoDB connection string | `mongodb://localhost:27017/microservices_db` |
| `JWT_SECRET` | Secret for JWT signing | `your-secret-key` |
| `JWT_EXPIRES_IN` | JWT token expiration | `24h` |
| `USER_SERVICE_URL` | URL of User Service | `http://localhost:3002` |
| `INTERNAL_SERVICE_KEY` | Internal service key | `internal-service-key` |
| `NODE_ENV` | Environment | `development` |

## User Service

**File:** `services/user-service/.env`

| Variable | Description | Default |
|----------|-------------|---------|
| `USER_SERVICE_PORT` | Port for User Service | `3002` |
| `MONGODB_URI` | MongoDB connection string | `mongodb://localhost:27017/microservices_db` |
| `JWT_SECRET` | Secret for JWT verification | `your-secret-key` |
| `INTERNAL_SERVICE_KEY` | Internal service key | `internal-service-key` |
| `NODE_ENV` | Environment | `development` |

## Product Service

**File:** `services/product-service/.env`

| Variable | Description | Default |
|----------|-------------|---------|
| `PRODUCT_SERVICE_PORT` | Port for Product Service | `3003` |
| `POSTGRES_HOST` | PostgreSQL host | `localhost` |
| `POSTGRES_PORT` | PostgreSQL port | `5432` |
| `POSTGRES_DB` | PostgreSQL database name | `microservices_db` |
| `POSTGRES_USER` | PostgreSQL username | `postgres` |
| `POSTGRES_PASSWORD` | PostgreSQL password | `postgres` |
| `POSTGRES_MAX_CONNECTIONS` | Max connection pool size | `20` |
| `POSTGRES_IDLE_TIMEOUT` | Idle timeout (ms) | `30000` |
| `POSTGRES_CONNECTION_TIMEOUT` | Connection timeout (ms) | `2000` |
| `JWT_SECRET` | Secret for JWT verification | `your-secret-key` |
| `NODE_ENV` | Environment | `development` |

## MongoDB Connection String Format

```
mongodb://[username:password@]host[:port][/database][?options]
```

Examples:
- Local: `mongodb://localhost:27017/microservices_db`
- With auth: `mongodb://user:pass@localhost:27017/microservices_db`
- Replica set: `mongodb://host1:27017,host2:27017/microservices_db?replicaSet=rs0`

## PostgreSQL Connection

Standard PostgreSQL connection parameters:
- Host: Database server hostname or IP
- Port: Database server port (default: 5432)
- Database: Database name
- User: Database username
- Password: Database password

## Production Checklist

Before deploying to production, ensure:

- [ ] All `JWT_SECRET` values are the same and strong (min 32 characters)
- [ ] All `INTERNAL_SERVICE_KEY` values are the same and strong
- [ ] Database passwords are strong and unique
- [ ] `NODE_ENV` is set to `production`
- [ ] MongoDB URI uses authentication in production
- [ ] PostgreSQL uses strong passwords
- [ ] Service URLs point to actual production endpoints
- [ ] All `.env` files are in `.gitignore` (already configured)

## Environment File Locations

```
nodejs/
├── api-gateway/
│   └── .env.example          → Copy to .env
├── services/
│   ├── auth-service/
│   │   └── .env.example       → Copy to .env
│   ├── user-service/
│   │   └── .env.example       → Copy to .env
│   └── product-service/
│       └── .env.example       → Copy to .env
└── .env.example               → Optional root-level config
```

## Troubleshooting

### Services can't connect to databases
- Check database services are running
- Verify connection strings/credentials in `.env` files
- Check network/firewall settings

### JWT token verification fails
- Ensure `JWT_SECRET` is identical in all services
- Check token hasn't expired (`JWT_EXPIRES_IN`)

### Inter-service communication fails
- Verify `INTERNAL_SERVICE_KEY` matches in Auth and User services
- Check service URLs are correct
- Ensure services are running and accessible

