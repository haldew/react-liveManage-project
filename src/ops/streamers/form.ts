import { streamerCreateSchema, type StreamerCreate } from './schema'

export type StreamerFormValues = StreamerCreate
export const validateStreamerForm = (values: StreamerFormValues) =>
  streamerCreateSchema.safeParse(values)
