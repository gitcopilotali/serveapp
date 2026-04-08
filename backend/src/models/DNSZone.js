const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const DNSZone = sequelize.define('DNSZone', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  domain: {
    type: DataTypes.STRING,
    allowNull: false
  },
  nameserver1: {
    type: DataTypes.STRING,
    allowNull: false
  },
  nameserver2: {
    type: DataTypes.STRING,
    allowNull: false
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false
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
  tableName: 'dns_zones',
  timestamps: true
});

module.exports = DNSZone;
