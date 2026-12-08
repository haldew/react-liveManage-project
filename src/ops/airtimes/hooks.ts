import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useOpsList } from '@/core/lib'
import { airtimeApi, type AirtimeFilters } from './api'
import type { AirtimeAction, AirtimeCreate } from './schema'

export function useAirtimes(filters: AirtimeFilters) {
  return useOpsList(['airtimes', filters], () => airtimeApi.list(filters))
}

export function useAirtimeMutations() {
  const client = useQueryClient()
  const refresh = () => client.invalidateQueries({ queryKey: ['airtimes'] })
  return {
    create: useMutation({
      mutationFn: (input: AirtimeCreate) => airtimeApi.create(input),
      onSuccess: refresh,
    }),
    act: useMutation({
      mutationFn: ({ id, action }: { id: string; action: AirtimeAction }) =>
        airtimeApi.act(id, action),
      onSuccess: refresh,
    }),
    remove: useMutation({ mutationFn: airtimeApi.remove, onSuccess: refresh }),
  }
}
