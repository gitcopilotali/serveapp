import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, InputNumber, message, Space, Card } from 'antd';
import { PlusOutlined, DeleteOutlined } from '@ant-design/icons';
import api from '../services/api';

function EmailManagement() {
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [form] = Form.useForm();

  useEffect(() => {
    fetchAccounts();
  }, []);

  const fetchAccounts = async () => {
    setLoading(true);
    try {
      const response = await api.get('/email');
      setAccounts(response.data);
    } catch (error) {
      message.error('Failed to fetch email accounts');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateAccount = async (values) => {
    try {
      await api.post('/email', values);
      message.success('Email account created successfully');
      setModalVisible(false);
      form.resetFields();
      fetchAccounts();
    } catch (error) {
      message.error(error.response?.data?.error || 'Failed to create account');
    }
  };

  const handleDeleteAccount = async (id) => {
    Modal.confirm({
      title: 'Delete Email Account',
      content: 'Are you sure you want to delete this email account?',
      okText: 'Delete',
      okType: 'danger',
      onOk: async () => {
        try {
          await api.delete(`/email/${id}`);
          message.success('Email account deleted successfully');
          fetchAccounts();
        } catch (error) {
          message.error('Failed to delete account');
        }
      }
    });
  };

  const columns = [
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email'
    },
    {
      title: 'Domain',
      dataIndex: 'domain',
      key: 'domain'
    },
    {
      title: 'Quota (GB)',
      dataIndex: 'quota',
      key: 'quota',
      render: (quota) => (quota / 1024 / 1024 / 1024).toFixed(2)
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <Space>
          <Button danger icon={<DeleteOutlined />} onClick={() => handleDeleteAccount(record.id)} />
        </Space>
      )
    }
  ];

  return (
    <Card>
      <h2>Email Account Management</h2>
      <Button
        type="primary"
        icon={<PlusOutlined />}
        onClick={() => setModalVisible(true)}
        style={{ marginBottom: 16 }}
      >
        Create Email Account
      </Button>

      <Table
        dataSource={accounts}
        columns={columns}
        loading={loading}
        rowKey="id"
        pagination={{ pageSize: 10 }}
      />

      <Modal
        title="Create Email Account"
        visible={modalVisible}
        onOk={() => form.submit()}
        onCancel={() => setModalVisible(false)}
      >
        <Form form={form} onFinish={handleCreateAccount}>
          <Form.Item name="email" label="Email" rules={[{ required: true, type: 'email' }]}>
            <Input placeholder="user@example.com" />
          </Form.Item>
          <Form.Item name="domain" label="Domain" rules={[{ required: true }]}>
            <Input placeholder="example.com" />
          </Form.Item>
          <Form.Item name="password" label="Password" rules={[{ required: true, min: 8 }]}>
            <Input.Password />
          </Form.Item>
          <Form.Item name="quota" label="Quota (GB)" initialValue={1}>
            <InputNumber min={1} />
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  );
}

export default EmailManagement;
