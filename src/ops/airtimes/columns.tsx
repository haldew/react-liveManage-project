import { Button, Space, type TableColumnsType } from 'antd'
import { StatusBadge } from '@/core/ui'
import type { Airtime, AirtimeAction } from './schema'

const actions: Record<Airtime['status'], Array<[AirtimeAction, string]>> = {
  scheduled: [
    ['goLive', '开播'],
    ['cancel', '取消'],
  ],
  live: [
    ['end', '结束'],
    ['forceEnd', '强制结束'],
    ['drop', '中断'],
  ],
  dropped: [['end', '结束']],
  ended: [],
  cancelled: [],
}

export function airtimeColumns(options: {
  writable: boolean
  streamerNames: Record<string, string>
  onAction: (airtime: Airtime, action: AirtimeAction) => void
  onDelete: (airtime: Airtime) => void
}): TableColumnsType<Airtime> {
  return [
    { title: '场次', dataIndex: 'title' },
    { title: '主播', dataIndex: 'streamerId', render: (id) => options.streamerNames[id] ?? id },
    {
      title: '计划窗口',
      render: (_, item) =>
        `${new Date(item.startsAt).toLocaleString()} — ${new Date(item.endsAt).toLocaleString()}`,
    },
    { title: '状态', dataIndex: 'status', render: (status) => <StatusBadge status={status} /> },
    {
      title: '操作',
      render: (_, item) =>
        options.writable ? (
          <Space wrap>
            {actions[item.status].map(([action, label]) => (
              <Button key={action} size="small" onClick={() => options.onAction(item, action)}>
                {label}
              </Button>
            ))}
            {item.status === 'ended' || item.status === 'cancelled' ? (
              <Button danger size="small" onClick={() => options.onDelete(item)}>
                删除
              </Button>
            ) : null}
          </Space>
        ) : (
          '只读'
        ),
    },
  ]
}
