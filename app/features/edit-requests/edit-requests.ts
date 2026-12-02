import { z } from 'zod'
import type { ApiClient } from '~/core/api/api-client'
import { ApiEndpoints } from '~/core/api/endpoints'
import { guard } from '~/core/utils/result'
import type { Result } from '~/core/utils/result'
import { jsonDate, jsonEnum, jsonInt, jsonString, jsonStrings } from '~/core/utils/schema'

export const EDIT_TOPICS = [
  'personalInfo',
  'profile',
  'profileImage',
  'contact',
  'socialAccounts',
  'financialAccounts',
  'documents',
  'other',
] as const
export type EditTopic = (typeof EDIT_TOPICS)[number]

export const EDIT_STATUSES = ['pending', 'approved', 'rejected'] as const
export type EditStatus = (typeof EDIT_STATUSES)[number]

export interface EditRequest {
  id: number
  topic: EditTopic
  message: string
  status: EditStatus
  staffNote: string
  openedFields: string[]
  createdAt: Date | null
}

const editRequestSchema = z
  .object({
    id: jsonInt,
    topic: jsonEnum(EDIT_TOPICS, 'other'),
    message: jsonString,
    status: jsonEnum(EDIT_STATUSES, 'pending'),
    staffNote: jsonString,
    openedFields: jsonStrings,
    createdAt: jsonDate,
  })
  .transform((json): EditRequest => json)

const editRequestsSchema = z.union([
  z.array(editRequestSchema),
  z.object({ results: z.array(editRequestSchema) }).transform((page) => page.results),
])

export const createEditRequestService = (api: ApiClient) => ({
  list: (): Promise<Result<EditRequest[]>> =>
    guard(async () => editRequestsSchema.parse(await api.get(ApiEndpoints.editRequests))),

  submit: (topic: EditTopic, message: string): Promise<Result<EditRequest>> =>
    guard(async () => editRequestSchema.parse(await api.post(ApiEndpoints.editRequests, { body: { topic, message } }))),
})
