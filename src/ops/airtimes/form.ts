import { airtimeCreateSchema, type AirtimeCreate } from './schema'

export type AirtimeFormValues = AirtimeCreate
export const validateAirtimeForm = (values: AirtimeFormValues) =>
  airtimeCreateSchema.safeParse(values)
