const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const DNSRecord = sequelize.define('DNSRecord', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  zoneId: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  type: {
    type: DataTypes.ENUM('A', 'AAAA', 'CNAME', 'MX', 'TXT', 'SRV', 'NS'),
    allowNull: false
  },
  value: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  ttl: {
    type: DataTypes.INTEGER,
    defaultValue: 3600
  },
  priority: {
    type: DataTypes.INTEGER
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
  tableName: 'dns_records',
  timestamps: true
});

module.exports = DNSRecord;
