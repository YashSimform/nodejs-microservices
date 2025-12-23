# Database Architecture

This document describes how MongoDB and PostgreSQL are used in the microservices architecture.

## Database Usage

### MongoDB
MongoDB is used by two services:

#### 1. Auth Service
- **Collection**: `authusers`
- **Purpose**: Stores authentication credentials
- **Schema**:
  - `userId` (String, unique) - Unique user identifier
  - `email` (String, unique, indexed) - User email
  - `password` (String) - Hashed password using bcrypt
  - `name` (String) - User's name
  - `createdAt` (Date) - Account creation timestamp
  - `updatedAt` (Date) - Last update timestamp

#### 2. User Service
- **Collection**: `users`
- **Purpose**: Stores user profile information
- **Schema**:
  - `userId` (String, unique) - Links to Auth Service userId
  - `email` (String, unique) - User email
  - `name` (String) - User's name
  - `profile` (Object) - Additional profile data (bio, avatar)
  - `createdAt` (Date) - Profile creation timestamp
  - `updatedAt` (Date) - Last update timestamp

**Connection**: Both services connect to the same MongoDB instance but use different collections.

### PostgreSQL
PostgreSQL is used by one service:

#### Product Service
- **Table**: `products`
- **Purpose**: Stores product information
- **Schema**:
  - `id` (SERIAL PRIMARY KEY) - Auto-incrementing ID
  - `product_id` (VARCHAR(255), UNIQUE) - Unique product identifier
  - `name` (VARCHAR(255)) - Product name
  - `description` (TEXT) - Product description
  - `price` (DECIMAL(10, 2)) - Product price
  - `stock` (INTEGER) - Available stock quantity
  - `created_at` (TIMESTAMP) - Product creation timestamp
  - `updated_at` (TIMESTAMP) - Last update timestamp

**Auto-initialization**: The products table is automatically created on first service startup.

## Data Flow

### User Registration Flow
1. User sends registration request to API Gateway
2. API Gateway routes to Auth Service
3. Auth Service:
   - Validates input
   - Hashes password with bcrypt
   - Creates record in MongoDB `authusers` collection
   - Generates JWT token
4. Auth Service calls User Service (internal):
   - Uses internal service key for authentication
   - Creates user profile in MongoDB `users` collection
5. Response returned with JWT token

### User Login Flow
1. User sends login request to API Gateway
2. API Gateway routes to Auth Service
3. Auth Service:
   - Finds user in MongoDB `authusers` collection
   - Verifies password with bcrypt
   - Generates JWT token
4. Response returned with JWT token

### Product Management Flow
1. Authenticated user sends product request to API Gateway
2. API Gateway routes to Product Service
3. Product Service:
   - Verifies JWT token
   - Performs CRUD operations on PostgreSQL `products` table
4. Response returned with product data

## Database Connections

### MongoDB Connection String
```
mongodb://localhost:27017/microservices_db
```

Used by:
- Auth Service (port 3001)
- User Service (port 3002)

### PostgreSQL Connection
```
Host: localhost
Port: 5432
Database: microservices_db
User: postgres
Password: postgres
```

Used by:
- Product Service (port 3003)

## Environment Variables

Configure database connections in `.env`:

```env
# MongoDB (used by Auth and User services)
MONGODB_URI=mongodb://localhost:27017/microservices_db

# PostgreSQL (used by Product service)
POSTGRES_HOST=localhost
POSTGRES_PORT=5432
POSTGRES_DB=microservices_db
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres
```

## Database Setup

### Using Docker Compose
```bash
docker-compose up -d
```

This starts:
- MongoDB on port 27017
- PostgreSQL on port 5432

### Manual Setup
See README.md for manual database setup instructions.

## Data Separation

- **Authentication Data** (MongoDB): Stored separately from user profiles for security
- **User Profiles** (MongoDB): Public user information
- **Products** (PostgreSQL): Business data using relational database for better querying

This separation allows:
- Independent scaling of services
- Different backup strategies
- Security isolation
- Technology choice optimization per use case

