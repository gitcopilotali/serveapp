const express = require('express');
const router = express.Router();
const Joi = require('joi');
const logger = require('../utils/logger');
const DNSZone = require('../models/DNSZone');
const DNSRecord = require('../models/DNSRecord');

// Get all zones
router.get('/zones', async (req, res) => {
  try {
    const zones = await DNSZone.findAll({ include: [DNSRecord] });
    res.json(zones);
  } catch (error) {
    logger.error('Error fetching zones:', error);
    res.status(500).json({ error: 'Failed to fetch zones' });
  }
});

// Create zone
router.post('/zones', async (req, res) => {
  try {
    const schema = Joi.object({
      domain: Joi.string().required(),
      nameserver1: Joi.string().required(),
      nameserver2: Joi.string().required()
    });

    const { error, value } = schema.validate(req.body);
    if (error) return res.status(400).json({ error: error.details[0].message });

    const zone = await DNSZone.create({
      ...value,
      userId: req.user.id
    });

    logger.info(`DNS zone created: ${value.domain} by user ${req.user.id}`);
    res.status(201).json(zone);
  } catch (error) {
    logger.error('Error creating zone:', error);
    res.status(500).json({ error: 'Failed to create zone' });
  }
});

// Add DNS record
router.post('/records', async (req, res) => {
  try {
    const schema = Joi.object({
      zoneId: Joi.number().required(),
      name: Joi.string().required(),
      type: Joi.string().valid('A', 'AAAA', 'CNAME', 'MX', 'TXT', 'SRV', 'NS').required(),
      value: Joi.string().required(),
      ttl: Joi.number().default(3600)
    });

    const { error, value } = schema.validate(req.body);
    if (error) return res.status(400).json({ error: error.details[0].message });

    const record = await DNSRecord.create(value);
    logger.info(`DNS record created: ${value.name} (${value.type}) by user ${req.user.id}`);
    res.status(201).json(record);
  } catch (error) {
    logger.error('Error creating record:', error);
    res.status(500).json({ error: 'Failed to create record' });
  }
});

// Update DNS record
router.put('/records/:id', async (req, res) => {
  try {
    const record = await DNSRecord.findByPk(req.params.id);
    if (!record) return res.status(404).json({ error: 'Record not found' });

    await record.update(req.body);
    logger.info(`DNS record updated: ${record.name} by user ${req.user.id}`);
    res.json(record);
  } catch (error) {
    logger.error('Error updating record:', error);
    res.status(500).json({ error: 'Failed to update record' });
  }
});

// Delete DNS record
router.delete('/records/:id', async (req, res) => {
  try {
    const record = await DNSRecord.findByPk(req.params.id);
    if (!record) return res.status(404).json({ error: 'Record not found' });

    await record.destroy();
    logger.info(`DNS record deleted: ${record.name} by user ${req.user.id}`);
    res.json({ message: 'Record deleted successfully' });
  } catch (error) {
    logger.error('Error deleting record:', error);
    res.status(500).json({ error: 'Failed to delete record' });
  }
});

module.exports = router;
