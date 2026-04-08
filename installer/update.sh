#!/bin/bash

# Server Management Application - Update/Upgrade Script

set -e

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo -e "${YELLOW}Stopping Server Manager...${NC}"
systemctl stop server-manager

echo -e "${YELLOW}Pulling latest updates from repository...${NC}"
cd /opt/server-manager
git pull origin main

echo -e "${YELLOW}Installing backend dependencies...${NC}"
npm install --prefix backend

echo -e "${YELLOW}Installing frontend dependencies...${NC}"
npm install --prefix frontend

echo -e "${YELLOW}Building frontend...${NC}"
npm run build --prefix frontend

echo -e "${YELLOW}Running database migrations...${NC}"
npm run migrate --prefix backend

echo -e "${YELLOW}Starting Server Manager...${NC}"
systemctl start server-manager

echo -e "${GREEN}Update completed successfully!${NC}"
systemctl status server-manager
