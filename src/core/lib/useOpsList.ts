import { keepPreviousData, useQuery, type QueryKey } from '@tanstack/react-query'

export interface PagedResult<T> {
  items: T[]
  total: number
  page: number
  pageSize: number
}

export function useOpsList<T>(queryKey: QueryKey, queryFn: () => Promise<PagedResult<T>>) {
  return useQuery({ queryKey, queryFn, placeholderData: keepPreviousData })
}
