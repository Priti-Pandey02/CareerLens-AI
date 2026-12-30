import { Link } from 'react-router-dom'
import { FileSearch } from 'lucide-react'

/**
 * Structured SaaS footer for CareerLens AI.
 */
function Footer() {
  return (
    <footer className="border-t border-slate-800 bg-slate-900 text-slate-300">
      <div className="mx-auto grid max-w-[1200px] gap-8 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
        <div className="space-y-3 lg:col-span-2">
          <Link to="/" className="inline-flex items-center gap-2.5 text-white">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
              <FileSearch className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="text-base font-bold tracking-tight">
              CareerLens <span className="text-indigo-400">AI</span>
            </span>
          </Link>
          <p className="max-w-md text-sm leading-relaxed text-slate-400">
            Intelligent Resume &amp; Job Matching Platform built for students,
            fresh graduates, and job seekers. Analyze skill gaps, lexical
            similarity, and tailored improvements with full transparency.
          </p>
        </div>

        <div>
          <h2 className="text-xs font-semibold uppercase tracking-wider text-white">
            Platform
          </h2>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link to="/" className="transition-colors hover:text-white">
                Home
              </Link>
            </li>
            <li>
              <Link to="/analyze" className="transition-colors hover:text-white">
                Analyze Resume
              </Link>
            </li>
            <li>
              <Link to="/history" className="transition-colors hover:text-white">
                Analysis History
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="text-xs font-semibold uppercase tracking-wider text-white">
            Resources
          </h2>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link to="/about" className="transition-colors hover:text-white">
                About CareerLens
              </Link>
            </li>
            <li>
              <Link to="/contact" className="transition-colors hover:text-white">
                Contact &amp; FAQ
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-800">
        <div className="mx-auto flex max-w-[1200px] flex-col items-center justify-between gap-2 px-4 py-5 text-xs text-slate-400 sm:flex-row sm:px-6 lg:px-8">
          <p>CareerLens AI — Intelligent Resume &amp; Job Matching</p>
          <p>PDFs are processed in memory and never stored permanently.</p>
        </div>
      </div>
    </footer>
  )
}

export default Footer
