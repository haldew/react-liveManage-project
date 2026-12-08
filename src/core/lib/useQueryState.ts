import { useSearchParams } from 'react-router-dom'

export interface QueryState {
  keyword: string
  status: string
  page: number
  pageSize: number
}

export function useQueryState() {
  const [params, setParams] = useSearchParams()
  const state: QueryState = {
    keyword: params.get('keyword') ?? '',
    status: params.get('status') ?? '',
    page: Math.max(1, Number(params.get('page')) || 1),
    pageSize: Math.max(1, Number(params.get('pageSize')) || 10),
  }
  const update = (patch: Partial<QueryState>) => {
    const next = { ...state, ...patch }
    const values: Record<string, string> = {}
    if (next.keyword) values.keyword = next.keyword
    if (next.status) values.status = next.status
    if (next.page > 1) values.page = String(next.page)
    if (next.pageSize !== 10) values.pageSize = String(next.pageSize)
    setParams(values)
  }
  return [state, update] as const
}
