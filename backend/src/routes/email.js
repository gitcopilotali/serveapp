const express = require('express');
const router = express.Router();
const Joi = require('joi');
const logger = require('../utils/logger');
const EmailAccount = require('../models/EmailAccount');

// Get all email accounts
router.get('/', async (req, res) => {
  try {
    const accounts = await EmailAccount.findAll({ where: { userId: req.user.id } });
    res.json(accounts);
  } catch (error) {
    logger.error('Error fetching email accounts:', error);
    res.status(500).json({ error: 'Failed to fetch email accounts' });
  }
});

// Create email account
router.post('/', async (req, res) => {
  try {
    const schema = Joi.object({
      email: Joi.string().email().required(),
      domain: Joi.string().required(),
      password: Joi.string().min(8).required(),
      quota: Joi.number()
    });

    const { error, value } = schema.validate(req.body);
    if (error) return res.status(400).json({ error: error.details[0].message });

    const account = await EmailAccount.create({
      ...value,
      userId: req.user.id
    });

    logger.info(`Email account created: ${value.email} by user ${req.user.id}`);
    res.status(201).json(account);
  } catch (error) {
    logger.error('Error creating email account:', error);
    res.status(500).json({ error: 'Failed to create email account' });
  }
});

// Update email account
router.put('/:id', async (req, res) => {
  try {
    const account = await EmailAccount.findByPk(req.params.id);
    if (!account || account.userId !== req.user.id) {
      return res.status(404).json({ error: 'Email account not found' });
    }

    await account.update(req.body);
    logger.info(`Email account updated: ${account.email} by user ${req.user.id}`);
    res.json(account);
  } catch (error) {
    logger.error('Error updating email account:', error);
    res.status(500).json({ error: 'Failed to update email account' });
  }
});

// Delete email account
router.delete('/:id', async (req, res) => {
  try {
    const account = await EmailAccount.findByPk(req.params.id);
    if (!account || account.userId !== req.user.id) {
      return res.status(404).json({ error: 'Email account not found' });
    }

    await account.destroy();
    logger.info(`Email account deleted: ${account.email} by user ${req.user.id}`);
    res.json({ message: 'Email account deleted successfully' });
  } catch (error) {
    logger.error('Error deleting email account:', error);
    res.status(500).json({ error: 'Failed to delete email account' });
  }
});

module.exports = router;
