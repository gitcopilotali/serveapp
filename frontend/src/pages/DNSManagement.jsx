import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, Select, message, Space, Card } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import api from '../services/api';

function DNSManagement() {
  const [zones, setZones] = useState([]);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [recordModalVisible, setRecordModalVisible] = useState(false);
  const [selectedZone, setSelectedZone] = useState(null);
  const [form] = Form.useForm();
  const [recordForm] = Form.useForm();

  useEffect(() => {
    fetchZones();
  }, []);

  const fetchZones = async () => {
    setLoading(true);
    try {
      const response = await api.get('/dns/zones');
      setZones(response.data);
    } catch (error) {
      message.error('Failed to fetch DNS zones');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateZone = async (values) => {
    try {
      await api.post('/dns/zones', values);
      message.success('DNS zone created successfully');
      setModalVisible(false);
      form.resetFields();
      fetchZones();
    } catch (error) {
      message.error(error.response?.data?.error || 'Failed to create zone');
    }
  };

  const handleAddRecord = async (values) => {
    try {
      await api.post('/dns/records', {
        ...values,
        zoneId: selectedZone?.id
      });
      message.success('DNS record added successfully');
      setRecordModalVisible(false);
      recordForm.resetFields();
      fetchZones();
    } catch (error) {
      message.error(error.response?.data?.error || 'Failed to add record');
    }
  };

  const handleDeleteRecord = async (recordId) => {
    Modal.confirm({
      title: 'Delete Record',
      content: 'Are you sure you want to delete this DNS record?',
      okText: 'Delete',
      okType: 'danger',
      onOk: async () => {
        try {
          await api.delete(`/dns/records/${recordId}`);
          message.success('Record deleted successfully');
          fetchZones();
        } catch (error) {
          message.error('Failed to delete record');
        }
      }
    });
  };

  const zoneColumns = [
    {
      title: 'Domain',
      dataIndex: 'domain',
      key: 'domain'
    },
    {
      title: 'Nameserver 1',
      dataIndex: 'nameserver1',
      key: 'nameserver1'
    },
    {
      title: 'Nameserver 2',
      dataIndex: 'nameserver2',
      key: 'nameserver2'
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <Space>
          <Button type="primary" onClick={() => {
            setSelectedZone(record);
            setRecordModalVisible(true);
          }}>
            Add Record
          </Button>
          <Button danger onClick={() => handleDeleteZone(record.id)}>Delete</Button>
        </Space>
      )
    }
  ];

  const recordColumns = (zone) => [
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name'
    },
    {
      title: 'Type',
      dataIndex: 'type',
      key: 'type'
    },
    {
      title: 'Value',
      dataIndex: 'value',
      key: 'value'
    },
    {
      title: 'TTL',
      dataIndex: 'ttl',
      key: 'ttl'
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <Space>
          <Button icon={<DeleteOutlined />} onClick={() => handleDeleteRecord(record.id)} />
        </Space>
      )
    }
  ];

  return (
    <div>
      <Card>
        <h2>DNS Zones</h2>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => setModalVisible(true)}
          style={{ marginBottom: 16 }}
        >
          Create Zone
        </Button>

        <Table
          dataSource={zones}
          columns={zoneColumns}
          loading={loading}
          rowKey="id"
          pagination={{ pageSize: 10 }}
        />
      </Card>

      {selectedZone && (
        <Card style={{ marginTop: 16 }}>
          <h3>Records for {selectedZone.domain}</h3>
          <Table
            dataSource={selectedZone.DNSRecords || []}
            columns={recordColumns(selectedZone)}
            rowKey="id"
            pagination={{ pageSize: 10 }}
          />
        </Card>
      )}

      <Modal
        title="Create DNS Zone"
        visible={modalVisible}
        onOk={() => form.submit()}
        onCancel={() => setModalVisible(false)}
      >
        <Form form={form} onFinish={handleCreateZone}>
          <Form.Item name="domain" label="Domain" rules={[{ required: true }]}>
            <Input placeholder="example.com" />
          </Form.Item>
          <Form.Item name="nameserver1" label="Nameserver 1" rules={[{ required: true }]}>
            <Input placeholder="ns1.example.com" />
          </Form.Item>
          <Form.Item name="nameserver2" label="Nameserver 2" rules={[{ required: true }]}>
            <Input placeholder="ns2.example.com" />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="Add DNS Record"
        visible={recordModalVisible}
        onOk={() => recordForm.submit()}
        onCancel={() => setRecordModalVisible(false)}
      >
        <Form form={recordForm} onFinish={handleAddRecord}>
          <Form.Item name="name" label="Name" rules={[{ required: true }]}>
            <Input placeholder="www" />
          </Form.Item>
          <Form.Item name="type" label="Type" rules={[{ required: true }]}>
            <Select options={[
              { label: 'A', value: 'A' },
              { label: 'AAAA', value: 'AAAA' },
              { label: 'CNAME', value: 'CNAME' },
              { label: 'MX', value: 'MX' },
              { label: 'TXT', value: 'TXT' },
              { label: 'SRV', value: 'SRV' },
              { label: 'NS', value: 'NS' }
            ]} />
          </Form.Item>
          <Form.Item name="value" label="Value" rules={[{ required: true }]}>
            <Input placeholder="192.168.1.1" />
          </Form.Item>
          <Form.Item name="ttl" label="TTL" initialValue={3600}>
            <Input type="number" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}

export default DNSManagement;
