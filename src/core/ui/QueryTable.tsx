import { Alert, Button, Empty, Space, Table, type TableProps } from 'antd'

interface QueryTableProps<T extends object> extends TableProps<T> {
  error?: Error | null
  onRetry?: () => void
}

export function QueryTable<T extends object>({
  error,
  onRetry,
  loading,
  locale,
  ...props
}: QueryTableProps<T>) {
  if (error) {
    return (
      <Alert
        type="error"
        showIcon
        title="加载失败"
        description={
          <Space orientation="vertical">
            <span>{error.message}</span>
            {onRetry ? <Button onClick={onRetry}>重试</Button> : null}
          </Space>
        }
      />
    )
  }
  return (
    <Table<T>
      loading={loading}
      locale={{ emptyText: <Empty description="暂无数据" />, ...locale }}
      {...props}
    />
  )
}
