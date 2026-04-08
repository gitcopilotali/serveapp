require('dotenv').config();
const sequelize = require('./config/database');
const User = require('./models/User');
const DNSZone = require('./models/DNSZone');
const DNSRecord = require('./models/DNSRecord');
const SSLCertificate = require('./models/SSLCertificate');
const Website = require('./models/Website');
const EmailAccount = require('./models/EmailAccount');

async function migrate() {
  try {
    await sequelize.authenticate();
    console.log('✓ Database connection successful');

    await sequelize.sync({ alter: true });
    console.log('✓ Database tables synced');

    // Create default admin user if it doesn't exist
    const adminExists = await User.findOne({ where: { email: 'admin@example.com' } });
    if (!adminExists) {
      const bcrypt = require('bcryptjs');
      const hashedPassword = await bcrypt.hash('admin@12345', 10);
      await User.create({
        email: 'admin@example.com',
        password: hashedPassword,
        firstName: 'Admin',
        lastName: 'User',
        role: 'admin'
      });
      console.log('✓ Default admin user created (admin@example.com / admin@12345)');
    }

    console.log('✓ Migration completed successfully');
    process.exit(0);
  } catch (error) {
    console.error('✗ Migration failed:', error);
    process.exit(1);
  }
}

migrate();
