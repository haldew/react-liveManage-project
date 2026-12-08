import { apiErrorSchema, type ErrorCode } from './contracts'

export class HttpError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: ErrorCode,
    message: string,
    public readonly fields?: Record<string, string>,
  ) {
    super(message)
    this.name = 'HttpError'
  }

  static async fromResponse(response: Response) {
    const body = apiErrorSchema.parse(await response.json())
    return new HttpError(response.status, body.code, body.message, body.fields)
  }
}
