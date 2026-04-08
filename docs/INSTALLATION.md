# Installation Guide

## Server Manager Pro - Professional Web Server Management Application

This guide will help you install Server Manager Pro on your Linux server.

## Prerequisites

- Ubuntu 20.04+, Debian 10+, or CentOS 8+
- Minimum 2GB RAM
- 10GB disk space
- Root access

## Automated Installation

The easiest way to install Server Manager Pro is using the installation script:

```bash
sudo bash installer/install.sh
```

The script will:
1. Update system packages
2. Install Node.js 18.x
3. Install MySQL Server
4. Install OpenLiteSpeed
5. Install Postfix and Dovecot (for email)
6. Setup the application
7. Create a systemd service

**Duration:** ~10-15 minutes

## Manual Installation

If you prefer manual installation:

### 1. Install Node.js

**Ubuntu/Debian:**
```bash
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs
```

**CentOS/RHEL:**
```bash
curl -fsSL https://rpm.nodesource.com/setup_18.x | sudo bash -
sudo yum install -y nodejs
```

### 2. Install MySQL

**Ubuntu/Debian:**
```bash
sudo apt-get install -y mysql-server
sudo systemctl start mysql
sudo systemctl enable mysql
```

**CentOS/RHEL:**
```bash
sudo yum install -y mysql-server
sudo systemctl start mysqld
sudo systemctl enable mysqld
```

### 3. Install OpenLiteSpeed

**Ubuntu/Debian:**
```bash
wget -O - http://repo.litespeedtech.com/debian/enable_lst_debian_repo.sh | sudo bash
sudo apt-get install -y openlitespeed
sudo systemctl start openlitespeed
sudo systemctl enable openlitespeed
```

**CentOS/RHEL:**
```bash
wget -O - http://repo.litespeedtech.com/rhel/enable_lst_rhel_repo.sh | sudo bash
sudo yum install -y openlitespeed
sudo systemctl start openlitespeed
sudo systemctl enable openlitespeed
```

### 4. Install Mail Services

**Ubuntu/Debian:**
```bash
sudo apt-get install -y postfix dovecot-core dovecot-imapd dovecot-pop3d
```

**CentOS/RHEL:**
```bash
sudo yum install -y postfix dovecot
```

### 5. Setup Application

```bash
cd /opt
sudo git clone [your-repo-url] server-manager
cd server-manager
sudo npm install --prefix backend
sudo npm install --prefix frontend
```

### 6. Configure Environment

```bash
cd backend
sudo cp .env.example .env
# Edit .env file with your MySQL credentials
sudo nano .env
```

### 7. Setup Database

```bash
# Create database
mysql -u root -p < ../database/schema.sql

# Run migrations
npm run migrate
```

### 8. Create Systemd Service

Create `/etc/systemd/system/server-manager.service`:

```ini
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
```

Enable the service:

```bash
sudo systemctl daemon-reload
sudo systemctl enable server-manager
sudo systemctl start server-manager
```

## First Login

1. Access the application at `http://your-server:3000`
2. Default credentials:
   - Email: `admin@example.com`
   - Password: `admin@12345`
3. **Change the default password immediately!**

## Service URLs

- **Web Interface:** `http://your-server:3000`
- **API:** `http://your-server:5000`
- **OpenLiteSpeed:** `http://your-server:8088`
- **OpenLiteSpeed Admin:** `https://your-server:7080`

## Managing Services

```bash
# Start
sudo systemctl start server-manager

# Stop
sudo systemctl stop server-manager

# Restart
sudo systemctl restart server-manager

# Status
sudo systemctl status server-manager

# View logs
sudo journalctl -u server-manager -f
```

## Updates

To update the application:

```bash
sudo bash installer/update.sh
```

## Troubleshooting

### Port already in use
If port 3000, 5000, or 8088 is already in use, edit the environment variables in backend/.env and frontend/.env

### MySQL connection error
Ensure MySQL is running: `sudo systemctl status mysql`

### OpenLiteSpeed not starting
Check configuration: `/usr/local/lsws/bin/lsws -t`

### Permission errors
Ensure all files are owned by the web server user:
```bash
sudo chown -R nobody:nogroup /opt/server-manager
```

## Security Recommendations

1. Change default admin password
2. Enable HTTPS for the management panel
3. Configure firewall rules (allow only necessary ports)
4. Regularly backup databases
5. Keep system and application updated
6. Use strong DNS passwords
7. Consider setting up 2FA for admin accounts

## Support

For issues or questions, please refer to the documentation or visit our support portal.
