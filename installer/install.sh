#!/bin/bash

# Server Management Application - Installation Script
# Supports Ubuntu 20.04+, Debian 10+, CentOS 8+

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if running as root
if [[ $EUID -ne 0 ]]; then
   echo -e "${RED}This script must be run as root${NC}"
   exit 1
fi

echo -e "${GREEN}╔═══════════════════════════════════════╗${NC}"
echo -e "${GREEN}║  Server Manager Pro - Installation   ║${NC}"
echo -e "${GREEN}╚═══════════════════════════════════════╝${NC}"

# Detect OS
if [ -f /etc/os-release ]; then
    . /etc/os-release
    OS=$ID
else
    echo -e "${RED}Cannot detect operating system${NC}"
    exit 1
fi

echo -e "${YELLOW}Detected OS: $OS${NC}"

# Update system
echo -e "${YELLOW}Updating system packages...${NC}"
if [ "$OS" = "ubuntu" ] || [ "$OS" = "debian" ]; then
    apt-get update
    apt-get upgrade -y
    apt-get install -y curl wget git gnupg2 ca-certificates lsb-release ubuntu-keyring
elif [ "$OS" = "centos" ] || [ "$OS" = "rhel" ]; then
    yum update -y
    yum install -y curl wget git
fi

# Install Node.js
echo -e "${YELLOW}Installing Node.js...${NC}"
if [ "$OS" = "ubuntu" ] || [ "$OS" = "debian" ]; then
    curl -fsSL https://deb.nodesource.com/setup_18.x | bash -
    apt-get install -y nodejs
elif [ "$OS" = "centos" ] || [ "$OS" = "rhel" ]; then
    curl -fsSL https://rpm.nodesource.com/setup_18.x | bash -
    yum install -y nodejs
fi

# Install MySQL
echo -e "${YELLOW}Installing MySQL...${NC}"
if [ "$OS" = "ubuntu" ] || [ "$OS" = "debian" ]; then
    apt-get install -y mysql-server
    systemctl start mysql
    systemctl enable mysql
elif [ "$OS" = "centos" ] || [ "$OS" = "rhel" ]; then
    yum install -y mysql-server
    systemctl start mysqld
    systemctl enable mysqld
fi

# Install OpenLiteSpeed
echo -e "${YELLOW}Installing OpenLiteSpeed...${NC}"
if [ "$OS" = "ubuntu" ] || [ "$OS" = "debian" ]; then
    wget -O - http://repo.litespeedtech.com/debian/enable_lst_debian_repo.sh | bash
    apt-get install -y openlitespeed
elif [ "$OS" = "centos" ] || [ "$OS" = "rhel" ]; then
    wget -O - http://repo.litespeedtech.com/rhel/enable_lst_rhel_repo.sh | bash
    yum install -y openlitespeed
fi

# Start OpenLiteSpeed
systemctl start openlitespeed
systemctl enable openlitespeed

# Install Postfix and Dovecot (for email)
echo -e "${YELLOW}Installing mail services...${NC}"
if [ "$OS" = "ubuntu" ] || [ "$OS" = "debian" ]; then
    apt-get install -y postfix dovecot-core dovecot-imapd dovecot-pop3d
elif [ "$OS" = "centos" ] || [ "$OS" = "rhel" ]; then
    yum install -y postfix dovecot
fi

systemctl start postfix dovecot
systemctl enable postfix dovecot

# Create application directory
echo -e "${YELLOW}Creating application directory...${NC}"
mkdir -p /opt/server-manager
cd /opt/server-manager

# Install application dependencies
echo -e "${YELLOW}Installing Node.js dependencies...${NC}"
npm install --prefix backend
npm install --prefix frontend

# Setup database
echo -e "${YELLOW}Setting up database...${NC}"
cp backend/.env.example backend/.env

# Initialize database
echo -e "${YELLOW}Running database migrations...${NC}"
npm run migrate --prefix backend

# Create systemd service for backend
echo -e "${YELLOW}Creating systemd service...${NC}"
cat > /etc/systemd/system/server-manager.service << EOF
[Unit]
Description=Server Manager Application
After=network.target mysql.service

[Service]
Type=simple
User=nobody
WorkingDirectory=/opt/server-manager/backend
Environment="NODE_ENV=production"
Environment="PORT=5000"
ExecStart=/usr/bin/node src/server.js
Restart=always
RestartSec=10

[Install]
WantedBy=multi-user.target
EOF

systemctl daemon-reload
systemctl enable server-manager
systemctl start server-manager

echo -e "${GREEN}╔════════════════════════════════════════╗${NC}"
echo -e "${GREEN}║ Installation completed successfully! ║${NC}"
echo -e "${GREEN}╚════════════════════════════════════════╝${NC}"
echo ""
echo -e "${YELLOW}Next steps:${NC}"
echo "1. Access the web interface at http://localhost:3000"
echo "2. Default login credentials:"
echo "   Email: admin@example.com"
echo "   Password: admin@12345"
echo "3. Change default credentials immediately!"
echo ""
echo -e "${YELLOW}Services:${NC}"
echo "- Backend API: http://localhost:5000"
echo "- Frontend: http://localhost:3000"
echo "- OpenLiteSpeed: http://localhost:8088"
echo "- OpenLiteSpeed Admin: https://localhost:7080"
echo ""
echo -e "${YELLOW}Manage services:${NC}"
echo "- systemctl start/stop server-manager"
echo "- systemctl status server-manager"
