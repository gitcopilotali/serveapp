# Architecture

## Server Manager Pro - System Architecture

### High-Level Overview

```
┌─────────────────────────────────────────┐
│        Client (Web Browser)             │
│         React Application               │
│    (http://localhost:3000)              │
└────────────────┬────────────────────────┘
                 │ HTTPS/HTTP
                 ▼
┌─────────────────────────────────────────┐
│      API Gateway / Load Balancer        │
│         (Optional in production)        │
└────────────────┬────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────┐
│     Backend API Server                  │
│    (Node.js + Express)                  │
│   (http://localhost:5000)               │
│                                         │
│  ┌───────────────────────────────────┐ │
│  │  Routes & Controllers             │ │
│  │  - Authentication                 │ │
│  │  - DNS Management                 │ │
│  │  - Website Management             │ │
│  │  - SSL Management                 │ │
│  │  - Email Management               │ │
│  │  - Server Monitoring              │ │
│  └───────────────────────────────────┘ │
│                                         │
│  ┌───────────────────────────────────┐ │
│  │  Business Logic (Services)        │ │
│  │  - OpenLiteSpeed Service          │ │
│  │  - SSL Service                    │ │
│  │  - Email Service                  │ │
│  │  - Server Stats Service           │ │
│  └───────────────────────────────────┘ │
│                                         │
│  ┌───────────────────────────────────┐ │
│  │  Middleware                       │ │
│  │  - Authentication                 │ │
│  │  - Rate Limiting                  │ │
│  │  - Logging                        │ │
│  │  - Error Handling                 │ │
│  └───────────────────────────────────┘ │
└────────────────┬────────────────────────┘
                 │
    ┌────────────┴────────────┬──────────────┐
    ▼                         ▼              ▼
┌─────────────────┐  ┌──────────────────┐  ┌──────────────────┐
│ MySQL Database  │  │   OpenLiteSpeed  │  │  Email Services  │
│                 │  │  Web Server      │  │  - Postfix       │
│ - Users         │  │                  │  │  - Dovecot       │
│ - DNS Records   │  │ Configuration    │  │                  │
│ - Websites      │  │ Virtual Hosts    │  │ Mail Accounts    │
│ - SSL Certs     │  │ Performance      │  │ Queue & Delivery │
│ - Email Acc     │  │ Monitoring       │  │                  │
└─────────────────┘  └──────────────────┘  └──────────────────┘
```

### Component Architecture

#### Frontend (React Application)

```
App.jsx (Root Component)
├── Sidebar (Navigation)
├── Routes
│   ├── Login Page
│   │   ├── Registration Form
│   │   └── Login Form
│   ├── Dashboard
│   │   ├── System Stats
│   │   ├── Service Status
│   │   └── System Info
│   ├── DNS Management
│   │   ├── Zone List
│   │   ├── Record Management
│   │   └── Record Editor
│   ├── Website Management
│   │   ├── Website List
│   │   └── Website Editor
│   ├── SSL Management
│   │   ├── Certificate List
│   │   └── Certificate Editor
│   ├── Email Management
│   │   ├── Account List
│   │   └── Account Editor
│   ├── OpenLiteSpeed
│   │   ├── Service Control
│   │   └── Virtual Host List
│   └── Profile
│       ├── User Info
│       └── Password Change
└── Services
    ├── API Service (axios)
    ├── Socket Service (socket.io)
    └── Authentication
```

#### Backend (Node.js/Express)

```
server.js (Entry Point)
├── Middleware Stack
│   ├── CORS
│   ├── Helmet (Security)
│   ├── Rate Limiting
│   ├── Body Parser
│   └── Logging
├── Routes
│   ├── /auth
│   │   ├── POST /register
│   │   └── POST /login
│   ├── /dns
│   │   ├── GET /zones
│   │   ├── POST /zones
│   │   ├── POST /records
│   │   ├── PUT /records/:id
│   │   └── DELETE /records/:id
│   ├── /website
│   │   ├── GET /
│   │   ├── POST /
│   │   ├── PUT /:id
│   │   └── DELETE /:id
│   ├── /ssl
│   │   ├── GET /certificates
│   │   ├── POST /certificates
│   │   └── POST /certificates/:id/renew
│   ├── /email
│   │   ├── GET /
│   │   ├── POST /
│   │   ├── PUT /:id
│   │   └── DELETE /:id
│   ├── /openlitespeed
│   │   ├── GET /status
│   │   ├── POST /start
│   │   ├── POST /stop
│   │   ├── POST /restart
│   │   ├── GET /virtual-hosts
│   │   └── POST /virtual-hosts
│   ├── /server
│   │   ├── GET /stats
│   │   ├── GET /services
│   │   └── GET /info
│   └── /user
│       ├── GET /profile
│       ├── PUT /profile
│       └── POST /change-password
├── Controllers
│   ├── authController
│   ├── dnsController
│   ├── websiteController
│   ├── sslController
│   ├── emailController
│   ├── openlitespeedController
│   ├── serverController
│   └── userController
├── Models (Sequelize ORM)
│   ├── User
│   ├── DNSZone
│   ├── DNSRecord
│   ├── SSLCertificate
│   ├── Website
│   ├── EmailAccount
│   └── AuditLog
├── Services
│   ├── OpenLiteSpeedService
│   ├── SSLService
│   ├── EmailService
│   └── ServerStatsService
└── Middleware
    ├── authMiddleware (JWT)
    ├── errorHandler
    └── logger
```

### Data Flow

#### Authentication Flow

```
1. User enters credentials
2. Frontend sends POST /auth/login
3. Backend validates credentials
4. Backend generates JWT token
5. Token sent to frontend
6. Frontend stores token in localStorage
7. Token included in all subsequent requests
```

#### DNS Management Flow

```
1. User clicks "Create Zone"
2. Modal opens with form
3. Form submitted to POST /dns/zones
4. Backend validates input
5. Record inserted into MySQL
6. Frontend receives confirmation
7. Zone list refreshed via GET /dns/zones
8. UI updates with new zone
```

#### SSL Certificate Flow

```
1. User requests certificate
2. Application receives domain info
3. Backend contacts Let's Encrypt ACME
4. Validation process begins
5. Certificate issued upon validation
6. Certificate stored in database
7. Configuration updated in OpenLiteSpeed
8. SSL status updated in dashboard
9. Automatic renewal scheduled (cron job)
```

### Data Models

#### User Model
```javascript
{
  id: Integer,
  email: String (unique),
  password: String (hashed),
  firstName: String,
  lastName: String,
  role: Enum('admin', 'user'),
  isActive: Boolean,
  createdAt: DateTime,
  updatedAt: DateTime
}
```

#### DNSZone Model
```javascript
{
  id: Integer,
  domain: String,
  nameserver1: String,
  nameserver2: String,
  userId: ForeignKey,
  createdAt: DateTime,
  updatedAt: DateTime,
  DNSRecords: Array (relation)
}
```

#### DNSRecord Model
```javascript
{
  id: Integer,
  zoneId: ForeignKey,
  name: String,
  type: Enum(A, AAAA, CNAME, MX, TXT, SRV, NS),
  value: Text,
  ttl: Integer,
  priority: Integer,
  createdAt: DateTime,
  updatedAt: DateTime
}
```

### Security Architecture

```
┌─────────────────────────────────────────┐
│       Network Security                  │
│  - HTTPS/TLS encryption                 │
│  - CORS configuration                   │
│  - Rate limiting (100 req/15min)        │
└─────────────────────────────────────────┘
                   ▼
┌─────────────────────────────────────────┐
│   Application Security                  │
│  - JWT authentication                   │
│  - Password hashing (bcryptjs)          │
│  - Input validation (Joi)               │
│  - SQL injection prevention (ORM)       │
│  - XSS protection (Helmet)              │
│  - CSRF tokens (recommend for forms)    │
└─────────────────────────────────────────┘
                   ▼
┌─────────────────────────────────────────┐
│   Data Security                         │
│  - Database encryption at rest          │
│  - Secure password storage              │
│  - Audit logging                        │
│  - Data isolation per user              │
└─────────────────────────────────────────┘
```

### Deployment Architecture

#### Single Server
```
┌──────────────────────────────────┐
│        Linux Server              │
│                                  │
│  ┌────────────────────────────┐ │
│  │  systemd service           │ │
│  │  Node.js Backend (port 5000)│ │
│  └────────────────────────────┘ │
│                                  │
│  ┌────────────────────────────┐ │
│  │  React Frontend (port 3000) │ │
│  │  (or served from backend)   │ │
│  └────────────────────────────┘ │
│                                  │
│  ┌────────────────────────────┐ │
│  │  OpenLiteSpeed (port 8088) │ │
│  │  Virtual Hosts             │ │
│  └────────────────────────────┘ │
│                                  │
│  ┌────────────────────────────┐ │
│  │  MySQL Database (port 3306)│ │
│  └────────────────────────────┘ │
│                                  │
│  ┌────────────────────────────┐ │
│  │  Postfix + Dovecot         │ │
│  │  Email Services            │ │
│  └────────────────────────────┘ │
│                                  │
└──────────────────────────────────┘
```

#### Multi-Server (Future)
```
Load Balancer (Port 443/80)
    │
    ├─── API Server 1 (Backend)
    ├─── API Server 2 (Backend)
    └─── API Server 3 (Backend)
         │
         └─── MySQL Database (Replicated)
```

### Performance Considerations

- **Caching:** Redis for session storage (future enhancement)
- **Optimization:** Database indexing on frequently queried fields
- **Async Operations:** Email, SSL renewal via job queue
- **Real-time Updates:** WebSocket via Socket.io
- **Monitoring:** Winston logging with rotation

---

For more information, see [API Documentation](API.md) and [Installation Guide](INSTALLATION.md).
