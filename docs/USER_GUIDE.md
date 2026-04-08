# User Guide

## Server Manager Pro

### Table of Contents
1. [Dashboard](#dashboard)
2. [DNS Management](#dns-management)
3. [Website Management](#website-management)
4. [SSL Certificates](#ssl-certificates)
5. [Email Accounts](#email-accounts)
6. [OpenLiteSpeed](#openlitespeed)
7. [User Profile](#user-profile)

## Dashboard

The dashboard is your central hub for server management. It displays:

- **System Metrics:**
  - CPU Usage
  - Memory Usage
  - Disk Usage
  - System Uptime

- **Service Status:**
  - OpenLiteSpeed
  - MySQL
  - Postfix
  - Dovecot

- **System Information:**
  - Operating System
  - Hostname
  - Kernel Version
  - Load Average

The dashboard auto-refreshes every 10 seconds.

## DNS Management

### Creating a DNS Zone

1. Click **"Create Zone"** button
2. Enter domain name (e.g., `example.com`)
3. Specify nameservers
4. Click **"Submit"**

### Adding DNS Records

1. Select a DNS zone
2. Click **"Add Record"** button
3. Fill in record details:
   - **Name:** Subdomain (e.g., `www`)
   - **Type:** Record type (A, AAAA, CNAME, MX, TXT, SRV, NS)
   - **Value:** Record value (IP address, domain, IP address, etc.)
   - **TTL:** Time To Live (default: 3600 seconds)
4. Click **"Submit"**

### Supported Record Types

- **A:** Maps domain to IPv4 address
- **AAAA:** Maps domain to IPv6 address
- **CNAME:** Alias for another domain
- **MX:** Mail server records
- **TXT:** Text records (SPF, DKIM, DMARC)
- **SRV:** Service records
- **NS:** Nameserver records

## Website Management

### Adding a Website

1. Click **"Create Website"** button
2. Enter website details:
   - **Domain:** Your domain name
   - **Document Root:** Path to public files (e.g., `/home/user/public_html`)
   - **PHP Version:** (optional) PHP version to use
   - **Enable SSL:** Check to enable SSL
3. Click **"Submit"**

### Managing Websites

- **View:** All websites are listed with their status
- **Update:** Click on a website to modify settings
- **Delete:** Click "Delete" to remove a website

## SSL Certificates

### Requesting SSL Certificate

1. Click **"Request Certificate"** button
2. Enter details:
   - **Primary Domain:** Main domain name
   - **Subdomains:** Additional domains/subdomains (comma-separated, optional)
3. Click **"Submit"**

The application will automatically:
- Request certificate from Let's Encrypt
- Validate domain ownership
- Install certificate
- Configure renewal

### Certificate Status

- **Pending:** Waiting for Let's Encrypt validation
- **Active:** Certificate is installed and valid
- **Renewing:** Certificate renewal in progress
- **Expired:** Certificate has expired
- **Failed:** Certificate request failed

### Manual Renewal

1. Find certificate in list
2. Click **"Renew"** button
3. Receive renewal confirmation

Certificates are automatically renewed 30 days before expiry.

## Email Accounts

### Creating Email Account

1. Click **"Create Email Account"** button
2. Enter account details:
   - **Email:** Full email address (e.g., `user@example.com`)
   - **Domain:** Domain name
   - **Password:** Strong password (min. 8 characters)
   - **Quota:** Storage limit in GB
3. Click **"Submit"**

### Email Quota

- Manage storage per account
- Default quota: 1GB
- Adjustable per account

### Accessing Email

Email can be accessed via:
- **IMAP:** `your-server:993`
- **POP3:** `your-server:995`
- **Webmail:** (if configured)

## OpenLiteSpeed

### Service Management

**Start Service:**
1. Click **"Start"** button in OpenLiteSpeed panel
2. Service will start in ~30 seconds

**Stop Service:**
1. Click **"Stop"** button
2. Confirm action
3. Service will stop immediately

**Restart Service:**
1. Click **"Restart"** button
2. All connections will be reset

### Creating Virtual Host

1. Click **"Create Virtual Host"** button
2. Enter details:
   - **Virtual Host Name:** Internal name (e.g., `mysite`)
   - **Domain:** Domain name
   - **Document Root:** Path to files
   - **Enable SSL:** Check to enable HTTPS
3. Click **"Submit"**

**Note:** Virtual hosts require active OpenLiteSpeed service.

### Performance Monitoring

- Real-time status updates
- Connection statistics
- Request metrics
- Cache statistics

## User Profile

### Update Profile

1. Click your user icon (top right)
2. Select **"Profile"**
3. Update:
   - First Name
   - Last Name
4. Click **"Update Profile"**

### Change Password

1. Go to Profile
2. Click **"Change Password"** tab
3. Enter:
   - Current password
   - New password
   - Confirm new password
4. Click **"Change Password"**

**Password Requirements:**
- Minimum 8 characters
- Mix of uppercase and lowercase
- Include numbers and special characters

## Common Tasks

### Deploy New Website

1. Create DNS zone and records
2. Create website entry
3. Request SSL certificate
4. Create virtual host in OpenLiteSpeed
5. Set DNS nameservers

### Setup Email Domain

1. Create email accounts
2. Add MX records to DNS
3. Add SPF and DKIM records (recommended)
4. Configure email client with IMAP/POP3 settings

### Migrate Website

1. Copy website files to document root
2. Create website entry in application
3. Update DNS records
4. Request SSL certificate
5. Configure virtual host

## Tips & Best Practices

1. **Backup regularly:** Database and file backups
2. **Monitor resources:** Check system metrics regularly
3. **Update promptly:** Keep system and applications updated
4. **Strong passwords:** Use complex passwords for all accounts
5. **Plan DNS changes:** Update TTL before major changes
6. **SSL expiry:** Monitor certificate expiration dates
7. **Email security:** Configure SPF, DKIM, DMARC records

## Troubleshooting

### Website Not Loading
- Check DNS records are propagated
- Verify website files in document root
- Check OpenLiteSpeed is running
- Review OpenLiteSpeed error logs

### Email Not Received
- Verify MX records are correct
- Check SPF records
- Ensure Postfix service is running
- Check firewall rules (port 25, 587)

### SSL Certificate Issues
- Ensure domain is publicly accessible
- Check certificate domain matches website domain
- Verify DNS is pointing to correct IP

For more help, check system logs or contact support.
