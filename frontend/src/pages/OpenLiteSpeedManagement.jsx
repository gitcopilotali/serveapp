import React, { useState, useEffect } from 'react';
import { Card, Button, Statistic, Space, message, Modal, Form, Input, Checkbox } from 'antd';
import { PlayCircleOutlined, StopOutlined, ReloadOutlined } from '@ant-design/icons';
import api from '../services/api';

function OpenLiteSpeedManagement() {
  const [status, setStatus] = useState(null);
  const [virtualHosts, setVirtualHosts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [form] = Form.useForm();

  useEffect(() => {
    fetchStatus();
  }, []);

  const fetchStatus = async () => {
    setLoading(true);
    try {
      const [statusRes, hostsRes] = await Promise.all([
        api.get('/openlitespeed/status'),
        api.get('/openlitespeed/virtual-hosts')
      ]);
      setStatus(statusRes.data);
      setVirtualHosts(hostsRes.data);
    } catch (error) {
      message.error('Failed to fetch OpenLiteSpeed status');
    } finally {
      setLoading(false);
    }
  };

  const handleStart = async () => {
    try {
      await api.post('/openlitespeed/start');
      message.success('OpenLiteSpeed started');
      fetchStatus();
    } catch (error) {
      message.error('Failed to start OpenLiteSpeed');
    }
  };

  const handleStop = async () => {
    Modal.confirm({
      title: 'Stop OpenLiteSpeed',
      content: 'Are you sure you want to stop OpenLiteSpeed?',
      okText: 'Stop',
      okType: 'danger',
      onOk: async () => {
        try {
          await api.post('/openlitespeed/stop');
          message.success('OpenLiteSpeed stopped');
          fetchStatus();
        } catch (error) {
          message.error('Failed to stop OpenLiteSpeed');
        }
      }
    });
  };

  const handleRestart = async () => {
    try {
      await api.post('/openlitespeed/restart');
      message.success('OpenLiteSpeed restarting');
      fetchStatus();
    } catch (error) {
      message.error('Failed to restart OpenLiteSpeed');
    }
  };

  const handleCreateVirtualHost = async (values) => {
    try {
      await api.post('/openlitespeed/virtual-hosts', values);
      message.success('Virtual host created successfully');
      setModalVisible(false);
      form.resetFields();
      fetchStatus();
    } catch (error) {
      message.error(error.response?.data?.error || 'Failed to create virtual host');
    }
  };

  return (
    <div>
      <Card>
        <h2>OpenLiteSpeed Management</h2>
        <Space direction="vertical" style={{ width: '100%' }}>
          <Space>
            <Button
              type="primary"
              icon={<PlayCircleOutlined />}
              onClick={handleStart}
              disabled={status?.isRunning}
            >
              Start
            </Button>
            <Button
              danger
              icon={<StopOutlined />}
              onClick={handleStop}
              disabled={!status?.isRunning}
            >
              Stop
            </Button>
            <Button
              icon={<ReloadOutlined />}
              onClick={handleRestart}
            >
              Restart
            </Button>
            <Button onClick={fetchStatus}>Refresh</Button>
          </Space>

          {status && (
            <Statistic
              title="Service Status"
              value={status.isRunning ? 'Running' : 'Stopped'}
              valueStyle={{ color: status.isRunning ? '#52c41a' : '#f5222d' }}
            />
          )}
        </Space>
      </Card>

      <Card style={{ marginTop: 16 }}>
        <h3>Virtual Hosts</h3>
        <Button
          type="primary"
          onClick={() => setModalVisible(true)}
          style={{ marginBottom: 16 }}
        >
          Create Virtual Host
        </Button>
        {virtualHosts.length === 0 ? (
          <p>No virtual hosts configured yet.</p>
        ) : (
          <div>
            {virtualHosts.map((host) => (
              <Card key={host.name} size="small" style={{ marginBottom: 8 }}>
                <p><strong>{host.name}</strong> - {host.domain}</p>
                <p>Root: {host.documentRoot}</p>
              </Card>
            ))}
          </div>
        )}
      </Card>

      <Modal
        title="Create Virtual Host"
        visible={modalVisible}
        onOk={() => form.submit()}
        onCancel={() => setModalVisible(false)}
      >
        <Form form={form} onFinish={handleCreateVirtualHost}>
          <Form.Item name="name" label="Virtual Host Name" rules={[{ required: true }]}>
            <Input placeholder="mysite" />
          </Form.Item>
          <Form.Item name="domain" label="Domain" rules={[{ required: true }]}>
            <Input placeholder="example.com" />
          </Form.Item>
          <Form.Item name="documentRoot" label="Document Root" rules={[{ required: true }]}>
            <Input placeholder="/home/user/public_html" />
          </Form.Item>
          <Form.Item name="enableSSL" valuePropName="checked">
            <Checkbox>Enable SSL</Checkbox>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}

export default OpenLiteSpeedManagement;
