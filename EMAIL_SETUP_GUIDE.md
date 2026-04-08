# 📧 Complete Email Setup Guide

## How to Configure Email & Create Domain Mail Accounts

This guide covers everything about email setup, from Postfix/Dovecot configuration to creating and managing mail accounts.

---

## Table of Contents

1. [Email Architecture](#email-architecture)
2. [Prerequisites](#prerequisites)
3. [Postfix Configuration](#postfix-configuration)
4. [Dovecot Configuration](#dovecot-configuration)
5. [Creating Mail Accounts](#creating-mail-accounts)
6. [DNS Configuration](#dns-configuration)
7. [Testing & Troubleshooting](#testing--troubleshooting)
8. [Security Best Practices](#security-best-practices)
9. [Backup & Recovery](#backup--recovery)

---

## Email Architecture

### How Email Works

```
┌─────────────┐                          ┌─────────────┐
│   Sender    │                          │  Receiver   │
│ client@     │                          │ user@       │
│ example.com │                          │ yourdomain  │
└──────┬──────┘                          └──────┬──────┘
       │                                        │
       │ SMTP out (25/587/465)                  │
       │                                        │
       └────────→ POSTFIX (MTA) ───────────────┘
                  (Mail Transport)
                        │
                        │ IMAP/POP3 (993/995/143/110)
                        │
                   DB: email_accounts
                        │
                   ┌─────┴─────┐
                   │ DOVECOT   │
                   │(Mail fetch)│
                   └─────┬─────┘
                        │
                   ~/Maildir/
                   (Stored emails)
```

---

## Prerequisites

### Required Services

```bash
# Ubuntu/Debian
sudo apt install -y postfix dovecot-core dovecot-imapd dovecot-pop3d mysql-server

# CentOS/RHEL
sudo yum install -y postfix dovecot MySQL-server
```

### DNS Requirements

```
Before setting up email, ensure these DNS records exist:

1. A Record
   yourdomain.com  →  YOUR_SERVER_IP

2. MX Record (Priority 10)
   (root)  →  mail.yourdomain.com

3. A Record for mail subdomain
   mail  →  YOUR_SERVER_IP

4. SPF Record
   v=spf1 mx ~all

5. DKIM Record (optional but recommended)
   default._domainkey  →  public-key-from-opendkim

6. DMARC Record (optional)
   _dmarc  →  v=DMARC1; p=quarantine
```

### Verify Network

```bash
# Check if mail subdomain resolves
nslookup mail.yourdomain.com

# Should show:
# Server: 8.8.8.8
# Address: YOUR_SERVER_IP

# Check MX records
nslookup -type=MX yourdomain.com

# Should show:
# 10 mail.yourdomain.com
```

---

## Postfix Configuration

### Step 1: Backup Original Configuration

```bash
# Backup original config
sudo cp /etc/postfix/main.cf /etc/postfix/main.cf.bak
sudo cp /etc/postfix/master.cf /etc/postfix/master.cf.bak
```

### Step 2: Configure main.cf

```bash
# Edit main.cf
sudo nano /etc/postfix/main.cf
```

**Key Configuration Settings:**

```ini
# Hostname
myhostname = mail.yourdomain.com
mydomain = yourdomain.com
myorigin = $mydomain

# Local mail delivery
localhost_domains = yourdomain.com, mail.yourdomain.com, localhost
mydestination = $mydomain, mail.yourdomain.com, localhost.localdomain, localhost

# Network interfaces
inet_interfaces = all
inet_protocols = all

# Network accessibility
mynetworks = 127.0.0.0/8, [::ffff:127.0.0.0]/104, [::1]/128, 192.168.1.0/24

# Relay destination verification
relay_domains =

# Mail directory
home_mailbox = Maildir/

# SMTP authentication
smtpd_sasl_auth_enable = yes
smtpd_sasl_type = dovecot
smtpd_sasl_path = private/auth
smtpd_sasl_local_domain = $myhostname

# SMTP restrictions
smtpd_recipient_restrictions = 
    permit_mynetworks, 
    permit_sasl_authenticated, 
    defer_unauth_destination,
    reject_unverified_recipient

# TLS configuration
smtp_use_tls = yes
smtpd_use_tls = yes
smtpd_tls_cert_file = /etc/letsencrypt/live/yourdomain.com/fullchain.pem
smtpd_tls_key_file = /etc/letsencrypt/live/yourdomain.com/privkey.pem
smtpd_tls_security_level = may
smtpd_tls_ciphers = high

# Anti-spam
policy-spf_time_limit = 3600s
disable_vrfy_command = yes
smtpd_helo_required = yes
smtpd_helo_restrictions = 
    permit_mynetworks,
    reject_invalid_helo_hostname,
    permit
```

### Step 3: Create socketmap for Dovecot Auth

Edit `/etc/postfix/main.cf` and add:

```ini
# Dovecot socket location
unix_socket_directories = 
    /var/spool/postfix/private/auth
    /run/dovecot/auth-postfix
```

### Step 4: Verify Postfix Configuration

```bash
# Check syntax
postfix check

# Should output nothing (no errors)

# View configuration
postconf | grep your_setting

# Reload configuration
sudo systemctl reload postfix
```

### Step 5: Enable SMTP Submission Port

Edit `/etc/postfix/master.cf` and uncomment:

```
# SMTP Submission
submission inet n       -       y       -       -       smtpd
  -o syslog_name=postfix/submission
  -o smtpd_tls_security_level=encrypt
  -o smtpd_sasl_auth_enable=yes
  -o smtpd_sasl_type=dovecot
  -o smtpd_sasl_path=private/auth
  -o smtpd_recipient_restrictions=permit_sasl_authenticated,reject
  -o milter_macro_daemon_name=ORIGINATING

# SMTP/TLS for OAuth2
smtps     inet  n       -       y       -       -       smtpd
  -o syslog_name=postfix/smtps
  -o smtpd_tls_wrappermode=yes
  -o smtpd_sasl_auth_enable=yes
  -o smtpd_sasl_type=dovecot
  -o smtpd_sasl_path=private/auth
  -o smtpd_recipient_restrictions=permit_sasl_authenticated,reject
```

---

## Dovecot Configuration

### Step 1: Main Dovecot Configuration

```bash
# Backup
sudo cp /etc/dovecot/dovecot.conf /etc/dovecot/dovecot.conf.bak

# Edit
sudo nano /etc/dovecot/dovecot.conf
```

Add/Uncomment these settings:

```ini
# Listen addresses
listen = *, ::

# Protocols
protocols = imap pop3

# Directory for socket files
service imap-login {
  inet_listener imap {
    port = 143
  }
  inet_listener imaps {
    port = 993
    ssl = yes
  }
  inet_listener imap_imaps {
    port = 9993
  }
}

# POP3
service pop3-login {
  inet_listener pop3 {
    port = 110
  }
  inet_listener pop3s {
    port = 995
    ssl = yes
  }
}

# Authentication
service auth {
  unix_listener auth-postfix {
    mode = 0666
    user = postfix
    group = postfix
  }
  unix_listener auth-master {
    mode = 0600
    user = mail
  }
}
```

### Step 2: Configure Authentication

Edit `/etc/dovecot/conf.d/10-auth.conf`:

```bash
sudo nano /etc/dovecot/conf.d/10-auth.conf
```

```ini
# Authentication method - use system
disable_plaintext_auth = yes
auth_mechanisms = plain login

# Include auth-system.conf.ext
!include auth-system.conf.ext

# User info from system
userdb {
  driver = system
}

passdb {
  driver = pam
  args = dovecot
}
```

### Step 3: Configure Mail Storage

Edit `/etc/dovecot/conf.d/10-mail.conf`:

```bash
sudo nano /etc/dovecot/conf.d/10-mail.conf
```

```ini
# Mail storage location
mail_location = maildir:~/Maildir

# Mail storage permissions
mail_privileged_group = mail

# Mailbox auto-creation
mailbox Sent {
  auto = create
  special_use = \Sent
}

mailbox Sent Storage {
  auto = create
}

mailbox Drafts {
  auto = create
  special_use = \Drafts
}

mailbox Junk {
  auto = create
  special_use = \Junk
}

mailbox Trash {
  auto = create
  special_use = \Trash
}

mailbox Archive {
  auto = create
  special_use = \All
}
```

### Step 4: Configure SSL/TLS

Edit `/etc/dovecot/conf.d/10-ssl.conf`:

```bash
sudo nano /etc/dovecot/conf.d/10-ssl.conf
```

```ini
# SSL support
ssl = required

# Certificate and key
ssl_cert = </etc/letsencrypt/live/yourdomain.com/fullchain.pem
ssl_key = </etc/letsencrypt/live/yourdomain.com/privkey.pem

# Strong ciphers
ssl_cipher_list = HIGH:!aNULL:!eNULL:!MD5:!PSK
ssl_prefer_server_ciphers = yes

# TLS version
ssl_min_protocol = TLSv1.2
```

### Step 5: Test Dovecot Configuration

```bash
# Check syntax
sudo dovecot -n | head -20

# Reload
sudo systemctl reload dovecot
```

---

## Creating Mail Accounts

### Method 1: Via Web Application

1. **Login to Admin Dashboard**:
   ```
   https://yourdomain.com/admin
   ```

2. **Navigate to Email Management**:
   - Click "Email Management" in sidebar
   - Select your domain
   - Click "Add Email Account"

3. **Fill in Details**:
   - **Email Address**: user@yourdomain.com
   - **Password**: Generate strong password (12+ chars)
   - **Quota**: 1000 MB (or desired size)
   - **Enable**: Check this box

4. **Submit**:
   - Click "Create Account"
   - Account created automatically

### Method 2: System Mail User Creation

```bash
# Create mail user (if not exists)
sudo useradd -m -s /usr/sbin/nologin mail

# Create mail directory structure
sudo mkdir -p /var/mail/vhosts/yourdomain.com/username
sudo mkdir -p /var/mail/vhosts/yourdomain.com/username/{new,cur,tmp}
sudo mkdir -p /var/mail/vhosts/yourdomain.com/username/Sent/{new,cur,tmp}
sudo mkdir -p /var/mail/vhosts/yourdomain.com/username/Drafts/{new,cur,tmp}
sudo mkdir -p /var/mail/vhosts/yourdomain.com/username/Junk/{new,cur,tmp}
sudo mkdir -p /var/mail/vhosts/yourdomain.com/username/Trash/{new,cur,tmp}

# Set permissions
sudo chown -R mail:mail /var/mail/vhosts/yourdomain.com/username
sudo chmod -R 700 /var/mail/vhosts/yourdomain.com/username

# Generate password hash
sudo useradd -m -s /bin/false user

# Or create in database
mysql -u app_user -p -e "
INSERT INTO email_accounts (
  domain_id,
  email,
  password,
  quota_mb,
  enabled,
  createdAt,
  updatedAt
) VALUES (
  1,
  'user@yourdomain.com',
  '\$2b\$10\$HashedPasswordHere',  # Use bcrypt hash
  1000,
  1,
  NOW(),
  NOW()
);"
```

### Method 3: Batch Import

Create `emails.csv`:
```
email,password,quota_mb
admin@yourdomain.com,Admin@123456,2000
info@yourdomain.com,Info@123456,1000
support@yourdomain.com,Support@123456,1000
```

Process with shell script:

```bash
#!/bin/bash

while IFS=',' read -r email password quota; do
  echo "Creating: $email"
  
  # Extract username and domain
  username=$(echo $email | cut -d'@' -f1)
  domain=$(echo $email | cut -d'@' -f2)
  
  # Create directories
  sudo mkdir -p /var/mail/vhosts/$domain/$username/{new,cur,tmp}
  sudo mkdir -p /var/mail/vhosts/$domain/$username/{Sent,Drafts,Junk,Trash}/{new,cur,tmp}
  
  # Set permissions
  sudo chown -R mail:mail /var/mail/vhosts/$domain/$username
  sudo chmod -R 700 /var/mail/vhosts/$domain/$username
  
  # Add to database
  hash=$(python3 -c "import bcrypt; print(bcrypt.hashpw(b'$password', bcrypt.gensalt(10)).decode())")
  
  mysql -u app_user -p -e "
    INSERT INTO email_accounts (email, password, quota_mb, enabled) 
    VALUES ('$email', '$hash', $quota, 1);"
  
done < emails.csv
```

---

## DNS Configuration for Email

### Step 1: Add A Record for Mail Subdomain

In domain registrar's DNS manager:

```
Type: A
Name: mail
Value: YOUR_SERVER_IP
TTL: 3600
```

### Step 2: Add MX Record

```
Type: MX
Name: (leave blank or @)
Value: mail.yourdomain.com
Priority: 10
TTL: 3600
```

### Step 3: Add SPF Record

Tells mailservers which IPs can send emails for your domain:

```
Type: TXT
Name: (leave blank or @)
Value: v=spf1 mx ~all
TTL: 3600
```

### Step 4: Setup DKIM (Optional but Recommended)

```bash
# Install DKIM
sudo apt install -y opendkim opendkim-tools

# Generate keys
sudo opendkim-genkey -D /etc/dkim -d yourdomain.com -s default

# Set permissions
sudo chown opendkim:opendkim /etc/dkim/default.*
sudo chmod 600 /etc/dkim/default.private
sudo chmod 644 /etc/dkim/default.txt

# Display public key
sudo cat /etc/dkim/default.txt

# Copy the key value and add to DNS:
Type: TXT
Name: default._domainkey
Value: (paste key from default.txt)
```

### Step 5: Setup DMARC (Optional)

```
Type: TXT
Name: _dmarc
Value: v=DMARC1; p=quarantine; rua=mailto:admin@yourdomain.com
TTL: 3600
```

### Verify DNS Records

```bash
# Check each record
nslookup mail.yourdomain.com
nslookup -type=MX yourdomain.com
nslookup -type=TXT yourdomain.com
nslookup -type=SPF yourdomain.com
```

---

## Testing & Troubleshooting

### Test 1: SMTP Connectivity

```bash
# Test SMTP on port 25
telnet localhost 25
# Type: quit

# Test SMTP authentication on port 587
telnet localhost 587
# Type: EHLO mail.yourdomain.com
# Type: STARTTLS
# Type: quit
```

### Test 2: Send Test Email

```bash
# Method 1: Using mail command
echo "Test body" | mail -s "Test Subject" user@yourdomain.com

# Method 2: Using sendmail
sendmail -v user@yourdomain.com << 'EOF'
From: admin@yourdomain.com
To: user@yourdomain.com
Subject: Test Email

This is a test email.
EOF

# Check mail logs
sudo tail -f /var/log/mail.log
```

### Test 3: IMAP/POP3 Access

```bash
# Test IMAP (port 143)
openssl s_client -connect localhost:993

# Should show connection established

# Login
Type: 1 LOGIN user@yourdomain.com password
Type: 2 LIST "" "*"
Type: 3 LOGOUT
```

### Test 4: Verify Email Delivery

Use online tools:
- **MXToolbox.com** - Check MX records
- **Mail-tester.com** - Test email deliverability
- **DKIM/SPF checkers** - Verify mail authentication

### Common Issues & Solutions

| Issue | Solution |
|-------|----------|
| **"Relay access denied"** | Check SMTP restrictions in main.cf |
| **"Sasl authentication failed"** | Check Dovecot socket permissions |
| **Emails stuck in queue** | Check `/var/spool/postfix/` and run `postqueue -f` |
| **Connection refused on 587** | Ensure submission port enabled in master.cf |
| **SSL certificate errors** | Update cert paths in dovecot/postfix configs |
| **Mail not being delivered** | Check mail user permissions on ~/Maildir |

### Check Postfix Queue

```bash
# View queued messages
mailq

# Delete stuck messages
sudo postsuper -d ALL

# Flush queue and retry
sudo postqueue -f
```

---

## Security Best Practices

### 1. Use Strong Passwords

```bash
# Generate strong password
openssl rand -base64 32

# Verify password when created
mysql -e "SELECT email, password FROM email_accounts WHERE email='user@yourdomain.com';"
```

### 2. Enforce TLS

Use only encrypted connections:

```ini
# In main.cf
smtp_enforce_tls = yes
smtpd_enforce_tls = yes

# In dovecot ssl.conf
ssl = required
```

### 3. Regular Backups

```bash
# Backup email data
sudo tar -czf /backup/maildir_$(date +%Y%m%d).tar.gz /var/mail/vhosts/

# Backup databases
mysqldump -u app_user -p server_management > /backup/server_management_$(date +%Y%m%d).sql
```

### 4. Monitor Mail Logs

```bash
# Monitor in real-time
sudo tail -f /var/log/mail.log

# Find errors
sudo grep "error\|reject\|fatal" /var/log/mail.log

# Archive old logs
sudo logrotate -f /etc/logrotate.d/postfix
```

### 5. Rate Limiting

Add to `/etc/postfix/main.cf`:

```ini
# Limit recipient rate
anvil_rate_time_unit = 60s
smtpd_client_rate_limit = 100
smtp_destination_rate_delay = 1s
```

---

## Backup & Recovery

### Backup Email Data

```bash
# Daily backup script
#!/bin/bash
BACKUP_DIR="/backup/mail_$(date +%Y%m%d)"
mkdir -p $BACKUP_DIR

# Backup mail directories
sudo cp -r /var/mail/vhosts $BACKUP_DIR/

# Backup configurations
sudo cp /etc/postfix/main.cf $BACKUP_DIR/
sudo cp /etc/dovecot/dovecot.conf $BACKUP_DIR/

# Backup database
mysqldump -u app_user -p server_management > $BACKUP_DIR/database.sql

# Compress
tar -czf $BACKUP_DIR.tar.gz $BACKUP_DIR/

# Upload to remote server
scp -r $BACKUP_DIR.tar.gz user@backup-server:/backups/
```

### Restore from Backup

```bash
# Restore mail directories
sudo cp -r /backup/mail_20240101/vhosts /var/mail/

# Restore configurations
sudo cp /backup/mail_20240101/main.cf /etc/postfix/

# Restore database
mysql -u app_user -p server_management < /backup/mail_20240101/database.sql

# Restart services
sudo systemctl restart postfix dovecot
```

---

## Useful Commands Reference

```bash
# Postfix commands
postfix start/stop/reload/check
postqueue -p              # View mail queue
postsuper -d ALL          # Delete all queued mail
postlog                   # View recent logs

# Dovecot commands
dovecot -n                # Show configuration
doveadm stats             # Show statistics
doveadm mailbox list      # List mailboxes

# Mail commands
mailq                     # Show mail queue
sendmail -v email@domain  # Send with verbose output

# System commands
netstat -tlnp | grep :587  # Check ports
ps aux | grep postfix      # Check processes
sudo systemctl status postfix dovecot

# Log commands
tail -f /var/log/mail.log
grep postfix /var/log/syslog
journalctl -u postfix
```

---

## Monitoring & Maintenance

### Daily Tasks

```bash
# Check disk space
df -h /var/mail

# Monitor mail queue
mailq

# Check error logs
grep -i error /var/log/mail.log | tail -20
```

### Weekly Tasks

```bash
# Review failed deliveries
grep "bounce\|delivery failed" /var/log/mail.log

# Check certificate expiration
openssl x509 -in /etc/letsencrypt/live/yourdomain.com/cert.pem -noout -dates

# Verify DNS records
nslookup mail.yourdomain.com
```

### Monthly Tasks

```bash
# Clean up old mail
find /var/spool/postfix/corrupt -type f -mtime +30 -delete

# Archive old logs
tar -czf mail-logs-$(date +%Y%m).tar.gz /var/log/mail.log*

# Backup email data
mysqldump server_management > /backup/email_$(date +%Y%m%d).sql
```

---

## Success Checklist

- [ ] Postfix installed and running
- [ ] Dovecot installed and running
- [ ] Domain name registered
- [ ] DNS A record points to server
- [ ] MX record configured
- [ ] SPF record added
- [ ] DKIM setup (optional)
- [ ] DMARC setup (optional)
- [ ] SSL certificates installed
- [ ] Mail accounts created
- [ ] Test email sending works
- [ ] Test email receiving works
- [ ] Email client can connect
- [ ] Firewall allows ports 25, 587, 993, 995
- [ ] Backup strategy implemented

---

**Your email system is now ready to use!** 🎉

Next Steps:
1. Create additional mail accounts
2. Configure email clients
3. Monitor mail logs
4. Setup regular backups
5. Monitor deliverability

For issues, check logs: `sudo tail -f /var/log/mail.log`
