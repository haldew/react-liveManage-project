import { Button, Drawer, Form, Input, Select, Space, Typography, message } from 'antd'
import { useState } from 'react'
import { useSession } from '@/core/session-context'
import { useQueryState } from '@/core/lib'
import { QueryTable } from '@/core/ui'
import {
  airtimeColumns,
  useAirtimeMutations,
  useAirtimes,
  validateAirtimeForm,
  type AirtimeFormValues,
} from '@/ops/airtimes'
import { useStreamers } from '@/ops/streamers'

export function AirtimesPage() {
  const { user } = useSession()
  const [query, setQuery] = useQueryState()
  const allowed = ['scheduled', 'live', 'ended', 'cancelled', 'dropped'] as const
  const status = allowed.find((value) => value === query.status) ?? ''
  const list = useAirtimes({ status, page: query.page, pageSize: query.pageSize })
  const streamers = useStreamers({ page: 1, pageSize: 100, status: '', keyword: '' })
  const mutations = useAirtimeMutations()
  const [open, setOpen] = useState(false)
  const [form] = Form.useForm<AirtimeFormValues>()
  const names = Object.fromEntries(
    (streamers.data?.items ?? []).map((item) => [item.id, item.displayName]),
  )
  const report = (operation: Promise<unknown>, success: string) => {
    void operation
      .then(() => message.success(success))
      .catch((error: Error) => message.error(error.message))
  }
  const submit = async (values: AirtimeFormValues) => {
    const parsed = validateAirtimeForm({
      ...values,
      startsAt: new Date(values.startsAt).toISOString(),
      endsAt: new Date(values.endsAt).toISOString(),
    })
    if (!parsed.success) {
      form.setFields(
        parsed.error.issues.map((issue) => ({
          name: issue.path[0] as keyof AirtimeFormValues,
          errors: [issue.message],
        })),
      )
      return
    }
    try {
      await mutations.create.mutateAsync(parsed.data)
      void message.success('场次已创建')
      setOpen(false)
      form.resetFields()
    } catch (error) {
      void message.error(error instanceof Error ? error.message : '创建失败')
    }
  }
  return (
    <>
      <Space style={{ width: '100%', justifyContent: 'space-between' }}>
        <Typography.Title>直播场次</Typography.Title>
        {user?.role === 'admin' ? (
          <Button type="primary" onClick={() => setOpen(true)}>
            新建场次
          </Button>
        ) : null}
      </Space>
      <Select
        aria-label="状态筛选"
        value={query.status || undefined}
        allowClear
        placeholder="全部状态"
        style={{ width: 140, marginBottom: 16 }}
        options={[
          ['scheduled', '待开播'],
          ['live', '直播中'],
          ['ended', '已结束'],
          ['cancelled', '已取消'],
          ['dropped', '已中断'],
        ].map(([value, label]) => ({ value, label }))}
        onChange={(value = '') => setQuery({ status: value, page: 1 })}
      />
      <QueryTable
        rowKey="id"
        dataSource={list.data?.items}
        loading={list.isLoading}
        error={list.error}
        onRetry={() => void list.refetch()}
        columns={airtimeColumns({
          writable: user?.role === 'admin',
          streamerNames: names,
          onAction: (item, action) =>
            report(mutations.act.mutateAsync({ id: item.id, action }), '场次状态已更新'),
          onDelete: (item) => report(mutations.remove.mutateAsync(item.id), '场次已删除'),
        })}
        pagination={{
          current: query.page,
          pageSize: query.pageSize,
          total: list.data?.total,
          onChange: (page, pageSize) => setQuery({ page, pageSize }),
        }}
      />
      <Drawer
        title="新建待开播场次"
        open={open}
        onClose={() => setOpen(false)}
        extra={
          <Button type="primary" onClick={() => form.submit()}>
            创建
          </Button>
        }
      >
        <Form form={form} layout="vertical" onFinish={(value) => void submit(value)}>
          <Form.Item name="streamerId" label="主播" rules={[{ required: true }]}>
            <Select
              options={(streamers.data?.items ?? [])
                .filter((item) => item.status === 'active')
                .map((item) => ({ value: item.id, label: item.displayName }))}
            />
          </Form.Item>
          <Form.Item name="title" label="标题" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="startsAt" label="开始时间" rules={[{ required: true }]}>
            <Input type="datetime-local" />
          </Form.Item>
          <Form.Item name="endsAt" label="结束时间" rules={[{ required: true }]}>
            <Input type="datetime-local" />
          </Form.Item>
        </Form>
      </Drawer>
    </>
  )
}
