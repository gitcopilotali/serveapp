import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, message, Space, Card, Tag } from 'antd';
import { PlusOutlined, DeleteOutlined } from '@ant-design/icons';
import api from '../services/api';

function SSLManagement() {
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [form] = Form.useForm();

  useEffect(() => {
    fetchCertificates();
  }, []);

  const fetchCertificates = async () => {
    setLoading(true);
    try {
      const response = await api.get('/ssl/certificates');
      setCertificates(response.data);
    } catch (error) {
      message.error('Failed to fetch SSL certificates');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateCertificate = async (values) => {
    try {
      await api.post('/ssl/certificates', values);
      message.success('SSL certificate request submitted');
      setModalVisible(false);
      form.resetFields();
      fetchCertificates();
    } catch (error) {
      message.error(error.response?.data?.error || 'Failed to create certificate');
    }
  };

  const handleRenew = async (id) => {
    try {
      await api.post(`/ssl/certificates/${id}/renew`);
      message.success('SSL certificate renewal initiated');
      fetchCertificates();
    } catch (error) {
      message.error('Failed to renew certificate');
    }
  };

  const columns = [
    {
      title: 'Domain',
      dataIndex: 'domain',
      key: 'domain'
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status) => {
        let color = 'green';
        if (status === 'pending') color = 'blue';
        if (status === 'expired') color = 'red';
        return <Tag color={color}>{status.toUpperCase()}</Tag>;
      }
    },
    {
      title: 'Expiry Date',
      dataIndex: 'expiryDate',
      key: 'expiryDate',
      render: (date) => date ? new Date(date).toLocaleDateString() : 'N/A'
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <Space>
          <Button onClick={() => handleRenew(record.id)}>Renew</Button>
        </Space>
      )
    }
  ];

  return (
    <Card>
      <h2>SSL Certificate Management</h2>
      <Button
        type="primary"
        icon={<PlusOutlined />}
        onClick={() => setModalVisible(true)}
        style={{ marginBottom: 16 }}
      >
        Request Certificate
      </Button>

      <Table
        dataSource={certificates}
        columns={columns}
        loading={loading}
        rowKey="id"
        pagination={{ pageSize: 10 }}
      />

      <Modal
        title="Request SSL Certificate"
        visible={modalVisible}
        onOk={() => form.submit()}
        onCancel={() => setModalVisible(false)}
      >
        <Form form={form} onFinish={handleCreateCertificate}>
          <Form.Item name="domain" label="Primary Domain" rules={[{ required: true }]}>
            <Input placeholder="example.com" />
          </Form.Item>
          <Form.Item name="subdomains" label="Subdomains (comma separated)">
            <Input placeholder="www,mail,ftp" />
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  );
}

export default SSLManagement;
