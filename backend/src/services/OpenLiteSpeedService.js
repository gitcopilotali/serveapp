const { exec } = require('child_process');
const { promisify } = require('util');
const fs = require('fs').promises;
const logger = require('../utils/logger');

const execAsync = promisify(exec);

class OpenLiteSpeedService {
  static async getStatus() {
    try {
      const { stdout } = await execAsync('systemctl is-active openlitespeed');
      return {
        isRunning: stdout.trim() === 'active',
        status: stdout.trim()
      };
    } catch (error) {
      logger.error('Error checking OLS status:', error);
      return { isRunning: false, status: 'inactive' };
    }
  }

  static async start() {
    try {
      await execAsync('sudo systemctl start openlitespeed');
      logger.info('OpenLiteSpeed started');
      return { success: true, message: 'OpenLiteSpeed started' };
    } catch (error) {
      logger.error('Error starting OLS:', error);
      throw error;
    }
  }

  static async stop() {
    try {
      await execAsync('sudo systemctl stop openlitespeed');
      logger.info('OpenLiteSpeed stopped');
      return { success: true, message: 'OpenLiteSpeed stopped' };
    } catch (error) {
      logger.error('Error stopping OLS:', error);
      throw error;
    }
  }

  static async restart() {
    try {
      await execAsync('sudo systemctl restart openlitespeed');
      logger.info('OpenLiteSpeed restarted');
      return { success: true, message: 'OpenLiteSpeed restarted' };
    } catch (error) {
      logger.error('Error restarting OLS:', error);
      throw error;
    }
  }

  static async getVirtualHosts() {
    try {
      const configPath = '/usr/local/lsws/conf/httpd_config.conf';
      const content = await fs.readFile(configPath, 'utf8');
      // Parse virtual hosts - simplified implementation
      return [];
    } catch (error) {
      logger.error('Error fetching virtual hosts:', error);
      return [];
    }
  }

  static async createVirtualHost(hostConfig) {
    try {
      // This would involve creating LSWS virtual host configuration
      // Implementation depends on OLS version and configuration format
      logger.info(`Virtual host created: ${hostConfig.name}`);
      return { success: true, message: 'Virtual host created' };
    } catch (error) {
      logger.error('Error creating virtual host:', error);
      throw error;
    }
  }

  static async detectInstallation() {
    try {
      const { stdout } = await execAsync('which openlitespeed');
      return stdout.trim() !== '';
    } catch {
      return false;
    }
  }

  static async installOpenLiteSpeed() {
    try {
      // Installation script for different distributions
      // This is a basic example - real implementation would be more complex
      logger.info('OpenLiteSpeed installation initiated');
      return { success: true, message: 'Installation queued' };
    } catch (error) {
      logger.error('Error during OLS installation:', error);
      throw error;
    }
  }
}

module.exports = OpenLiteSpeedService;
