import React from 'react';
import { Layout, Menu, Button, Dropdown, Space, Badge } from 'antd';
import { DesktopOutlined, FileTextOutlined, SafetyOutlined, MailOutlined, CloudServerOutlined, UserOutlined, LogoutOutlined, DashboardOutlined, MenuFoldOutlined, MenuUnfoldOutlined } from '@ant-design/icons';
import { Link } from 'react-router-dom';
import '../styles/Sidebar.css';

function Sidebar({ user, onLogout }) {
  const [collapsed, setCollapsed] = React.useState(false);

  const menuItems = [
    {
      key: '/',
      icon: <DashboardOutlined />,
      label: <Link to="/">Dashboard</Link>
    },
    {
      key: '/dns',
      icon: <FileTextOutlined />,
      label: <Link to="/dns">DNS Management</Link>
    },
    {
      key: '/websites',
      icon: <DesktopOutlined />,
      label: <Link to="/websites">Websites</Link>
    },
    {
      key: '/ssl',
      icon: <SafetyOutlined />,
      label: <Link to="/ssl">SSL Certificates</Link>
    },
    {
      key: '/email',
      icon: <MailOutlined />,
      label: <Link to="/email">Email Accounts</Link>
    },
    {
      key: '/openlitespeed',
      icon: <CloudServerOutlined />,
      label: <Link to="/openlitespeed">OpenLiteSpeed</Link>
    }
  ];

  const userMenu = [
    {
      key: 'profile',
      icon: <UserOutlined />,
      label: <Link to="/profile">Profile</Link>
    },
    {
      type: 'divider'
    },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: 'Logout',
      onClick: onLogout
    }
  ];

  return (
    <Layout.Sider
      collapsible
      collapsed={collapsed}
      onCollapse={setCollapsed}
      className="sidebar"
      trigger={null}
      width={250}
    >
      <div className="logo">
        <h2 style={{ color: '#fff', margin: 0 }}>
          {collapsed ? 'SMP' : 'Server Manager'}
        </h2>
      </div>

      <Menu
        theme="dark"
        mode="inline"
        items={menuItems}
        style={{ borderRight: 0 }}
      />

      <div className="sidebar-footer">
        <Space direction="vertical" style={{ width: '100%' }}>
          <Dropdown menu={{ items: userMenu }} placement="topLeft">
            <Button type="text" style={{ color: '#fff', width: '100%', textAlign: 'left' }}>
              <UserOutlined /> {!collapsed && user?.email}
            </Button>
          </Dropdown>
          <Button
            type="text"
            onClick={() => setCollapsed(!collapsed)}
            style={{ color: '#fff', width: '100%' }}
          >
            {collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
          </Button>
        </Space>
      </div>
    </Layout.Sider>
  );
}

export default Sidebar;
