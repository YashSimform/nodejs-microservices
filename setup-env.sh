#!/bin/bash

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${BLUE}=== Setting up environment files ===${NC}\n"

# Function to copy .env.example to .env if .env doesn't exist
setup_env() {
    local dir=$1
    local service=$2
    
    if [ -f "$dir/.env.example" ]; then
        if [ ! -f "$dir/.env" ]; then
            cp "$dir/.env.example" "$dir/.env"
            echo -e "${GREEN}✓${NC} Created $service/.env"
        else
            echo -e "${YELLOW}⚠${NC} $service/.env already exists, skipping..."
        fi
    else
        echo -e "${YELLOW}⚠${NC} $service/.env.example not found"
    fi
}

# Setup environment files for each service
echo "Setting up environment files..."
echo ""

setup_env "api-gateway" "API Gateway"
setup_env "services/auth-service" "Auth Service"
setup_env "services/user-service" "User Service"
setup_env "services/product-service" "Product Service"

echo ""
echo -e "${GREEN}=== Setup Complete ===${NC}"
echo -e "${YELLOW}Note:${NC} Please review and update the .env files with your actual configuration values."
echo -e "      Especially change the JWT_SECRET and INTERNAL_SERVICE_KEY in production!"

