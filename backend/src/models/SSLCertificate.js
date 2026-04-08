const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const SSLCertificate = sequelize.define('SSLCertificate', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  domain: {
    type: DataTypes.STRING,
    allowNull: false
  },
  subdomains: {
    type: DataTypes.TEXT
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  status: {
    type: DataTypes.ENUM('pending', 'active', 'renewing', 'expired', 'failed'),
    defaultValue: 'pending'
  },
  certificatePath: {
    type: DataTypes.STRING
  },
  keyPath: {
    type: DataTypes.STRING
  },
  expiryDate: {
    type: DataTypes.DATE
  },
  createdAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  updatedAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'ssl_certificates',
  timestamps: true
});

module.exports = SSLCertificate;
