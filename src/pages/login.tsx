import { Button, Card, Form, Input, Space, Typography, message } from 'antd'
import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useSession } from '@/core/session-context'

export function LoginPage() {
  const { user, login } = useSession()
  const navigate = useNavigate()
  const location = useLocation()
  const [pending, setPending] = useState(false)
  if (user) return <Navigate to="/streamers" replace />
  const submit = async (email: string, password: string) => {
    setPending(true)
    try {
      await login(email, password)
      const from = (location.state as { from?: string } | null)?.from ?? '/streamers'
      navigate(from, { replace: true })
    } catch (error) {
      void message.error(error instanceof Error ? error.message : '登录失败')
    } finally {
      setPending(false)
    }
  }
  return (
    <Card style={{ width: 420, margin: '12vh auto' }}>
      <Typography.Title level={2}>直播运营控制台</Typography.Title>
      <Form
        layout="vertical"
        initialValues={{ email: 'admin@live-ops.test', password: 'Admin#Live01' }}
        onFinish={(values: { email: string; password: string }) =>
          void submit(values.email, values.password)
        }
      >
        <Form.Item name="email" label="邮箱" rules={[{ required: true }]}>
          <Input />
        </Form.Item>
        <Form.Item name="password" label="密码" rules={[{ required: true }]}>
          <Input.Password />
        </Form.Item>
        <Space wrap>
          <Button type="primary" htmlType="submit" loading={pending}>
            登录
          </Button>
          <Button onClick={() => void submit('admin@live-ops.test', 'Admin#Live01')}>
            管理员快捷登录
          </Button>
          <Button onClick={() => void submit('viewer@live-ops.test', 'View#Only02')}>
            观察员快捷登录
          </Button>
        </Space>
      </Form>
    </Card>
  )
}
