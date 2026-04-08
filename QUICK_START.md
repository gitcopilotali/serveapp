# ⚡ Quick Start Guide (30 Minutes)

## Fastest Way to Get Running

For users who want to get the application running quickly, follow this condensed guide.

### Prerequisites (5 minutes)

```bash
# Ubuntu/Debian
sudo apt update && sudo apt install -y nodejs npm mysql-server git postfix

# Verify installations
node --version  # Should be v18+
npm --version   # Should be 9+
mysql --version # Should be 8+
```

### Database Setup (3 minutes)

```bash
# Secure MySQL
sudo mysql_secure_installation

# Create database
sudo mysql -u root -p << EOF
CREATE DATABASE server_management;
CREATE USER 'app_user'@'localhost' IDENTIFIED BY 'secure_password_123';
GRANT ALL PRIVILEGES ON server_management.* TO 'app_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;
EOF

# Import schema
cd backend
mysql -u app_user -p server_management < src/database/schema.sql
```

### Deploy Application (10 minutes)

```bash
# Backend setup
cd backend
npm install
cp .env.security .env

# Edit .env with your values
nano .env

# Start backend
npm start
# Should show: 🔒 Server running securely on port 5000
```

**In another terminal:**

```bash
# Frontend setup  
cd frontend
npm install
npm run build

# Serve frontend
npm install -g serve
serve -s build -l 3000
```

### Domain Configuration (10 minutes)

1. **Buy domain** from Godaddy, Namecheap, etc.

2. **Point to server** - In domain registrar DNS settings:
```
A Record: yourdomain.com → YOUR_SERVER_IP
A Record: www → YOUR_SERVER_IP  
A Record: mail → YOUR_SERVER_IP
MX Record: (root) → mail.yourdomain.com
```

3. **Verify DNS** (wait 5-10 minutes):
```bash
nslookup yourdomain.com
```

### Email Setup (3 minutes)

```bash
# Start email services
sudo systemctl start postfix
sudo systemctl start dovecot
sudo systemctl enable postfix
sudo systemctl enable dovecot

# Create test mail account via app:
# 1. Login at http://localhost:3000
# 2. Go to Email Management
# 3. Add email: admin@yourdomain.com
```

### Go Live (Final Step)

```bash
# Get SSL certificate
sudo apt install -y certbot
sudo certbot certonly --standalone -d yourdomain.com

# Update .env
HTTPS_ENABLED=true
CERT_PATH=/etc/letsencrypt/live/yourdomain.com/fullchain.pem
KEY_PATH=/etc/letsencrypt/live/yourdomain.com/privkey.pem

# Restart backend
npm start
```

Access at: **https://yourdomain.com**

---

## Commands Cheat Sheet

```bash
# Start services
npm start                    # Backend
npm run dev                  # Backend (dev mode)
serve -s build -l 3000      # Frontend

# View logs
tail -f /var/log/mail.log   # Email
journalctl -u server-app -f # Application

# Database
mysql -u app_user -p server_management

# Services
sudo systemctl start/stop/restart server-app
sudo systemctl start/stop/restart postfix
sudo systemctl start/stop/restart dovecot
```

---

## Default Credentials & Ports

| Service | Address | User | Password |
|---------|---------|------|----------|
| Application | http://localhost:3000 | admin@yourdomain.com | (set during setup) |
| Backend API | http://localhost:5000 | - | - |
| MySQL | localhost:3306 | app_user | (set during setup) |
| Mail IMAP | localhost:993 | user@yourdomain.com | (create in app) |
| Mail SMTP | localhost:587 | user@yourdomain.com | (create in app) |

---

## Troubleshooting

| Problem | Solution |
|---------|----------|
| Port already in use | `lsof -i :3000` then `kill -9 PID` |
| Database connection fails | `mysql -u app_user -p` and check credentials |
| Email not sending | `sudo systemctl restart postfix` |
| Domain not resolving | Wait 24hrs or check DNS settings |
| SSL certificate error | Run `sudo certbot renew --force-renewal` |

---

See [INSTALLATION_GUIDE.md](INSTALLATION_GUIDE.md) for detailed setup instructions.
