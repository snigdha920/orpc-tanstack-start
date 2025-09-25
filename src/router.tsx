import { createRouter } from '@tanstack/react-router'

// Import the generated route tree
import { routeTree } from './routeTree.gen'
import { client } from './lib/orpc'
import { orpcQuery, orpcQuery2 } from './lib/orpc-query'

// Create a new router instance
export const getRouter = () => {
  return createRouter({
    routeTree,
    scrollRestoration: true,
    defaultPreloadStaleTime: 0,
    context: {
      client,
      orpcQuery,
      orpcQuery2,
    },
  })
}
