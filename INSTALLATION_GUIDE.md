# 📦 Complete Installation Guide

## Web Server Management Application - Full Setup Instructions

This comprehensive guide will walk you through installing and configuring the Web Server Management Application from scratch, including domain setup and email configuration.

**Total Setup Time**: 45-60 minutes

---

## Table of Contents

1. [System Requirements](#system-requirements)
2. [Prerequisites Installation](#prerequisites-installation)
3. [Backend Setup](#backend-setup)
4. [Frontend Setup](#frontend-setup)
5. [Database Configuration](#database-configuration)
6. [Domain Registration & Setup](#domain-registration--setup)
7. [Email Configuration (Postfix & Dovecot)](#email-configuration-postfix--dovecot)
8. [Creating Domain Mail Accounts](#creating-domain-mail-accounts)
9. [SSL Certificate Setup](#ssl-certificate-setup)
10. [Final Configuration](#final-configuration)
11. [Testing & Verification](#testing--verification)
12. [Troubleshooting](#troubleshooting)

---

## System Requirements

### Hardware Requirements
- **CPU**: 2+ cores (4+ recommended)
- **RAM**: 2GB minimum (4GB+ recommended)
- **Storage**: 20GB minimum (50GB+ recommended)
- **Network**: Static public IP address

### Supported Operating Systems
- **Linux**: Ubuntu 20.04 LTS, Ubuntu 22.04 LTS (Recommended)
- **Debian**: 10, 11
- **CentOS**: 8, 9
- **Windows**: Windows Server 2019, 2022 (with WSL2)

### Required Ports (Must be Open)
- **80**: HTTP (redirects to HTTPS)
- **443**: HTTPS (main web traffic)
- **25, 587, 465**: SMTP (email)
- **110, 143, 993, 995**: POP3/IMAP (email)
- **53**: DNS (optional, if using custom DNS)

---

## Prerequisites Installation

### Step 1: Update System

```bash
# Ubuntu/Debian
sudo apt update
sudo apt upgrade -y

# CentOS
sudo yum update -y
sudo yum upgrade -y
```

### Step 2: Install Node.js & npm

```bash
# Ubuntu/Debian
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# CentOS
curl -fsSL https://rpm.nodesource.com/setup_18.x | sudo bash -
sudo yum install -y nodejs

# Verify installation
node --version  # Should be v18.x.x
npm --version   # Should be 9.x.x or higher
```

### Step 3: Install MySQL/MariaDB

```bash
# Ubuntu/Debian - Install MySQL
sudo apt install -y mysql-server mysql-client

# Secure MySQL installation
sudo mysql_secure_installation

# Ubuntu/Debian - Alternative: MariaDB
sudo apt install -y mariadb-server mariadb-client
sudo mysql_secure_installation

# Start MySQL service
sudo systemctl start mysql
sudo systemctl enable mysql
sudo systemctl status mysql
```

### Step 4: Install Git

```bash
# Ubuntu/Debian
sudo apt install -y git

# CentOS
sudo yum install -y git

# Verify installation
git --version
```

### Step 5: Install Required Build Tools

```bash
# Ubuntu/Debian
sudo apt install -y build-essential python3 curl wget

# CentOS
sudo yum install -y gcc g++ make python3 curl wget
```

### Step 6: Install OpenLiteSpeed (Optional but Recommended)

```bash
# Ubuntu/Debian
wget -O - http://repo.openlitespeed.net/ocean/pubkey.gpg | sudo apt-key add -
sudo add-apt-repository "ppa:litespeedtech/opencaching"
sudo apt update
sudo apt install -y openlitespeed

# Start OpenLiteSpeed
sudo systemctl start lsws
sudo systemctl enable lsws

# Access Admin Console: https://your-ip:7080
# Default credentials: admin / 123456 (CHANGE THIS!)
```

### Step 7: Install Postfix & Dovecot (Email)

```bash
# Ubuntu/Debian
sudo apt install -y postfix dovecot-core dovecot-imapd dovecot-pop3d

# CentOS
sudo yum install -y postfix dovecot

# Start services
sudo systemctl start postfix
sudo systemctl enable postfix
sudo systemctl start dovecot
sudo systemctl enable dovecot

# Check status
sudo systemctl status postfix
sudo systemctl status dovecot
```

### Step 8: Install SSL Certificate Tools

```bash
# Install Certbot for Let's Encrypt
sudo apt install -y certbot python3-certbot-nginx

# Or for OpenLiteSpeed
sudo apt install -y certbot python3-certbot

# Verify installation
certbot --version
```

---

## Backend Setup

### Step 1: Clone/Download Application

```bash
# Using Git
git clone https://github.com/yourusername/server-management-app.git
cd server-management-app

# Or if you have a zip file
unzip server-management-app.zip
cd server-management-app
```

### Step 2: Install Backend Dependencies

```bash
cd backend
npm install

# This will install:
# - Express.js
# - MySQL driver
# - JWT authentication
# - Security packages (helmet, bcrypt, cors, rate-limiting)
# - And all other dependencies

# Verify installation
npm list --depth=0
```

### Step 3: Create Environment Configuration

```bash
# Copy the security template
cp .env.security .env

# Edit .env with your values
nano .env

# Or use your preferred editor
# vim .env
```

### Step 4: Configure `.env` File

Edit `backend/.env` with these critical settings:

```bash
# Application
NODE_ENV=production
PORT=5000

# Database Configuration
DB_HOST=localhost
DB_PORT=3306
DB_USER=server_app_user
DB_PASSWORD=your-strong-password-here
DB_NAME=server_management
DB_LOG=false

# JWT Security (Generate strong random values)
JWT_SECRET=$(openssl rand -hex 32)
JWT_REFRESH_SECRET=$(openssl rand -hex 32)
SESSION_SECRET=$(openssl rand -hex 16)

# HTTPS/TLS
HTTPS_ENABLED=true
CERT_PATH=/etc/ssl/certs/server.crt
KEY_PATH=/etc/ssl/private/server.key

# Frontend URL
FRONTEND_URL=https://yourdomain.com

# Allowed Origins (CORS)
ALLOWED_ORIGINS=https://yourdomain.com,https://www.yourdomain.com

# Logging
LOG_LEVEL=info
LOG_FILE=/var/log/server-app/app.log

# Rate Limiting
RATE_LIMIT_WINDOW=900000
MAX_REQUESTS_PER_WINDOW=100
MAX_LOGIN_ATTEMPTS=5
LOCKOUT_TIME=900000

# Email Configuration
SMTP_HOST=localhost
SMTP_PORT=587
SMTP_USER=noreply@yourdomain.com
SMTP_PASSWORD=your-email-password
EMAIL_FROM=noreply@yourdomain.com
```

### Step 5: Initialize Database

```bash
# Login to MySQL
mysql -u root -p

# Create database and user
CREATE DATABASE server_management;
CREATE USER 'server_app_user'@'localhost' IDENTIFIED BY 'your-strong-password-here';
GRANT ALL PRIVILEGES ON server_management.* TO 'server_app_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;

# Run database schema
cd backend
mysql -u server_app_user -p server_management < src/database/schema.sql
```

### Step 6: Create Application Directories

```bash
# Create necessary directories
sudo mkdir -p /var/log/server-app
sudo mkdir -p /var/lib/server-app
sudo mkdir -p /opt/server-app

# Set permissions
sudo chown $USER:$USER /var/log/server-app
sudo chown $USER:$USER /var/lib/server-app
```

### Step 7: Test Backend

```bash
# Navigate to backend
cd backend

# Start in development mode first
npm run dev

# You should see:
# 🔒 Server running securely on port 5000
# Environment: development
# HTTPS: Disabled
# 2FA: Disabled
```

Press `Ctrl+C` to stop the development server.

---

## Frontend Setup

### Step 1: Install Frontend Dependencies

```bash
cd frontend
npm install

# This will install:
# - React 18
# - Ant Design UI library
# - Axios for API calls
# - React Router for navigation
# - And other dependencies
```

### Step 2: Configure Environment

```bash
# Create .env file
echo "REACT_APP_API_URL=http://localhost:5000/api" > .env.local
echo "REACT_APP_ENV=development" >> .env.local

# For production later:
# REACT_APP_API_URL=https://yourdomain.com/api
# REACT_APP_ENV=production
```

### Step 3: Test Frontend

```bash
# Start development server
npm start

# Should open at:
# http://localhost:3000

# You should see the login page
```

### Step 4: Build for Production

```bash
# Build optimized production bundle
npm run build

# This creates a 'build' folder with optimized React files
ls -la build/

# Test production build locally
npm install -g serve
serve -s build -l 3000
```

---

## Database Configuration

### Step 1: Create User Accounts

```bash
# Login to MySQL
mysql -u server_app_user -p server_management

# Insert admin user (password: Admin@123456)
INSERT INTO users (email, password, firstName, lastName, role, createdAt, updatedAt) VALUES (
  'admin@yourdomain.com',
  '$2b$10$YourHashedPasswordHere',  # Use bcrypt hash
  'Admin',
  'User',
  'admin',
  NOW(),
  NOW()
);
```

Use a Node.js script to generate bcrypt hash:

```bash
# Create hash script
cat > hash-password.js << 'EOF'
const bcrypt = require('bcryptjs');

const password = process.argv[2] || 'Admin@123456';
bcrypt.hash(password, 10, (err, hash) => {
  if (err) throw err;
  console.log('Hashed password:', hash);
});
EOF

# Generate hash
node hash-password.js "YourPassword123!"
```

### Step 2: Verify Database

```bash
# Check all tables
mysql -u server_app_user -p -e "USE server_management; SHOW TABLES;"

# You should see:
# - users
# - dns_zones
# - dns_records
# - ssl_certificates
# - websites
# - email_accounts
# - and more
```

---

## Domain Registration & Setup

### Step 1: Register Domain Name

1. **Choose Domain Registrar**:
   - Godaddy.com
   - Namecheap.com
   - Domain.com
   - Cloudflare.com
   - Or your preferred registrar

2. **Register Domain**:
   - Search for available domain name
   - Complete registration
   - Pay for at least 1 year
   - Note your domain name (e.g., `yourdomain.com`)

### Step 2: Point Domain to Server

1. **Get Your Server's IP Address**:
```bash
# Find your public IP
curl ifconfig.me
# Or
hostname -I
```

2. **Update Nameservers** (in domain registrar dashboard):
   - Option A: Use your server as nameserver (advanced)
   - Option B: Use registrar's DNS (simpler, recommended for beginners)

3. **Create DNS Records** (in registrar's DNS management):

```
Type    Name              Value
A       yourdomain.com    YOUR_SERVER_IP
A       www               YOUR_SERVER_IP
A       mail              YOUR_SERVER_IP
A       admin             YOUR_SERVER_IP
CNAME   www               yourdomain.com
MX      (none)            mail.yourdomain.com (priority 10)
```

### Step 3: Test DNS Resolution

```bash
# Test if domain resolves to your IP
nslookup yourdomain.com

# You should see:
# Server: 8.8.8.8
# Address: YOUR_SERVER_IP

# Test MX records
nslookup -type=MX yourdomain.com

# Test mail subdomain
nslookup mail.yourdomain.com
```

### Step 4: Configure Reverse DNS (Optional but Recommended)

Contact your hosting provider to set up reverse DNS:
- Set PTR record for your IP pointing to `mail.yourdomain.com`
- This improves email deliverability

---

## Email Configuration (Postfix & Dovecot)

### Step 1: Configure Postfix

```bash
# Edit Postfix configuration
sudo nano /etc/postfix/main.cf

# Find and update these lines:
myhostname = mail.yourdomain.com
mydomain = yourdomain.com
myorigin = $mydomain
localhost_domains = yourdomain.com, mail.yourdomain.com, localhost
mydestination = $mydomain, mail.yourdomain.com, localhost.localdomain
mynetworks = 127.0.0.0/8 [::ffff:127.0.0.0]/104 [::1]/128

# Add or modify:
inet_interfaces = all
inet_protocols = all

# Enable SMTP authentication
smtpd_sasl_type = dovecot
smtpd_sasl_path = private/auth
smtpd_sasl_auth_enable = yes
smtpd_recipient_restrictions = permit_mynetworks, permit_sasl_authenticated, reject_unauth_destination
```

### Step 2: Configure Dovecot

```bash
# Edit Dovecot configuration
sudo nano /etc/dovecot/dovecot.conf

# Uncomment/add:
listen = *, ::
protocols = imap pop3

# Edit user database
sudo nano /etc/dovecot/conf.d/10-auth.conf

# Find and uncomment:
!include auth-system.conf.ext

# Edit mail location
sudo nano /etc/dovecot/conf.d/10-mail.conf

# Find and set:
mail_location = maildir:~/Maildir
```

### Step 3: Create Mail Directory Structure

```bash
# Create mail directory for virtual users
sudo mkdir -p /var/mail/vhosts/yourdomain.com
sudo mkdir -p /var/mail/vhosts/yourdomain.com/admin
sudo mkdir -p /var/mail/vhosts/yourdomain.com/admin/{new,cur,tmp}

# Set permissions
sudo chown -R mail:mail /var/mail/vhosts
sudo chmod -R 770 /var/mail/vhosts
```

### Step 4: Restart Email Services

```bash
# Restart Postfix
sudo systemctl restart postfix

# Restart Dovecot
sudo systemctl restart dovecot

# Verify services are running
sudo systemctl status postfix
sudo systemctl status dovecot
```

### Step 5: Test Email Configuration

```bash
# Send test email
echo "Test email body" | mail -s "Test Subject" test@yourdomain.com

# Check mail logs
sudo tail -f /var/log/mail.log

# Connection test
telnet localhost 25
# Should connect successfully
# Type: quit
```

---

## Creating Domain Mail Accounts

### Method 1: Creating Mail Accounts via Application

1. **Access the Web Interface**:
   ```
   https://yourdomain.com/admin
   ```

2. **Login with Admin Credentials**:
   - Email: `admin@yourdomain.com`
   - Password: Your admin password

3. **Navigate to Email Management**:
   - Click "Email Management" in sidebar
   - Click "Add Email Account"

4. **Create Email Account**:
   - **Email**: user@yourdomain.com
   - **Password**: Generate strong password
   - **Quota**: 1000 MB (or desired size)
   - Click "Create"

### Method 2: Creating Mail Accounts via Command Line

```bash
# Create mail user directory
sudo mkdir -p /var/mail/vhosts/yourdomain.com/username
sudo mkdir -p /var/mail/vhosts/yourdomain.com/username/{new,cur,tmp}

# Set permissions
sudo chown -R mail:mail /var/mail/vhosts/yourdomain.com/username
sudo chmod -R 700 /var/mail/vhosts/yourdomain.com/username

# Create system user for mail
sudo useradd -m -s /usr/sbin/nologin mailuser

# Add to database (in the application)
mysql -u server_app_user -p -e "
INSERT INTO email_accounts (
  domain_id, email, password, quota_mb, enabled, createdAt, updatedAt
) VALUES (
  1,
  'username@yourdomain.com',
  '\$2b\$10\$HashedPasswordHere',
  1000,
  1,
  NOW(),
  NOW()
);"
```

### Method 3: Batch Create Mail Accounts from CSV

```bash
# Create CSV file: emails.csv
# email,quota_mb
# user1@yourdomain.com,1000
# user2@yourdomain.com,1000
# info@yourdomain.com,2000

# Process CSV
while IFS=',' read -r email quota; do
  echo "Creating: $email with $quota MB quota"
  
  # Create directory
  username=$(echo $email | cut -d'@' -f1)
  domain=$(echo $email | cut -d'@' -f2)
  sudo mkdir -p /var/mail/vhosts/$domain/$username/{new,cur,tmp}
  sudo chown -R mail:mail /var/mail/vhosts/$domain/$username
  sudo chmod -R 700 /var/mail/vhosts/$domain/$username
  
done < emails.csv
```

### Step 1: Add DNS Records for Mail

Add these records to your domain DNS:

```
Type      Name              Value                  Priority  TTL
A         mail              YOUR_SERVER_IP         -         3600
MX        (root/@)          mail.yourdomain.com    10        3600
SPF       (root/@)          v=spf1 mx ~all         -         3600
DKIM      default._domainkey your-dkim-key        -         3600
DMARC     _dmarc            policy=p=none          -         3600
```

### Step 2: Generate DKIM Keys (Improves Deliverability)

```bash
# Install DKIM tools
sudo apt install -y opendkim opendkim-tools

# Generate keys
sudo opendkim-genkey -D /etc/dkim -d yourdomain.com -s default

# Set permissions
sudo chown opendkim:opendkim /etc/dkim/default.*
sudo chmod 600 /etc/dkim/default.private
sudo chmod 644 /etc/dkim/default.txt

# Display public key (add to DNS)
sudo cat /etc/dkim/default.txt
```

---

## SSL Certificate Setup

### Method 1: Let's Encrypt (Free, Recommended)

```bash
# Install Certbot
sudo apt install -y certbot

# Generate certificate
sudo certbot certonly --standalone -d yourdomain.com -d www.yourdomain.com -d mail.yourdomain.com

# Or using DNS challenge
sudo certbot certonly --dns-cloudflare -d yourdomain.com

# Verify certificate
sudo ls -la /etc/letsencrypt/live/yourdomain.com/

# Certificate location:
# - Certificate: /etc/letsencrypt/live/yourdomain.com/fullchain.pem
# - Private Key: /etc/letsencrypt/live/yourdomain.com/privkey.pem
```

### Method 2: Self-Signed Certificate (Testing Only)

```bash
# Generate self-signed certificate (valid for 365 days)
sudo openssl req -x509 -nodes -days 365 \
  -newkey rsa:2048 \
  -keyout /etc/ssl/private/server.key \
  -out /etc/ssl/certs/server.crt

# You'll be prompted for certificate info:
# Country Name: US
# State or Province: Your State
# Locality Name: Your City
# Organization Name: Your Company
# Common Name: yourdomain.com

# Set permissions
sudo chmod 644 /etc/ssl/certs/server.crt
sudo chmod 600 /etc/ssl/private/server.key
```

### Method 3: Commercial Certificate

1. **Purchase from**: DigiCert, Sectigo, GoDaddy, etc.
2. **Generate CSR**:
```bash
openssl req -new -newkey rsa:2048 -keyout domain.key -out domain.csr
```
3. **Submit CSR to provider**
4. **Receive certificate files**
5. **Install as shown below**

### Configure Certificate in Application

Update `backend/.env`:

```bash
HTTPS_ENABLED=true
CERT_PATH=/etc/letsencrypt/live/yourdomain.com/fullchain.pem
KEY_PATH=/etc/letsencrypt/live/yourdomain.com/privkey.pem
```

### Auto-Renew Let's Encrypt Certificate

```bash
# Edit crontab
sudo crontab -e

# Add this line to auto-renew at 2 AM daily:
0 2 * * * certbot renew --quiet && systemctl restart server-app

# Remove old certificates
sudo apt install -y certbot
sudo certbot renew
```

---

## Final Configuration

### Step 1: Update Application Configuration

Update `backend/.env` with all values:

```bash
# Core Settings
NODE_ENV=production
PORT=5000
FRONTEND_URL=https://yourdomain.com

# Database
DB_HOST=localhost
DB_PORT=3306
DB_USER=server_app_user
DB_PASSWORD=YOUR_STRONG_PASSWORD
DB_NAME=server_management

# Security
JWT_SECRET=YOUR_32_CHAR_SECRET_HERE
JWT_REFRESH_SECRET=YOUR_32_CHAR_SECRET_HERE  
SESSION_SECRET=YOUR_16_CHAR_SECRET_HERE
HTTPS_ENABLED=true

# SSL Certificates
CERT_PATH=/etc/letsencrypt/live/yourdomain.com/fullchain.pem
KEY_PATH=/etc/letsencrypt/live/yourdomain.com/privkey.pem

# Email
SMTP_HOST=localhost
SMTP_PORT=587
EMAIL_FROM=noreply@yourdomain.com

# CORS
ALLOWED_ORIGINS=https://yourdomain.com,https://www.yourdomain.com
```

### Step 2: Set File Permissions

```bash
# Set .env as read-only for security
sudo chmod 600 backend/.env

# Create application directory
sudo mkdir -p /opt/server-app
sudo cp -r . /opt/server-app/

# Set ownership
sudo chown -R serverapp:serverapp /opt/server-app

# Create non-root user to run app
sudo useradd -m -s /bin/false serverapp
```

### Step 3: Create Systemd Service File

Create `/etc/systemd/system/server-app.service`:

```ini
[Unit]
Description=Web Server Management Application
After=network.target mysql.service

[Service]
Type=simple
User=serverapp
WorkingDirectory=/opt/server-app/backend
ExecStart=/usr/bin/node src/server.js
Restart=always
RestartSec=10
StandardOutput=journal
StandardError=journal

# Environment variables
Environment="NODE_ENV=production"
Environment="PORT=5000"

[Install]
WantedBy=multi-user.target
```

Enable and start the service:

```bash
# Reload systemd
sudo systemctl daemon-reload

# Enable service to start on boot
sudo systemctl enable server-app

# Start the service
sudo systemctl start server-app

# Check status
sudo systemctl status server-app
```

### Step 4: Setup Reverse Proxy (Nginx)

```bash
# Install Nginx
sudo apt install -y nginx

# Create configuration
sudo nano /etc/nginx/sites-available/yourdomain.com
```

Add this configuration:

```nginx
server {
    listen 80;
    listen [::]:80;
    server_name yourdomain.com www.yourdomain.com;
    
    # Redirect HTTP to HTTPS
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name yourdomain.com www.yourdomain.com;

    # SSL Configuration
    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;

    # Frontend
    root /opt/server-app/frontend/build;
    index index.html;

    # Serve React static files
    location / {
        try_files $uri $uri/ /index.html;
    }

    # API proxy to backend
    location /api/ {
        proxy_pass http://localhost:5000/api/;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_cache_bypass $http_upgrade;
        proxy_request_buffering off;
    }

    # WebSocket support
    location /socket.io/ {
        proxy_pass http://localhost:5000/socket.io/;
        proxy_http_version 1.1;
        proxy_buffering off;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
    }
}
```

Enable and start Nginx:

```bash
# Create symbolic link
sudo ln -s /etc/nginx/sites-available/yourdomain.com /etc/nginx/sites-enabled/

# Test configuration
sudo nginx -t

# Enable Nginx
sudo systemctl enable nginx

# Start Nginx
sudo systemctl start nginx

# Check status
sudo systemctl status nginx
```

---

## Testing & Verification

### Step 1: Test Domain Access

```bash
# From your computer
curl https://yourdomain.com

# Should return HTML content (no SSL errors)

# Test API
curl https://yourdomain.com/api/health
# Should return: {"status":"OK"}
```

### Step 2: Test Email

```bash
# Test SMTP
telnet mail.yourdomain.com 587
# Should connect

# Send test email
echo "Test body" | sendmail user@yourdomain.com

# Check mail logs
sudo tail -f /var/log/mail.log
```

### Step 3: Test Email Account Login

Use any email client:
- **Outlook**, **Thunderbird**, **Apple Mail**

Connection settings:
```
IMAP Server: mail.yourdomain.com
IMAP Port: 993 (SSL)
SMTP Server: mail.yourdomain.com
SMTP Port: 587 (TLS)
Username: user@yourdomain.com
Password: (email account password)
```

### Step 4: Verify Security

```bash
# Check SSL certificate
echo | openssl s_client -servername yourdomain.com -connect yourdomain.com:443

# Should show:
# - Valid certificate
# - Issuer: Let's Encrypt

# Check security headers
curl -I https://yourdomain.com

# Should show:
# - Strict-Transport-Security
# - X-Frame-Options
# - Content-Security-Policy
# - X-Content-Type-Options
```

### Step 5: Test Application Features

1. **Login Test**:
   - Open https://yourdomain.com
   - Login with admin credentials
   - Verify dashboard loads

2. **DNS Management**:
   - Add test DNS record
   - Verify it resolves

3. **Email Management**:
   - Create test email account
   - Test login with email client
   - Send/receive test email

4. **Certificate Management**:
   - Add SSL certificate
   - Assign to domain

---

## Troubleshooting

### Issue: Domain not resolving

```bash
# Check DNS propagation
nslookup yourdomain.com

# Use Google DNS directly
nslookup yourdomain.com 8.8.8.8

# Check with online tools
# DNS Checker: dnschecker.org
# What's My DNS: whatsmydns.net
```

**Solution**: DNS can take 24-48 hours to propagate. Use your registrar's DNS manager to verify records are set correctly.

### Issue: SSL Certificate Error

```bash
# Check certificate validity
openssl x509 -in /etc/letsencrypt/live/yourdomain.com/fullchain.pem -noout -dates

# Renew certificate
sudo certbot renew --force-renewal

# Check certificate chain
openssl s_client -connect yourdomain.com:443 -showcerts
```

### Issue: Email not sending

```bash
# Check Postfix logs
sudo tail -f /var/log/mail.log

# Test SMTP connection
sudo telnet localhost 25

# Check email account exists
mysql -u server_app_user -p -e "SELECT * FROM email_accounts;"

# Verify mail directory permissions
sudo ls -la /var/mail/vhosts/yourdomain.com/
```

### Issue: High Port Requirements

If your ISP blocks standard ports:
- Use alternative SMTP ports (2587, 2525)
- Use alternative IMAP ports (9993)
- Contact ISP for port opening

### Issue: Backend Won't Start

```bash
# Check logs
sudo journalctl -u server-app -f

# Verify database connection
mysql -u server_app_user -p server_management

# Verify ports aren't in use
sudo lsof -i :5000
sudo lsof -i :80
sudo lsof -i :443

# Kill process if needed
sudo kill -9 PID
```

### Issue: Frontend Won't Load

```bash
# Check Nginx logs
sudo tail -f /var/log/nginx/error.log

# Verify React build exists
ls -la /opt/server-app/frontend/build

# Rebuild frontend if needed
cd /opt/server-app/frontend
npm run build
```

---

## Post-Installation Checklist

- [ ] Domain registered and DNS configured
- [ ] SSL certificate installed and valid
- [ ] Database created and initialized
- [ ] Backend running and accessible
- [ ] Frontend built and serving
- [ ] Email service (Postfix) running
- [ ] Mail accounts created and accessible
- [ ] Nginx reverse proxy configured
- [ ] Application accessible at https://yourdomain.com
- [ ] Security headers verified
- [ ] Admin account created and working
- [ ] Email account created and tested
- [ ] System service auto-start configured
- [ ] Log rotation configured
- [ ] Backup strategy implemented
- [ ] Firewall properly configured
- [ ] All sensitive files have correct permissions (600)

---

## Maintenance Tasks

### Daily
- Monitor application logs
- Check email queue

### Weekly
- Review failed login attempts
- Verify backups completed

### Monthly
- Update system packages
- Review storage usage

### Quarterly
- Security audit
- Backup test restoration
- Performance review

### Annually
- SSL certificate renewal
- Dependency updates
- Full system audit

---

## Support & Help

### Useful Commands

```bash
# View application logs
sudo journalctl -u server-app -f --lines=50

# View web server logs
sudo tail -f /var/log/nginx/error.log

# View email logs
sudo tail -f /var/log/mail.log

# Restart services
sudo systemctl restart server-app
sudo systemctl restart nginx
sudo systemctl restart postfix

# Check service status
sudo systemctl status server-app

# View active connections
sudo netstat -tulpn | grep LISTEN
```

### Documentation References

- [SECURITY.md](./backend/SECURITY.md) - Security details
- [API.md](./backend/API.md) - API documentation
- [USER_GUIDE.md](./USER_GUIDE.md) - Application usage
- [SECURITY_FEATURES.md](./SECURITY_FEATURES.md) - Security overview

---

## Success! 🎉

Your Web Server Management Application is now fully installed, configured, and running with:

✅ Domain fully operational
✅ SSL certificate active
✅ Email service running
✅ Mail accounts created
✅ Application accessible at https://yourdomain.com
✅ Secure from production standpoint

**Next Steps**:
1. Create additional mail accounts as needed
2. Add websites through the admin panel
3. Configure DNS zones
4. Upload SSL certificates
5. Setup automated backups

---

**Version**: 1.0  
**Last Updated**: 2026  
**Support**: See documentation files
