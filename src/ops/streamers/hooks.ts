import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useOpsList } from '@/core/lib'
import { streamerApi, type StreamerFilters } from './api'
import type { Streamer, StreamerCreate } from './schema'

export function useStreamers(filters: StreamerFilters) {
  return useOpsList(['streamers', filters], () => streamerApi.list(filters))
}

export function useStreamerMutations() {
  const client = useQueryClient()
  const refresh = () => client.invalidateQueries({ queryKey: ['streamers'] })
  return {
    create: useMutation({ mutationFn: streamerApi.create, onSuccess: refresh }),
    update: useMutation({
      mutationFn: ({ id, input }: { id: string; input: Partial<StreamerCreate> }) =>
        streamerApi.update(id, input),
      onSuccess: refresh,
    }),
    setStatus: useMutation({
      mutationFn: ({ id, status }: { id: string; status: Streamer['status'] }) =>
        streamerApi.setStatus(id, status),
      onSuccess: refresh,
    }),
  }
}
