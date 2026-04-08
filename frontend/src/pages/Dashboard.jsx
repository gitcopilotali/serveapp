import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Statistic, ProgressBar, Spin, message, Button } from 'antd';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { DesktopOutlined, DatabaseOutlined, AntDesignOutlined, CloudServerOutlined } from '@ant-design/icons';
import api from '../services/api';
import socket from '../services/socket';
import '../styles/Dashboard.css';

function Dashboard() {
  const [stats, setStats] = useState(null);
  const [services, setServices] = useState(null);
  const [loading, setLoading] = useState(true);
  const [systemInfo, setSystemInfo] = useState(null);

  useEffect(() => {
    fetchDashboardData();
    const interval = setInterval(fetchDashboardData, 10000);

    socket.on('connect', () => console.log('Connected to server'));
    socket.on('server-update', (data) => {
      setStats(data.stats);
    });

    return () => {
      clearInterval(interval);
      socket.off('server-update');
    };
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [statsRes, servicesRes, infoRes] = await Promise.all([
        api.get('/server/stats'),
        api.get('/server/services'),
        api.get('/server/info')
      ]);

      setStats(statsRes.data);
      setServices(servicesRes.data);
      setSystemInfo(infoRes.data);
    } catch (error) {
      message.error('Failed to fetch dashboard data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Spin size="large" />;
  }

  const memoryPercent = stats?.memory?.percentage || 0;
  const diskPercent = stats?.disk?.percentage || 0;

  return (
    <div className="dashboard">
      <Row gutter={[24, 24]}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="CPU Usage"
              value={stats?.cpu?.toFixed(1) || 0}
              suffix="%"
              prefix={<DesktopOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Memory Usage"
              value={memoryPercent?.toFixed(1) || 0}
              suffix="%"
              prefix={<DatabaseOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Disk Usage"
              value={diskPercent?.toFixed(1) || 0}
              suffix="%"
              prefix={<AntDesignOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Uptime"
              value={stats?.uptime || 'Unknown'}
              prefix={<CloudServerOutlined />}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[24, 24]} style={{ marginTop: 24 }}>
        <Col xs={24} lg={12}>
          <Card title="Services Status">
            <div className="services-status">
              {services && Object.entries(services).map(([service, status]) => (
                <div key={service} className="service-item">
                  <span>{service.charAt(0).toUpperCase() + service.slice(1)}</span>
                  <span style={{
                    color: status === 'running' ? '#52c41a' : '#ff4d4f',
                    fontWeight: 'bold'
                  }}>
                    {status.toUpperCase()}
                  </span>
                </div>
              ))}
            </div>
          </Card>
        </Col>

        <Col xs={24} lg={12}>
          <Card title="System Information">
            <div className="system-info">
              <p><strong>OS:</strong> {systemInfo?.os || 'Unknown'}</p>
              <p><strong>Hostname:</strong> {systemInfo?.hostname || 'Unknown'}</p>
              <p><strong>Kernel:</strong> {systemInfo?.kernel || 'Unknown'}</p>
              <p><strong>Load Average:</strong> {stats?.loadAverage?.one?.toFixed(2) || 0}</p>
            </div>
          </Card>
        </Col>
      </Row>

      <Row gutter={[24, 24]} style={{ marginTop: 24 }}>
        <Col xs={24}>
          <Card title="Memory Usage">
            <div className="stat-item">
              <p>Used: {((stats?.memory?.used || 0) / 1024 / 1024 / 1024).toFixed(2)} GB / {((stats?.memory?.total || 0) / 1024 / 1024 / 1024).toFixed(2)} GB</p>
              <div style={{ width: '100%', height: 8, backgroundColor: '#f0f0f0', borderRadius: 4, overflow: 'hidden' }}>
                <div style={{ width: `${memoryPercent}%`, height: '100%', backgroundColor: '#1890ff' }} />
              </div>
            </div>
          </Card>
        </Col>

        <Col xs={24}>
          <Card title="Disk Usage">
            <div className="stat-item">
              <p>Used: {((stats?.disk?.used || 0) / 1024 / 1024 / 1024).toFixed(2)} GB / {((stats?.disk?.total || 0) / 1024 / 1024 / 1024).toFixed(2)} GB</p>
              <div style={{ width: '100%', height: 8, backgroundColor: '#f0f0f0', borderRadius: 4, overflow: 'hidden' }}>
                <div style={{ width: `${diskPercent}%`, height: '100%', backgroundColor: '#faad14' }} />
              </div>
            </div>
          </Card>
        </Col>
      </Row>

      <Row gutter={[24, 24]} style={{ marginTop: 24 }}>
        <Col xs={24}>
          <Button type="primary" onClick={fetchDashboardData}>Refresh Dashboard</Button>
        </Col>
      </Row>
    </div>
  );
}

export default Dashboard;
