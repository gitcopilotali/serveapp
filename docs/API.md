# API Documentation

## Server Manager Pro - API Reference

### Base URL
```
http://your-server:5000/api
```

### Authentication
All endpoints except `/auth/*` require authentication via JWT token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

## Response Format

### Success Response
```json
{
  "data": {...},
  "status": 200
}
```

### Error Response
```json
{
  "error": "Error message",
  "status": 400
}
```

---

## Authentication Endpoints

### Register
Create a new user account.

**Request:**
```
POST /auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123",
  "firstName": "John",
  "lastName": "Doe"
}
```

**Response:**
```json
{
  "message": "User registered successfully",
  "status": 201
}
```

### Login
Authenticate and receive JWT token.

**Request:**
```
POST /auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "role": "user"
  }
}
```

---

## DNS Management Endpoints

### List All DNS Zones
Retrieve all DNS zones for the authenticated user.

**Request:**
```
GET /dns/zones
```

**Response:**
```json
[
  {
    "id": 1,
    "domain": "example.com",
    "nameserver1": "ns1.example.com",
    "nameserver2": "ns2.example.com",
    "userId": 1,
    "createdAt": "2024-01-15T10:30:00Z",
    "DNSRecords": [...]
  }
]
```

### Create DNS Zone
Create a new DNS zone.

**Request:**
```
POST /dns/zones
Content-Type: application/json

{
  "domain": "example.com",
  "nameserver1": "ns1.example.com",
  "nameserver2": "ns2.example.com"
}
```

**Response:**
```json
{
  "id": 1,
  "domain": "example.com",
  "nameserver1": "ns1.example.com",
  "nameserver2": "ns2.example.com"
}
```

### Add DNS Record
Add a new DNS record to a zone.

**Request:**
```
POST /dns/records
Content-Type: application/json

{
  "zoneId": 1,
  "name": "www",
  "type": "A",
  "value": "192.168.1.1",
  "ttl": 3600
}
```

**Response:**
```json
{
  "id": 5,
  "zoneId": 1,
  "name": "www",
  "type": "A",
  "value": "192.168.1.1",
  "ttl": 3600
}
```

### Update DNS Record
Update an existing DNS record.

**Request:**
```
PUT /dns/records/:id
Content-Type: application/json

{
  "value": "192.168.1.2",
  "ttl": 7200
}
```

**Response:**
```json
{
  "id": 5,
  "zoneId": 1,
  "name": "www",
  "type": "A",
  "value": "192.168.1.2",
  "ttl": 7200
}
```

### Delete DNS Record
Delete a DNS record.

**Request:**
```
DELETE /dns/records/:id
```

**Response:**
```json
{
  "message": "Record deleted successfully"
}
```

---

## Website Management Endpoints

### List Websites
Get all websites for authenticated user.

**Request:**
```
GET /website
```

**Response:**
```json
[
  {
    "id": 1,
    "domain": "example.com",
    "documentRoot": "/home/user/public_html",
    "phpVersion": "7.4",
    "sslEnabled": true,
    "status": "active"
  }
]
```

### Create Website
Create a new website.

**Request:**
```
POST /website
Content-Type: application/json

{
  "domain": "example.com",
  "documentRoot": "/home/user/public_html",
  "phpVersion": "7.4",
  "sslEnabled": true
}
```

### Update Website
Update website configuration.

**Request:**
```
PUT /website/:id
Content-Type: application/json

{
  "status": "inactive"
}
```

### Delete Website
Delete a website.

**Request:**
```
DELETE /website/:id
```

---

## SSL Certificate Endpoints

### List Certificates
Get all SSL certificates.

**Request:**
```
GET /ssl/certificates
```

**Response:**
```json
[
  {
    "id": 1,
    "domain": "example.com",
    "subdomains": "www,mail",
    "status": "active",
    "expiryDate": "2025-01-15T10:30:00Z"
  }
]
```

### Request Certificate
Request a new SSL certificate.

**Request:**
```
POST /ssl/certificates
Content-Type: application/json

{
  "domain": "example.com",
  "subdomains": "www,mail"
}
```

### Renew Certificate
Renew an existing certificate.

**Request:**
```
POST /ssl/certificates/:id/renew
```

---

## Email Management Endpoints

### List Email Accounts
Get all email accounts.

**Request:**
```
GET /email
```

### Create Email Account
Create a new email account.

**Request:**
```
POST /email
Content-Type: application/json

{
  "email": "user@example.com",
  "domain": "example.com",
  "password": "password123",
  "quota": 1
}
```

### Update Email Account
Update email account settings.

**Request:**
```
PUT /email/:id
Content-Type: application/json

{
  "quota": 2
}
```

### Delete Email Account
Delete an email account.

**Request:**
```
DELETE /email/:id
```

---

## OpenLiteSpeed Endpoints

### Get Service Status
Get OpenLiteSpeed service status.

**Request:**
```
GET /openlitespeed/status
```

**Response:**
```json
{
  "isRunning": true,
  "status": "active"
}
```

### Start Service
Start OpenLiteSpeed.

**Request:**
```
POST /openlitespeed/start
```

### Stop Service
Stop OpenLiteSpeed.

**Request:**
```
POST /openlitespeed/stop
```

### Restart Service
Restart OpenLiteSpeed.

**Request:**
```
POST /openlitespeed/restart
```

### List Virtual Hosts
Get all virtual hosts.

**Request:**
```
GET /openlitespeed/virtual-hosts
```

### Create Virtual Host
Create a new virtual host.

**Request:**
```
POST /openlitespeed/virtual-hosts
Content-Type: application/json

{
  "name": "mysite",
  "domain": "example.com",
  "documentRoot": "/home/user/public_html",
  "enableSSL": true
}
```

---

## Server Monitoring Endpoints

### Get System Statistics
Get CPU, memory, and disk usage.

**Request:**
```
GET /server/stats
```

**Response:**
```json
{
  "cpu": 23.5,
  "memory": {
    "total": 4294967296,
    "used": 2147483648,
    "percentage": 50
  },
  "disk": {
    "total": 53687091200,
    "used": 26843545600,
    "available": 26843545600,
    "percentage": 50
  },
  "uptime": "2 days, 3 hours",
  "loadAverage": {
    "one": 1.2,
    "five": 1.5,
    "fifteen": 1.3
  }
}
```

### Get Services Status
Get status of all services.

**Request:**
```
GET /server/services
```

**Response:**
```json
{
  "openlitespeed": "running",
  "mysql": "running",
  "postfix": "running",
  "dovecot": "running"
}
```

### Get System Information
Get OS and system details.

**Request:**
```
GET /server/info
```

**Response:**
```json
{
  "os": "Ubuntu 22.04 LTS",
  "hostname": "server1",
  "kernel": "5.15.0-1234-aws"
}
```

---

## User Profile Endpoints

### Get User Profile
Get authenticated user's profile.

**Request:**
```
GET /user/profile
```

### Update Profile
Update user profile information.

**Request:**
```
PUT /user/profile
Content-Type: application/json

{
  "firstName": "John",
  "lastName": "Smith"
}
```

### Change Password
Change user password.

**Request:**
```
POST /user/change-password
Content-Type: application/json

{
  "oldPassword": "old123",
  "newPassword": "new123"
}
```

---

## Error Codes

| Code | Message | Description |
|------|---------|-------------|
| 400 | Bad Request | Invalid request parameters |
| 401 | Unauthorized | Missing or invalid authentication token |
| 404 | Not Found | Resource not found |
| 409 | Conflict | Resource already exists |
| 500 | Server Error | Internal server error |

---

## Rate Limiting

API endpoints are rate limited to 100 requests per 15 minutes per IP address.

## WebSocket Events

Real-time updates via Socket.io:

```javascript
socket.on('connect', () => console.log('Connected'));
socket.on('server-update', (data) => console.log(data));
socket.on('service-status', (data) => console.log(data));
```

For more information, see the [Architecture Documentation](ARCHITECTURE.md).
