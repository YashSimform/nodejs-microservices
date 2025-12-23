#!/bin/bash

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

BASE_URL="http://localhost:3000"

echo -e "${BLUE}=== Microservices API Test Script ===${NC}\n"

# Test 1: Register a user
echo -e "${YELLOW}1. Registering a new user...${NC}"
REGISTER_RESPONSE=$(curl -s -X POST ${BASE_URL}/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123",
    "name": "Test User"
  }')

echo "$REGISTER_RESPONSE" | python3 -m json.tool 2>/dev/null || echo "$REGISTER_RESPONSE"
TOKEN=$(echo $REGISTER_RESPONSE | python3 -c "import sys, json; print(json.load(sys.stdin)['data']['token'])" 2>/dev/null)
USER_ID=$(echo $REGISTER_RESPONSE | python3 -c "import sys, json; print(json.load(sys.stdin)['data']['user']['id'])" 2>/dev/null)

if [ -z "$TOKEN" ]; then
  echo -e "${YELLOW}Note: If registration failed, user might already exist. Trying login...${NC}"
  LOGIN_RESPONSE=$(curl -s -X POST ${BASE_URL}/api/auth/login \
    -H "Content-Type: application/json" \
    -d '{
      "email": "test@example.com",
      "password": "password123"
    }')
  TOKEN=$(echo $LOGIN_RESPONSE | python3 -c "import sys, json; print(json.load(sys.stdin)['data']['token'])" 2>/dev/null)
  USER_ID=$(echo $LOGIN_RESPONSE | python3 -c "import sys, json; print(json.load(sys.stdin)['data']['user']['id'])" 2>/dev/null)
fi

echo -e "\n${GREEN}Token: ${TOKEN:0:50}...${NC}\n"

# Test 2: Get user profile
if [ ! -z "$TOKEN" ] && [ ! -z "$USER_ID" ]; then
  echo -e "${YELLOW}2. Getting user profile...${NC}"
  curl -s -X GET ${BASE_URL}/api/users/${USER_ID} \
    -H "Authorization: Bearer ${TOKEN}" | python3 -m json.tool 2>/dev/null || echo "Failed"
  echo ""
fi

# Test 3: Create a product
if [ ! -z "$TOKEN" ]; then
  echo -e "${YELLOW}3. Creating a product...${NC}"
  PRODUCT_RESPONSE=$(curl -s -X POST ${BASE_URL}/api/products \
    -H "Authorization: Bearer ${TOKEN}" \
    -H "Content-Type: application/json" \
    -d '{
      "productId": "prod-001",
      "name": "Test Laptop",
      "description": "A high-performance laptop for testing",
      "price": 999.99,
      "stock": 50
    }')
  echo "$PRODUCT_RESPONSE" | python3 -m json.tool 2>/dev/null || echo "$PRODUCT_RESPONSE"
  echo ""
fi

# Test 4: Get all products
if [ ! -z "$TOKEN" ]; then
  echo -e "${YELLOW}4. Getting all products...${NC}"
  curl -s -X GET ${BASE_URL}/api/products \
    -H "Authorization: Bearer ${TOKEN}" | python3 -m json.tool 2>/dev/null || echo "Failed"
  echo ""
fi

# Test 5: Health checks
echo -e "${YELLOW}5. Checking service health...${NC}"
echo -e "API Gateway:"
curl -s http://localhost:3000/health | python3 -m json.tool 2>/dev/null || echo "Failed"
echo -e "\nAuth Service:"
curl -s http://localhost:3001/health | python3 -m json.tool 2>/dev/null || echo "Failed"
echo -e "\nUser Service:"
curl -s http://localhost:3002/health | python3 -m json.tool 2>/dev/null || echo "Failed"
echo -e "\nProduct Service:"
curl -s http://localhost:3003/health | python3 -m json.tool 2>/dev/null || echo "Failed"

echo -e "\n${GREEN}=== Test Complete ===${NC}"

