const express = require('express');
const router = express.Router();
const { exec } = require('child_process');
const { promisify } = require('util');
const logger = require('../utils/logger');

const execAsync = promisify(exec);

// Get server stats
router.get('/stats', async (req, res) => {
  try {
    const stats = {
      cpu: await getCPUUsage(),
      memory: await getMemoryUsage(),
      disk: await getDiskUsage(),
      uptime: await getUptime(),
      loadAverage: await getLoadAverage()
    };
    res.json(stats);
  } catch (error) {
    logger.error('Error fetching server stats:', error);
    res.status(500).json({ error: 'Failed to fetch server stats' });
  }
});

// Get running services
router.get('/services', async (req, res) => {
  try {
    const services = {
      openlitespeed: await getServiceStatus('openlitespeed'),
      mysql: await getServiceStatus('mysql'),
      postfix: await getServiceStatus('postfix'),
      dovecot: await getServiceStatus('dovecot')
    };
    res.json(services);
  } catch (error) {
    logger.error('Error fetching services:', error);
    res.status(500).json({ error: 'Failed to fetch services' });
  }
});

// Get system information
router.get('/info', async (req, res) => {
  try {
    const info = {
      os: await getOSInfo(),
      hostname: await getHostname(),
      kernel: await getKernelVersion()
    };
    res.json(info);
  } catch (error) {
    logger.error('Error fetching system info:', error);
    res.status(500).json({ error: 'Failed to fetch system info' });
  }
});

async function getCPUUsage() {
  try {
    const { stdout } = await execAsync("top -bn1 | grep 'Cpu(s)' | awk '{print $2}'");
    return parseFloat(stdout.trim());
  } catch {
    return 0;
  }
}

async function getMemoryUsage() {
  try {
    const { stdout } = await execAsync('free -b | grep Mem');
    const [, total, used] = stdout.split(/\s+/);
    return { total: parseInt(total), used: parseInt(used), percentage: (parseInt(used) / parseInt(total)) * 100 };
  } catch {
    return { total: 0, used: 0, percentage: 0 };
  }
}

async function getDiskUsage() {
  try {
    const { stdout } = await execAsync('df -B1 / | tail -1');
    const [, total, used, available] = stdout.split(/\s+/);
    return { total: parseInt(total), used: parseInt(used), available: parseInt(available), percentage: (parseInt(used) / parseInt(total)) * 100 };
  } catch {
    return { total: 0, used: 0, available: 0, percentage: 0 };
  }
}

async function getUptime() {
  try {
    const { stdout } = await execAsync('uptime -p');
    return stdout.trim();
  } catch {
    return 'Unknown';
  }
}

async function getLoadAverage() {
  try {
    const { stdout } = await execAsync('cat /proc/loadavg');
    const [one, five, fifteen] = stdout.split(' ');
    return { one: parseFloat(one), five: parseFloat(five), fifteen: parseFloat(fifteen) };
  } catch {
    return { one: 0, five: 0, fifteen: 0 };
  }
}

async function getServiceStatus(service) {
  try {
    const { stdout } = await execAsync(`systemctl is-active ${service}`);
    return stdout.trim() === 'active' ? 'running' : 'stopped';
  } catch {
    return 'unknown';
  }
}

async function getOSInfo() {
  try {
    const { stdout } = await execAsync('cat /etc/os-release | grep PRETTY_NAME');
    return stdout.split('=')[1].replace(/"/g, '').trim();
  } catch {
    return 'Unknown';
  }
}

async function getHostname() {
  try {
    const { stdout } = await execAsync('hostname');
    return stdout.trim();
  } catch {
    return 'Unknown';
  }
}

async function getKernelVersion() {
  try {
    const { stdout } = await execAsync('uname -r');
    return stdout.trim();
  } catch {
    return 'Unknown';
  }
}

module.exports = router;
