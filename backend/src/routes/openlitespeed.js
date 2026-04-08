const express = require('express');
const router = express.Router();
const Joi = require('joi');
const logger = require('../utils/logger');
const OpenLiteSpeedService = require('../services/OpenLiteSpeedService');

// Get OpenLiteSpeed status
router.get('/status', async (req, res) => {
  try {
    const status = await OpenLiteSpeedService.getStatus();
    res.json(status);
  } catch (error) {
    logger.error('Error fetching status:', error);
    res.status(500).json({ error: 'Failed to fetch status' });
  }
});

// Start OpenLiteSpeed
router.post('/start', async (req, res) => {
  try {
    const result = await OpenLiteSpeedService.start();
    logger.info(`OpenLiteSpeed started by user ${req.user.id}`);
    res.json(result);
  } catch (error) {
    logger.error('Error starting service:', error);
    res.status(500).json({ error: 'Failed to start service' });
  }
});

// Stop OpenLiteSpeed
router.post('/stop', async (req, res) => {
  try {
    const result = await OpenLiteSpeedService.stop();
    logger.info(`OpenLiteSpeed stopped by user ${req.user.id}`);
    res.json(result);
  } catch (error) {
    logger.error('Error stopping service:', error);
    res.status(500).json({ error: 'Failed to stop service' });
  }
});

// Restart OpenLiteSpeed
router.post('/restart', async (req, res) => {
  try {
    const result = await OpenLiteSpeedService.restart();
    logger.info(`OpenLiteSpeed restarted by user ${req.user.id}`);
    res.json(result);
  } catch (error) {
    logger.error('Error restarting service:', error);
    res.status(500).json({ error: 'Failed to restart service' });
  }
});

// Get virtual hosts
router.get('/virtual-hosts', async (req, res) => {
  try {
    const hosts = await OpenLiteSpeedService.getVirtualHosts();
    res.json(hosts);
  } catch (error) {
    logger.error('Error fetching virtual hosts:', error);
    res.status(500).json({ error: 'Failed to fetch virtual hosts' });
  }
});

// Create virtual host
router.post('/virtual-hosts', async (req, res) => {
  try {
    const schema = Joi.object({
      name: Joi.string().required(),
      domain: Joi.string().required(),
      documentRoot: Joi.string().required(),
      enableSSL: Joi.boolean().default(false)
    });

    const { error, value } = schema.validate(req.body);
    if (error) return res.status(400).json({ error: error.details[0].message });

    const result = await OpenLiteSpeedService.createVirtualHost(value);
    logger.info(`Virtual host created: ${value.name} by user ${req.user.id}`);
    res.status(201).json(result);
  } catch (error) {
    logger.error('Error creating virtual host:', error);
    res.status(500).json({ error: 'Failed to create virtual host' });
  }
});

module.exports = router;
