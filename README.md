# Server Manager Pro - Professional Web Server Management Application

A comprehensive, modern web-based server management application for Linux systems. Manage DNS, websites, SSL certificates, email accounts, and more from a single intuitive interface.

![Version](https://img.shields.io/badge/version-1.0.0-blue)
![License](https://img.shields.io/badge/license-MIT-green)
![Node](https://img.shields.io/badge/node-18.x-green)
![React](https://img.shields.io/badge/react-18.x-blue)

## Features

### 🚀 One-Click Installation
- Automated setup for Ubuntu, Debian, and CentOS
- Minimal configuration required
- Includes all dependencies (Node.js, MySQL, OpenLiteSpeed, Mail Services)

### 📡 DNS Management
- Create and manage DNS zones
- Full DNS record management (A, AAAA, CNAME, MX, TXT, SRV, NS)
- Real-time record editing
- TTL configuration

### 🌐 Website Management
- Simple website creation and configuration
- Virtual host management
- PHP version selection
- Website status monitoring
- Document root customization

### 🔒 SSL Certificate Management
- One-click Let's Encrypt integration
- Automatic certificate renewal
- Support for multiple domains and subdomains
- SSL status monitoring
- Expiry notifications

### 📧 Email Management
- Create and manage email accounts
- Postfix and Dovecot integration
- Mailbox quota management
- IMAP/POP3 access
- Web-based mail client support

### ☁️ OpenLiteSpeed Integration
- Service management (start, stop, restart)
- Virtual host creation and configuration
- Performance monitoring
- One-click installation
- Web-based admin panel access

### 📊 Dashboard & Monitoring
- Real-time server metrics (CPU, Memory, Disk)
- Service status overview
- System information display
- Load average monitoring
- Uptime tracking

### 👥 User Management
- Role-based access control (Admin, User)
- User authentication with JWT
- Password management
- User profile management

### 🔐 Security Features
- HTTPS support
- JWT token authentication
- Rate limiting on API endpoints
- SQL injection prevention
- XSS protection
- Audit logging

## Technology Stack

### Backend
- **Framework:** Node.js with Express.js
- **Database:** MySQL/MariaDB with Sequelize ORM
- **Authentication:** JWT (JSON Web Tokens)
- **Security:** bcryptjs, helmet, cors
- **Real-time:** Socket.io for live updates
- **Monitoring:** Winston for logging

### Frontend
- **Framework:** React 18
- **UI Library:** Ant Design (antd)
- **HTTP Client:** Axios
- **Real-time:** Socket.io client
- **Charts:** Recharts
- **Routing:** React Router v6

### DevOps & Infrastructure
- **Web Server:** OpenLiteSpeed
- **Mail Server:** Postfix + Dovecot
- **Process Manager:** Systemd
- **Container Ready:** Can be dockerized

## System Requirements

### Minimum
- **OS:** Ubuntu 20.04+, Debian 10+, or CentOS 8+
- **RAM:** 2GB
- **Disk:** 10GB
- **CPU:** 2 cores

### Recommended
- **OS:** Ubuntu 22.04 LTS
- **RAM:** 4GB
- **Disk:** 50GB (SSD)
- **CPU:** 4 cores
- **Network:** 100Mbps connection

## Quick Start

### Automated Installation (Recommended)

```bash
sudo bash installer/install.sh
```

### Manual Installation

1. **Install dependencies:**
```bash
cd backend && npm install
cd ../frontend && npm install
```

2. **Setup database:**
```bash
mysql -u root -p < database/schema.sql
```

3. **Configure environment:**
```bash
cp backend/.env.example backend/.env
# Edit backend/.env with your configuration
```

4. **Run database migrations:**
```bash
npm run migrate --prefix backend
```

5. **Start the application:**

Backend (Terminal 1):
```bash
npm start --prefix backend
```

Frontend (Terminal 2):
```bash
npm start --prefix frontend
```

6. **Access the application:**
- Frontend: http://localhost:3000
- API: http://localhost:5000
- Default login: admin@example.com / admin@12345

## Project Structure

```
server app/
├── backend/               # Node.js/Express backend
│   ├── src/
│   │   ├── server.js     # Main server file
│   │   ├── routes/       # API endpoints
│   │   ├── models/       # Database models
│   │   ├── controllers/  # Route handlers
│   │   ├── middleware/   # Custom middleware
│   │   ├── services/     # Business logic
│   │   ├── config/       # Configuration
│   │   ├── utils/        # Utility functions
│   │   └── database/     # Database setup
│   ├── package.json
│   ├── .env.example
│   └── README.md
│
├── frontend/              # React frontend
│   ├── public/           # Static files
│   ├── src/
│   │   ├── components/   # React components
│   │   ├── pages/        # Page components
│   │   ├── services/     # API and socket services
│   │   ├── styles/       # CSS styles
│   │   ├── utils/        # Utilities
│   │   ├── App.jsx
│   │   └── index.jsx
│   └── package.json
│
├── database/             # Database schema
│   └── schema.sql
│
├── installer/            # Installation scripts
│   ├── install.sh       # Main installation
│   └── update.sh        # Update script
│
├── docs/                 # Documentation
│   ├── INSTALLATION.md
│   ├── USER_GUIDE.md
│   ├── API.md
│   └── ARCHITECTURE.md
│
└── README.md
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### DNS Management
- `GET /api/dns/zones` - List all zones
- `POST /api/dns/zones` - Create zone
- `POST /api/dns/records` - Add DNS record
- `PUT /api/dns/records/:id` - Update record
- `DELETE /api/dns/records/:id` - Delete record

### Website Management
- `GET /api/website` - List websites
- `POST /api/website` - Create website
- `PUT /api/website/:id` - Update website
- `DELETE /api/website/:id` - Delete website

### SSL Management
- `GET /api/ssl/certificates` - List certificates
- `POST /api/ssl/certificates` - Request certificate
- `POST /api/ssl/certificates/:id/renew` - Renew certificate

### Email Management
- `GET /api/email` - List email accounts
- `POST /api/email` - Create email account
- `PUT /api/email/:id` - Update account
- `DELETE /api/email/:id` - Delete account

### OpenLiteSpeed
- `GET /api/openlitespeed/status` - Get service status
- `POST /api/openlitespeed/start` - Start service
- `POST /api/openlitespeed/stop` - Stop service
- `POST /api/openlitespeed/restart` - Restart service
- `GET /api/openlitespeed/virtual-hosts` - List virtual hosts
- `POST /api/openlitespeed/virtual-hosts` - Create virtual host

### Server Monitoring
- `GET /api/server/stats` - Get system statistics
- `GET /api/server/services` - Get service status
- `GET /api/server/info` - Get system information

### User Management
- `GET /api/user/profile` - Get user profile
- `PUT /api/user/profile` - Update profile
- `POST /api/user/change-password` - Change password

## Configuration

### Backend (.env)
```env
NODE_ENV=production
PORT=5000
FRONTEND_URL=http://localhost:3000

# Database
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=server_management

# JWT
JWT_SECRET=your-secret-key

# Other services
OLS_ADMIN_PORT=7080
MAIL_HOST=localhost
```

### Frontend (.env)
```env
REACT_APP_API_URL=http://localhost:5000/api
```

## Service Management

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

## Security Considerations

1. **Change default admin password** on first login
2. **Use HTTPS** for production deployments
3. **Configure firewall** to allow only necessary ports
4. **Regular backups** of database and files
5. **Keep system updated** with latest patches
6. **Monitor logs** for suspicious activities
7. **Use strong passwords** for all accounts

## Roadmap

- [ ] Docker support
- [ ] Kubernetes deployment
- [ ] Advanced analytics dashboard
- [ ] Automated backups
- [ ] Database management
- [ ] FTP/SFTP management
- [ ] Mobile application
- [ ] Advanced security policies
- [ ] Multi-server management
- [ ] API versioning

## Contributing

We welcome contributions! Please see [CONTRIBUTING.md](docs/CONTRIBUTING.md) for guidelines.

## License

This project is licensed under the MIT License - see [LICENSE](LICENSE) file for details.

## Support

For issues, feature requests, or questions:
- 📧 Email: support@servermanagerpro.com
- 🐛 Issues: [GitHub Issues](https://github.com/yourorg/server-manager/issues)
- 📚 Documentation: [docs/](docs/)

## Changelog

See [CHANGELOG.md](docs/CHANGELOG.md) for version history and updates.

## Acknowledgments

- OpenLiteSpeed team for excellent web server
- Ant Design team for beautiful UI components
- Let's Encrypt for free SSL certificates
- All contributors and community members

---

**Server Manager Pro** - Making server management simple, secure, and efficient.
