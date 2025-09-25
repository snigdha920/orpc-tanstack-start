import { createFileRoute } from '@tanstack/react-router'
import { useQuery, useSuspenseQuery } from '@tanstack/react-query'
import { Suspense, useMemo, useState } from 'react'

import { client } from '../lib/orpc'
import { orpcQuery } from '../lib/orpc-query'

export const Route = createFileRoute('/')({
  loader: async () => {
    const [ping, serverInfo] = await Promise.all([
      client.ping(),
      client.serverOnly(),
    ])

    return {
      ping,
      serverInfo,
    }
  },
  component: Index,
})

function Index() {
  const loaderData = Route.useLoaderData()
  const initialTimestamp = useMemo(() => Date.now(), [])
  const pingQuery = useQuery({
    ...orpcQuery.ping.queryOptions(),
    initialData: loaderData.ping,
    initialDataUpdatedAt: initialTimestamp,
  })
  const serverInfoQuery = useQuery({
    ...orpcQuery.serverOnly.queryOptions(),
    initialData: loaderData.serverInfo,
    initialDataUpdatedAt: initialTimestamp,
  })
  const [pingData, setPingData] = useState(loaderData.ping)
  const [serverInfoData, setServerInfoData] = useState(loaderData.serverInfo)
  const [loadingPing, setLoadingPing] = useState(false)
  const [loadingServerInfo, setLoadingServerInfo] = useState(false)

  async function refreshPingFromClient() {
    setLoadingPing(true)
    try {
      const result = await client.ping()
      setPingData(result)
    } finally {
      setLoadingPing(false)
    }
  }

  async function fetchServerInfoFromClient() {
    setLoadingServerInfo(true)
    try {
      const result = await client.serverOnly()
      setServerInfoData(result)
    } finally {
      setLoadingServerInfo(false)
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-slate-950 px-6 text-slate-50">
      <div className="max-w-xl space-y-4 text-center">
        <h1 className="text-3xl font-semibold">TanStack Start + oRPC reproduction</h1>
        <p>
          This page imports the shared oRPC router in the client bundle via{' '}
          <code>src/lib/orpc.ts</code>, matching the docs at{' '}
          <a
            className="text-sky-400 underline"
            href="https://orpc.unnoq.com/docs/adapters/tanstack-start#optimize-ssr"
            target="_blank"
            rel="noreferrer"
          >
            Optimize SSR
          </a>
          . Use the button below to invoke the RPC from the browser.
        </p>
        <div className="grid gap-4">
          <section className="space-y-2">
            <h2 className="text-xl font-medium">Ping procedure</h2>
            <button
              className="rounded bg-sky-500 px-4 py-2 font-medium text-slate-950 transition hover:bg-sky-400"
              disabled={loadingPing}
              onClick={refreshPingFromClient}
            >
              {loadingPing ? 'Calling client.ping()…' : 'Call client.ping() from browser'}
            </button>
            <pre className="overflow-x-auto rounded bg-slate-900 p-4 text-left text-sm">
              {JSON.stringify(pingData, null, 2)}
            </pre>
          </section>

          <section className="space-y-2">
            <h2 className="text-xl font-medium">Server-only procedure</h2>
            <p className="text-sm text-slate-300">
              This handler touches Node APIs (`node:os`, `process.pid`) and should never run in the
              browser. If the shared router import leaks into the client bundle, you&apos;ll see those
              references in the built assets.
            </p>
            <button
              className="rounded bg-emerald-500 px-4 py-2 font-medium text-slate-950 transition hover:bg-emerald-400"
              disabled={loadingServerInfo}
              onClick={fetchServerInfoFromClient}
            >
              {loadingServerInfo
                ? 'Fetching client.serverOnly()…'
                : 'Call client.serverOnly() from browser'}
            </button>
            <pre className="overflow-x-auto rounded bg-slate-900 p-4 text-left text-sm">
              {JSON.stringify(serverInfoData, null, 2)}
            </pre>
          </section>

          <section className="space-y-2">
            <h2 className="text-xl font-medium">TanStack Query integration</h2>
            <p className="text-sm text-slate-300">
              The helpers from <code>@orpc/tanstack-query</code> build typed query options. Below we
              show `useQuery` running on the client with the shared router import, seeded by the
              loader&apos;s initial data.
            </p>
            <div className="grid gap-2 text-left text-sm">
              <div className="rounded bg-slate-900 p-3">
                <div className="flex items-center justify-between gap-4">
                  <strong>useQuery(ping)</strong>
                  <button
                    className="rounded bg-sky-500 px-3 py-1 font-medium text-slate-950 transition hover:bg-sky-400"
                    onClick={() => pingQuery.refetch()}
                  >
                    Refetch
                  </button>
                </div>
                <pre className="mt-2 overflow-x-auto whitespace-pre-wrap">
                  {JSON.stringify(
                    {
                      data: pingQuery.data,
                      status: pingQuery.status,
                      isFetching: pingQuery.isFetching,
                    },
                    null,
                    2,
                  )}
                </pre>
              </div>
              <div className="rounded bg-slate-900 p-3">
                <div className="flex items-center justify-between gap-4">
                  <strong>useQuery(serverOnly)</strong>
                  <button
                    className="rounded bg-emerald-500 px-3 py-1 font-medium text-slate-950 transition hover:bg-emerald-400"
                    onClick={() => serverInfoQuery.refetch()}
                  >
                    Refetch
                  </button>
                </div>
                <pre className="mt-2 overflow-x-auto whitespace-pre-wrap">
                  {JSON.stringify(
                    {
                      data: serverInfoQuery.data,
                      status: serverInfoQuery.status,
                      isFetching: serverInfoQuery.isFetching,
                    },
                    null,
                    2,
                  )}
                </pre>
              </div>
              <Suspense
                fallback={
                  <div className="rounded bg-slate-900 p-3">
                    <strong>useSuspenseQuery(ping)</strong>
                    <pre className="mt-2 overflow-x-auto whitespace-pre-wrap text-slate-400">
                      Suspense fallback…
                    </pre>
                  </div>
                }
              >
                <SuspensePingPanel />
              </Suspense>
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}

function SuspensePingPanel() {
  const query = useSuspenseQuery(orpcQuery.ping.queryOptions())

  return (
    <div className="rounded bg-slate-900 p-3">
      <div className="flex items-center justify-between gap-4">
        <strong>useSuspenseQuery(ping)</strong>
        <button
          className="rounded bg-purple-500 px-3 py-1 font-medium text-slate-950 transition hover:bg-purple-400"
          onClick={() => void query.refetch()}
        >
          Refetch
        </button>
      </div>
      <pre className="mt-2 overflow-x-auto whitespace-pre-wrap">
        {JSON.stringify(
          {
            data: query.data,
            isFetching: query.isFetching,
          },
          null,
          2,
        )}
      </pre>
    </div>
  )
}
