import { Link } from '@tanstack/react-router'

export default function Header() {
  return (
    <header className="flex items-center justify-center bg-slate-900 py-3 text-slate-200">
      <nav className="flex items-center gap-4 text-sm font-medium">
        <Link to="/" className="rounded px-3 py-1 transition hover:bg-slate-800">
          Home
        </Link>
        <a
          className="rounded px-3 py-1 transition hover:bg-slate-800"
          href="https://orpc.unnoq.com/docs/adapters/tanstack-start"
          rel="noreferrer"
          target="_blank"
        >
          oRPC docs
        </a>
      </nav>
    </header>
  )
}
