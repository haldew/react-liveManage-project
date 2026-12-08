import { Button, Layout, Menu, Space, Tag, Typography } from 'antd'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { useSession } from '@/core/session-context'

export function AppLayout() {
  const { pathname } = useLocation()
  const { user, logout } = useSession()
  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Layout.Sider theme="light">
        <Typography.Title level={4} style={{ padding: 16 }}>
          直播运营
        </Typography.Title>
        <Menu
          selectedKeys={[pathname]}
          items={[
            { key: '/streamers', label: <Link to="/streamers">主播</Link> },
            { key: '/airtimes', label: <Link to="/airtimes">场次</Link> },
          ]}
        />
      </Layout.Sider>
      <Layout>
        <Layout.Header style={{ background: '#fff', display: 'flex', justifyContent: 'flex-end' }}>
          <Space>
            <span>{user?.email}</span>
            <Tag color={user?.role === 'admin' ? 'blue' : 'default'}>
              {user?.role === 'admin' ? '管理员' : '观察员'}
            </Tag>
            <Button onClick={() => void logout()}>退出</Button>
          </Space>
        </Layout.Header>
        <Layout.Content style={{ padding: 24 }}>
          <Outlet />
        </Layout.Content>
      </Layout>
    </Layout>
  )
}
