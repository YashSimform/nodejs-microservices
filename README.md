# Microservices POC with Node.js

A comprehensive microservices Proof of Concept built with Node.js, Express.js, MongoDB, PostgreSQL, JWT, and bcrypt.

## Architecture

This project consists of the following microservices:

1. **API Gateway** (Port 3000) - Routes requests to appropriate microservices
2. **Auth Service** (Port 3001) - Handles authentication with JWT and bcrypt, stores auth data in MongoDB
3. **User Service** (Port 3002) - Manages user profiles using MongoDB
4. **Product Service** (Port 3003) - Manages product data using PostgreSQL

## Features

- ✅ JWT-based authentication
- ✅ Password hashing with bcrypt
- ✅ MongoDB integration for Auth Service and User Service
- ✅ PostgreSQL integration for Product Service
- ✅ Internal service-to-service communication
- ✅ API Gateway for routing
- ✅ Request validation with Joi
- ✅ Error handling middleware
- ✅ Health check endpoints
- ✅ CORS enabled
- ✅ Structured logging

## Prerequisites

- Node.js (v14 or higher)
- MongoDB (running on localhost:27017)
- PostgreSQL (running on localhost:5432)
- npm or yarn

## Installation

1. Clone the repository and navigate to the project directory:
```bash
cd nodejs
```

2. Install dependencies for all services:
```bash
npm run install:all
```

Or install manually:
```bash
# Root dependencies
npm install

# API Gateway
cd api-gateway && npm install && cd ..

# Auth Service
cd services/auth-service && npm install && cd ../..

# User Service
cd services/user-service && npm install && cd ../..

# Product Service
cd services/product-service && npm install && cd ../..
```

3. Set up environment variables:

**Option 1: Automatic setup (Recommended)**
```bash
./setup-env.sh
```

This will create `.env` files for each service from their respective `.env.example` files.

**Option 2: Manual setup**
```bash
# Copy .env.example to .env for each service
cp api-gateway/.env.example api-gateway/.env
cp services/auth-service/.env.example services/auth-service/.env
cp services/user-service/.env.example services/user-service/.env
cp services/product-service/.env.example services/product-service/.env
```

Edit the `.env` files with your database credentials and configuration. Each service has its own `.env` file:
- `api-gateway/.env` - API Gateway configuration
- `services/auth-service/.env` - Auth Service configuration (MongoDB, JWT)
- `services/user-service/.env` - User Service configuration (MongoDB, JWT)
- `services/product-service/.env` - Product Service configuration (PostgreSQL, JWT)

**Important:** Change the `JWT_SECRET` and `INTERNAL_SERVICE_KEY` values in all service `.env` files for production!

## Database Setup

### Option 1: Using Docker Compose (Recommended)
Start both MongoDB and PostgreSQL with a single command:
```bash
docker-compose up -d
```

To stop the databases:
```bash
docker-compose down
```

### Option 2: Manual Setup

#### MongoDB
Make sure MongoDB is running:
```bash
# Using Docker
docker run -d -p 27017:27017 --name mongodb mongo

# Or start MongoDB service
sudo systemctl start mongod
```

#### PostgreSQL
Make sure PostgreSQL is running:
```bash
# Using Docker
docker run -d -p 5432:5432 \
  -e POSTGRES_DB=microservices_db \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=postgres \
  --name postgres postgres

# Or start PostgreSQL service
sudo systemctl start postgresql
```

The Product Service will automatically create the `products` table on first run.

## Running the Services

### Option 1: Run all services together
```bash
npm run start:all
```

### Option 2: Run services individually

Terminal 1 - API Gateway:
```bash
npm run start:gateway
```

Terminal 2 - Auth Service:
```bash
npm run start:auth
```

Terminal 3 - User Service:
```bash
npm run start:user
```

Terminal 4 - Product Service:
```bash
npm run start:product
```

## API Endpoints

### Authentication (via API Gateway: http://localhost:3000)

#### Register User
```bash
POST /api/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123",
  "name": "John Doe"
}
```

#### Login
```bash
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

Response includes JWT token:
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "1234567890",
      "email": "user@example.com",
      "name": "John Doe"
    }
  }
}
```

#### Verify Token
```bash
POST /api/auth/verify
Authorization: Bearer <token>
```

### User Service (via API Gateway: http://localhost:3000)

All endpoints require authentication (JWT token in Authorization header).

#### Create User (automatically called during registration)
```bash
POST /api/users
Authorization: Bearer <token>
Content-Type: application/json

{
  "userId": "1234567890",
  "email": "user@example.com",
  "name": "John Doe"
}
```

#### Get User
```bash
GET /api/users/:userId
Authorization: Bearer <token>
```

#### Get All Users
```bash
GET /api/users
Authorization: Bearer <token>
```

#### Update User
```bash
PUT /api/users/:userId
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Jane Doe",
  "profile": {
    "bio": "Software Developer",
    "avatar": "https://example.com/avatar.jpg"
  }
}
```

#### Delete User
```bash
DELETE /api/users/:userId
Authorization: Bearer <token>
```

### Product Service (via API Gateway: http://localhost:3000)

All endpoints require authentication (JWT token in Authorization header).

#### Create Product
```bash
POST /api/products
Authorization: Bearer <token>
Content-Type: application/json

{
  "productId": "prod-001",
  "name": "Laptop",
  "description": "High-performance laptop",
  "price": 999.99,
  "stock": 50
}
```

#### Get Product
```bash
GET /api/products/:productId
Authorization: Bearer <token>
```

#### Get All Products
```bash
GET /api/products
Authorization: Bearer <token>
```

#### Update Product
```bash
PUT /api/products/:productId
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Updated Laptop",
  "price": 899.99,
  "stock": 45
}
```

#### Delete Product
```bash
DELETE /api/products/:productId
Authorization: Bearer <token>
```

### Health Checks

Check service health:
```bash
GET http://localhost:3000/health  # API Gateway
GET http://localhost:3001/health  # Auth Service
GET http://localhost:3002/health  # User Service
GET http://localhost:3003/health  # Product Service
```

## Testing

A test script is provided to quickly test all endpoints:
```bash
./test-api.sh
```

Make sure all services are running before executing the test script.

## Example Usage

1. **Register a new user:**
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123",
    "name": "John Doe"
  }'
```

2. **Login:**
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

3. **Get user profile (use token from login):**
```bash
curl -X GET http://localhost:3000/api/users/<userId> \
  -H "Authorization: Bearer <your-token>"
```

4. **Create a product:**
```bash
curl -X POST http://localhost:3000/api/products \
  -H "Authorization: Bearer <your-token>" \
  -H "Content-Type: application/json" \
  -d '{
    "productId": "prod-001",
    "name": "Laptop",
    "description": "High-performance laptop",
    "price": 999.99,
    "stock": 50
  }'
```

## Environment Configuration

Each service has its own `.env.example` file that you should copy to `.env`:

### Service-Specific Environment Files

1. **API Gateway** (`api-gateway/.env.example`)
   - `GATEWAY_PORT` - Port for the API Gateway
   - `AUTH_SERVICE_URL` - URL of Auth Service
   - `USER_SERVICE_URL` - URL of User Service
   - `PRODUCT_SERVICE_URL` - URL of Product Service

2. **Auth Service** (`services/auth-service/.env.example`)
   - `AUTH_SERVICE_PORT` - Port for Auth Service
   - `MONGODB_URI` - MongoDB connection string
   - `JWT_SECRET` - Secret key for JWT tokens
   - `JWT_EXPIRES_IN` - JWT token expiration time
   - `USER_SERVICE_URL` - URL of User Service (for creating profiles)
   - `INTERNAL_SERVICE_KEY` - Key for inter-service communication

3. **User Service** (`services/user-service/.env.example`)
   - `USER_SERVICE_PORT` - Port for User Service
   - `MONGODB_URI` - MongoDB connection string
   - `JWT_SECRET` - Secret key for JWT verification
   - `INTERNAL_SERVICE_KEY` - Key for inter-service communication

4. **Product Service** (`services/product-service/.env.example`)
   - `PRODUCT_SERVICE_PORT` - Port for Product Service
   - `POSTGRES_HOST` - PostgreSQL host
   - `POSTGRES_PORT` - PostgreSQL port
   - `POSTGRES_DB` - PostgreSQL database name
   - `POSTGRES_USER` - PostgreSQL username
   - `POSTGRES_PASSWORD` - PostgreSQL password
   - `JWT_SECRET` - Secret key for JWT verification

**Important Security Notes:**
- All services must use the **same** `JWT_SECRET` value
- All services must use the **same** `INTERNAL_SERVICE_KEY` value
- Change these values in production!
- Never commit `.env` files to version control

## Project Structure

```
nodejs/
├── api-gateway/           # API Gateway service
│   ├── server.js
│   └── package.json
├── services/
│   ├── auth-service/      # Authentication service
│   │   ├── controllers/
│   │   ├── routes/
│   │   ├── validators/
│   │   ├── server.js
│   │   └── package.json
│   ├── user-service/      # User service (MongoDB)
│   │   ├── controllers/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── validators/
│   │   ├── server.js
│   │   └── package.json
│   └── product-service/   # Product service (PostgreSQL)
│       ├── controllers/
│       ├── routes/
│       ├── validators/
│       ├── server.js
│       └── package.json
├── shared/                # Shared utilities
│   ├── middleware/
│   │   ├── auth.js
│   │   ├── errorHandler.js
│   │   └── validateRequest.js
│   └── utils/
│       └── logger.js
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## Security Notes

- Change `JWT_SECRET` in production
- Use strong passwords for databases
- Enable HTTPS in production
- Implement rate limiting
- Add input sanitization
- Use environment variables for all secrets

## Development

For development with auto-reload, use nodemon:
```bash
cd services/auth-service && npm run dev
```

## License

ISC

