import { Link } from 'react-router-dom'
import {
  ArrowRight,
  CheckCircle2,
  FileText,
  History,
  Sparkles,
  Target,
} from 'lucide-react'
import { useAuth } from '../hooks/useAuth'

const highlights = [
  {
    icon: Target,
    title: 'Match Score & Coverage',
    description:
      'Measure overall alignment and skill coverage against target job descriptions.',
  },
  {
    icon: CheckCircle2,
    title: 'Skill Gap Insights',
    description:
      'Surface matched, missing, and related skills to focus your resume updates.',
  },
  {
    icon: FileText,
    title: 'Lexical Similarity',
    description:
      'Evaluate TF-IDF cosine similarity between resume content and role requirements.',
  },
]

function HomePage() {
  const { isAuthenticated } = useAuth()

  return (
    <section className="space-y-10 py-6 sm:py-10">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm sm:p-12">
        <div className="inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          Resume &amp; Job Matching
        </div>

        <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          CareerLens AI
        </h1>

        <p className="mt-3 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
          Intelligent Resume &amp; Job Matching Platform. Upload your PDF resume
          and compare it against job descriptions to uncover skill gaps,
          similarity scores, and actionable improvements.
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          {isAuthenticated ? (
            <>
              <Link
                to="/analyze"
                className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700"
              >
                Analyze a Resume
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/history"
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
              >
                <History className="h-4 w-4 text-slate-500" aria-hidden="true" />
                Saved History
              </Link>
            </>
          ) : (
            <>
              <Link
                to="/register"
                className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700"
              >
                Get Started
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
              >
                Sign in
              </Link>
            </>
          )}
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {highlights.map(({ icon: Icon, title, description }) => (
          <div
            key={title}
            className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
              <Icon className="h-5 w-5" aria-hidden="true" />
            </div>
            <h2 className="mt-4 text-base font-semibold text-slate-900">
              {title}
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              {description}
            </p>
          </div>
        ))}
      </div>
    </section>
  )
}

export default HomePage
