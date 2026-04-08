import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, Checkbox, message, Space, Card } from 'antd';
import { PlusOutlined, DeleteOutlined } from '@ant-design/icons';
import api from '../services/api';

function WebsiteManagement() {
  const [websites, setWebsites] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [form] = Form.useForm();

  useEffect(() => {
    fetchWebsites();
  }, []);

  const fetchWebsites = async () => {
    setLoading(true);
    try {
      const response = await api.get('/website');
      setWebsites(response.data);
    } catch (error) {
      message.error('Failed to fetch websites');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateWebsite = async (values) => {
    try {
      await api.post('/website', values);
      message.success('Website created successfully');
      setModalVisible(false);
      form.resetFields();
      fetchWebsites();
    } catch (error) {
      message.error(error.response?.data?.error || 'Failed to create website');
    }
  };

  const handleDeleteWebsite = async (id) => {
    Modal.confirm({
      title: 'Delete Website',
      content: 'Are you sure you want to delete this website?',
      okText: 'Delete',
      okType: 'danger',
      onOk: async () => {
        try {
          await api.delete(`/website/${id}`);
          message.success('Website deleted successfully');
          fetchWebsites();
        } catch (error) {
          message.error('Failed to delete website');
        }
      }
    });
  };

  const columns = [
    {
      title: 'Domain',
      dataIndex: 'domain',
      key: 'domain'
    },
    {
      title: 'Document Root',
      dataIndex: 'documentRoot',
      key: 'documentRoot'
    },
    {
      title: 'PHP Version',
      dataIndex: 'phpVersion',
      key: 'phpVersion'
    },
    {
      title: 'SSL',
      dataIndex: 'sslEnabled',
      key: 'sslEnabled',
      render: (ssl) => ssl ? 'Active' : 'Inactive'
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status'
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <Space>
          <Button danger icon={<DeleteOutlined />} onClick={() => handleDeleteWebsite(record.id)} />
        </Space>
      )
    }
  ];

  return (
    <Card>
      <h2>Website Management</h2>
      <Button
        type="primary"
        icon={<PlusOutlined />}
        onClick={() => setModalVisible(true)}
        style={{ marginBottom: 16 }}
      >
        Create Website
      </Button>

      <Table
        dataSource={websites}
        columns={columns}
        loading={loading}
        rowKey="id"
        pagination={{ pageSize: 10 }}
      />

      <Modal
        title="Create Website"
        visible={modalVisible}
        onOk={() => form.submit()}
        onCancel={() => setModalVisible(false)}
      >
        <Form form={form} onFinish={handleCreateWebsite}>
          <Form.Item name="domain" label="Domain" rules={[{ required: true }]}>
            <Input placeholder="example.com" />
          </Form.Item>
          <Form.Item name="documentRoot" label="Document Root" rules={[{ required: true }]}>
            <Input placeholder="/home/user/public_html" />
          </Form.Item>
          <Form.Item name="phpVersion" label="PHP Version">
            <Input placeholder="7.4" />
          </Form.Item>
          <Form.Item name="sslEnabled" valuePropName="checked">
            <Checkbox>Enable SSL</Checkbox>
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  );
}

export default WebsiteManagement;
