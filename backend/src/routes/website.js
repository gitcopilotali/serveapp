const express = require('express');
const router = express.Router();
const Joi = require('joi');
const logger = require('../utils/logger');
const Website = require('../models/Website');

// Get all websites
router.get('/', async (req, res) => {
  try {
    const websites = await Website.findAll({ where: { userId: req.user.id } });
    res.json(websites);
  } catch (error) {
    logger.error('Error fetching websites:', error);
    res.status(500).json({ error: 'Failed to fetch websites' });
  }
});

// Create website
router.post('/', async (req, res) => {
  try {
    const schema = Joi.object({
      domain: Joi.string().required(),
      documentRoot: Joi.string().required(),
      phpVersion: Joi.string(),
      sslEnabled: Joi.boolean().default(false)
    });

    const { error, value } = schema.validate(req.body);
    if (error) return res.status(400).json({ error: error.details[0].message });

    const website = await Website.create({
      ...value,
      userId: req.user.id
    });

    logger.info(`Website created: ${value.domain} by user ${req.user.id}`);
    res.status(201).json(website);
  } catch (error) {
    logger.error('Error creating website:', error);
    res.status(500).json({ error: 'Failed to create website' });
  }
});

// Update website
router.put('/:id', async (req, res) => {
  try {
    const website = await Website.findByPk(req.params.id);
    if (!website || website.userId !== req.user.id) {
      return res.status(404).json({ error: 'Website not found' });
    }

    await website.update(req.body);
    logger.info(`Website updated: ${website.domain} by user ${req.user.id}`);
    res.json(website);
  } catch (error) {
    logger.error('Error updating website:', error);
    res.status(500).json({ error: 'Failed to update website' });
  }
});

// Delete website
router.delete('/:id', async (req, res) => {
  try {
    const website = await Website.findByPk(req.params.id);
    if (!website || website.userId !== req.user.id) {
      return res.status(404).json({ error: 'Website not found' });
    }

    await website.destroy();
    logger.info(`Website deleted: ${website.domain} by user ${req.user.id}`);
    res.json({ message: 'Website deleted successfully' });
  } catch (error) {
    logger.error('Error deleting website:', error);
    res.status(500).json({ error: 'Failed to delete website' });
  }
});

module.exports = router;
