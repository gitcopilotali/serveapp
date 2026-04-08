const express = require('express');
const router = express.Router();
const Joi = require('joi');
const logger = require('../utils/logger');
const SSLCertificate = require('../models/SSLCertificate');
const SSLService = require('../services/SSLService');

// Get all certificates
router.get('/certificates', async (req, res) => {
  try {
    const certs = await SSLCertificate.findAll({ where: { userId: req.user.id } });
    res.json(certs);
  } catch (error) {
    logger.error('Error fetching certificates:', error);
    res.status(500).json({ error: 'Failed to fetch certificates' });
  }
});

// Create SSL certificate via Let's Encrypt
router.post('/certificates', async (req, res) => {
  try {
    const schema = Joi.object({
      domain: Joi.string().required(),
      subdomains: Joi.array().items(Joi.string())
    });

    const { error, value } = schema.validate(req.body);
    if (error) return res.status(400).json({ error: error.details[0].message });

    // In production, integrate with Let's Encrypt ACME protocol
    const cert = await SSLCertificate.create({
      domain: value.domain,
      subdomains: value.subdomains?.join(',') || '',
      userId: req.user.id,
      status: 'pending'
    });

    // Queue for Let's Encrypt processing
    logger.info(`SSL certificate request: ${value.domain} by user ${req.user.id}`);
    res.status(201).json(cert);
  } catch (error) {
    logger.error('Error creating certificate:', error);
    res.status(500).json({ error: 'Failed to create certificate' });
  }
});

// Get certificate details
router.get('/certificates/:id', async (req, res) => {
  try {
    const cert = await SSLCertificate.findByPk(req.params.id);
    if (!cert || cert.userId !== req.user.id) {
      return res.status(404).json({ error: 'Certificate not found' });
    }
    res.json(cert);
  } catch (error) {
    logger.error('Error fetching certificate:', error);
    res.status(500).json({ error: 'Failed to fetch certificate' });
  }
});

// Renew certificate
router.post('/certificates/:id/renew', async (req, res) => {
  try {
    const cert = await SSLCertificate.findByPk(req.params.id);
    if (!cert || cert.userId !== req.user.id) {
      return res.status(404).json({ error: 'Certificate not found' });
    }

    await cert.update({ status: 'renewing' });
    logger.info(`SSL certificate renewal: ${cert.domain} by user ${req.user.id}`);
    res.json({ message: 'Certificate renewal initiated' });
  } catch (error) {
    logger.error('Error renewing certificate:', error);
    res.status(500).json({ error: 'Failed to renew certificate' });
  }
});

module.exports = router;
