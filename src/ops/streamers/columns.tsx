import { Button, Space, type TableColumnsType } from 'antd'
import { StatusBadge } from '@/core/ui'
import type { Streamer } from './schema'

export function streamerColumns(options: {
  writable: boolean
  onEdit: (streamer: Streamer) => void
  onStatus: (streamer: Streamer) => void
}): TableColumnsType<Streamer> {
  return [
    { title: '主播', dataIndex: 'displayName' },
    { title: '房间码', dataIndex: 'roomCode' },
    { title: '等级', dataIndex: 'tier', render: (tier?: string) => tier ?? '—' },
    { title: '状态', dataIndex: 'status', render: (status) => <StatusBadge status={status} /> },
    {
      title: '操作',
      render: (_, streamer) =>
        options.writable ? (
          <Space>
            <Button size="small" onClick={() => options.onEdit(streamer)}>
              编辑
            </Button>
            <Button size="small" onClick={() => options.onStatus(streamer)}>
              {streamer.status === 'active' ? '停用' : '启用'}
            </Button>
          </Space>
        ) : (
          '只读'
        ),
    },
  ]
}
