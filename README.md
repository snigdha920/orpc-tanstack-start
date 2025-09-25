# TanStack Start + oRPC SSR Router Reproduction

This repo is a minimal TanStack Start application wired up with oRPC exactly as shown in the [Optimize SSR](https://orpc.unnoq.com/docs/adapters/tanstack-start#optimize-ssr) docs. The goal is to confirm whether importing the shared oRPC `router` from a client module (to enable the SSR shortcut) causes server-only code to land in the browser bundle.

## What's here

- `src/orpc/router.ts` – very small oRPC router (`ping`) plus a `serverOnly` procedure that imports `node:os` and reads `process.pid` so it truly requires a server runtime.
- `src/routes/api/rpc.$.ts` – Start server route that exposes the oRPC handler via `/api/rpc`.
- `src/lib/orpc.ts` – isomorphic client that follows the docs: `createRouterClient` on the server branch and `createORPCClient` on the browser branch, **importing the shared `router`**.
- `src/lib/orpc-query.ts` – oRPC TanStack Query helpers generated via `createTanstackQueryUtils(client)`.
- `src/routes/index.tsx` – page that calls `client.ping()`/`client.serverOnly()` directly and through both `useQuery` and `useSuspenseQuery`, so you can compare loader data, imperative calls, and TanStack Query behaviour.

## Getting started

```bash
bun install
bun run dev
```

Open http://localhost:3000 and use the buttons to call `client.ping()` and `client.serverOnly()` from the browser. The TanStack Query panel (and the React Query Devtools toggle in the bottom-right) show the same procedures resolved via `useQuery`, and a Suspense-wrapped card demonstrates `useSuspenseQuery`.

To run the built SSR output locally:

```bash
bun run build
bun run start
```

## Build and inspect the bundles

```bash
bun run build
```

Artifacts land in `dist/`:

- `dist/client` – browser bundle
- `dist/server` – Start SSR output

To hunt for server-side code that might have leaked into the client bundle, search the built assets, for example:

```bash
rg "pong from oRPC server" dist/client
rg "node:os" dist/client
rg "process.pid" dist/client
```

Seeing the server router code (or its dependencies) inside `dist/client` would confirm that the docs approach pulls server logic into the browser bundle.

Share this repo with anyone curious on Discord—after cloning they only need `bun install` and `bun run dev` / `bun run build` to reproduce the behaviour.
# orpc-tanstack-start
