import { createTanstackQueryUtils } from '@orpc/tanstack-query'

import { client } from './orpc'

export const orpcQuery = createTanstackQueryUtils(client)
export const orpcQuery2 = createTanstackQueryUtils(client, {
  path: ['orpcQuery2'],
})
