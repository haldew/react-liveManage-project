import { Button, Drawer, Form, Input, Select, Space, Typography, message } from 'antd'
import { useState } from 'react'
import { useSession } from '@/core/session-context'
import { useQueryState } from '@/core/lib'
import { QueryTable } from '@/core/ui'
import {
  streamerColumns,
  useStreamerMutations,
  useStreamers,
  validateStreamerForm,
  type Streamer,
  type StreamerFormValues,
} from '@/ops/streamers'

export function StreamersPage() {
  const { user } = useSession()
  const [query, setQuery] = useQueryState()
  const filters = {
    ...query,
    status: query.status === 'active' || query.status === 'inactive' ? query.status : '',
  } as const
  const list = useStreamers(filters)
  const mutations = useStreamerMutations()
  const [editing, setEditing] = useState<Streamer | null>()
  const [form] = Form.useForm<StreamerFormValues>()
  const close = () => {
    setEditing(undefined)
    form.resetFields()
  }
  const submit = async (values: StreamerFormValues) => {
    const parsed = validateStreamerForm(values)
    if (!parsed.success) {
      form.setFields(
        parsed.error.issues.map((issue) => ({
          name: issue.path[0] as keyof StreamerFormValues,
          errors: [issue.message],
        })),
      )
      return
    }
    try {
      if (editing) await mutations.update.mutateAsync({ id: editing.id, input: parsed.data })
      else await mutations.create.mutateAsync(parsed.data)
      void message.success(editing ? '主播已更新' : '主播已创建')
      close()
    } catch (error) {
      void message.error(error instanceof Error ? error.message : '保存失败')
    }
  }
  return (
    <>
      <Space style={{ width: '100%', justifyContent: 'space-between' }}>
        <Typography.Title>主播管理</Typography.Title>
        {user?.role === 'admin' ? (
          <Button type="primary" onClick={() => setEditing(null)}>
            新建主播
          </Button>
        ) : null}
      </Space>
      <Space style={{ marginBottom: 16 }}>
        <Input.Search
          placeholder="搜索主播或房间码"
          defaultValue={query.keyword}
          onSearch={(keyword) => setQuery({ keyword, page: 1 })}
        />
        <Select
          aria-label="状态筛选"
          value={query.status || undefined}
          allowClear
          placeholder="全部状态"
          style={{ width: 140 }}
          options={[
            { value: 'active', label: '启用' },
            { value: 'inactive', label: '停用' },
          ]}
          onChange={(status = '') => setQuery({ status, page: 1 })}
        />
      </Space>
      <QueryTable
        rowKey="id"
        dataSource={list.data?.items}
        columns={streamerColumns({
          writable: user?.role === 'admin',
          onEdit: (streamer) => {
            setEditing(streamer)
            form.setFieldsValue(streamer)
          },
          onStatus: (streamer) =>
            void mutations.setStatus
              .mutateAsync({
                id: streamer.id,
                status: streamer.status === 'active' ? 'inactive' : 'active',
              })
              .catch((error: Error) => message.error(error.message)),
        })}
        loading={list.isLoading}
        error={list.error}
        onRetry={() => void list.refetch()}
        pagination={{
          current: query.page,
          pageSize: query.pageSize,
          total: list.data?.total,
          onChange: (page, pageSize) => setQuery({ page, pageSize }),
        }}
      />
      <Drawer
        title={editing ? '编辑主播' : '新建主播'}
        open={editing !== undefined}
        onClose={close}
        extra={
          <Button type="primary" onClick={() => form.submit()}>
            保存
          </Button>
        }
      >
        <Form
          form={form}
          layout="vertical"
          initialValues={{ status: 'active' }}
          onFinish={(value) => void submit(value)}
        >
          <Form.Item name="displayName" label="显示名" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="roomCode" label="房间码" rules={[{ required: true }]}>
            <Input placeholder="LIVE-1234 或字母数字" />
          </Form.Item>
          <Form.Item name="tier" label="等级">
            <Select allowClear options={['S', 'A', 'B'].map((value) => ({ value }))} />
          </Form.Item>
          <Form.Item name="status" label="状态">
            <Select
              options={[
                { value: 'active', label: '启用' },
                { value: 'inactive', label: '停用' },
              ]}
            />
          </Form.Item>
        </Form>
      </Drawer>
    </>
  )
}
