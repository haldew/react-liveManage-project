import { Tag } from 'antd'
import type { Airtime, Streamer } from '@/core/http/contracts'

const labels = {
  active: ['green', '启用'],
  inactive: ['default', '停用'],
  scheduled: ['blue', '待开播'],
  live: ['red', '直播中'],
  ended: ['green', '已结束'],
  cancelled: ['default', '已取消'],
  dropped: ['orange', '已中断'],
} as const

export function StatusBadge({ status }: { status: Streamer['status'] | Airtime['status'] }) {
  const [color, label] = labels[status]
  return <Tag color={color}>{label}</Tag>
}
