import {
  ArrowRight,
  CheckCircle2,
  FileText,
  FileUp,
  History,
  Lightbulb,
  ShieldCheck,
  Sparkles,
  Target,
} from 'lucide-react'
import Button from '../components/Button'
import { useAuth } from '../hooks/useAuth'

const STEPS = [
  {
    step: '01',
    icon: FileUp,
    title: 'Upload PDF Resume',
    description:
      'Select a text-based PDF resume (up to 5 MB). Files are parsed in memory without permanent storage.',
  },
  {
    step: '02',
    icon: FileText,
    title: 'Add Job Description',
    description:
      'Paste the target role description so CareerLens AI can extract required skills and context.',
  },
  {
    step: '03',
    icon: Target,
    title: 'Get Actionable Insights',
    description:
      'Review your match score, matched/missing/related skills, and prioritized recommendations.',
  },
]

const FEATURES = [
  {
    icon: Target,
    title: 'Weighted Match Score',
    description:
      'Combines 60% skill coverage and 40% TF-IDF lexical similarity for an explainable score.',
  },
  {
    icon: CheckCircle2,
    title: 'Skill Gap Breakdown',
    description:
      'Separates exact matches, missing skills, and transferable related skills clearly.',
  },
  {
    icon: Lightbulb,
    title: 'Evidence-Based Tips',
    description:
      'Prioritized recommendations grounded strictly in your resume and job text.',
  },
]

const WHY_ITEMS = [
  {
    icon: ShieldCheck,
    title: 'Privacy-First Processing',
    description:
      'Resumes are processed in memory via PyMuPDF and never saved to disk or MongoDB.',
  },
  {
    icon: Sparkles,
    title: 'Transparent Scoring',
    description:
      'No black-box hiring claims—every score and recommendation explains its exact basis.',
  },
  {
    icon: History,
    title: 'Track Your Progress',
    description:
      'Save past analyses to compare how tailored resume edits improve role alignment.',
  },
]

function HomePage() {
  const { isAuthenticated } = useAuth()

  return (
    <div className="space-y-14 pt-2 pb-6 sm:space-y-16 sm:pt-4 sm:pb-10">
      {/* Hero Section */}
      <section className="grid items-center gap-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10 lg:grid-cols-12 lg:gap-12 lg:p-12">
        <div className="space-y-5 lg:col-span-7">
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50 px-3.5 py-1.5 text-xs font-semibold text-indigo-700">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Built for Students, Graduates &amp; Job Seekers
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:text-[2.75rem] lg:leading-[1.15]">
            Understand Your Resume.{' '}
            <span className="text-indigo-600">Match Your Career Goals.</span>
          </h1>

          <p className="max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
            Analyze your PDF resume against any job description in seconds.
            Discover matched skills, spot gaps early, and get clear, actionable
            recommendations before you apply.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            {isAuthenticated ? (
              <>
                <Button to="/analyze" size="lg">
                  Analyze My Resume
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
                <Button to="/history" variant="secondary" size="lg">
                  <History className="h-4 w-4 text-slate-500" aria-hidden="true" />
                  View History
                </Button>
              </>
            ) : (
              <>
                <Button to="/register" size="lg">
                  Analyze My Resume
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
                <Button to="/login" variant="secondary" size="lg">
                  Sign in
                </Button>
              </>
            )}
          </div>
        </div>

        {/* Illustrative Product Preview */}
        <div className="lg:col-span-5">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 shadow-inner">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
                  Sample Preview
                </p>
                <p className="text-sm font-semibold text-slate-900">
                  Backend Software Engineer
                </p>
              </div>
              <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
                78% Match
              </span>
            </div>

            <div className="mt-4 space-y-3">
              <div>
                <div className="flex justify-between text-xs font-medium text-slate-600">
                  <span>Skill Coverage</span>
                  <span className="text-slate-900">80%</span>
                </div>
                <div className="mt-1.5 h-2 rounded-full bg-slate-200">
                  <div className="h-2 w-4/5 rounded-full bg-indigo-600" />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium text-slate-600">
                  <span>Text Similarity (TF-IDF)</span>
                  <span className="text-slate-900">75%</span>
                </div>
                <div className="mt-1.5 h-2 rounded-full bg-slate-200">
                  <div className="h-2 w-3/4 rounded-full bg-indigo-400" />
                </div>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-1.5 border-t border-slate-200 pt-4">
              <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                Python
              </span>
              <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                FastAPI
              </span>
              <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                Docker
              </span>
              <span className="rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-xs font-medium text-rose-700">
                Missing: PostgreSQL
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="space-y-6">
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
            How It Works
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Three steps to clearer resume feedback
          </h2>
        </div>

        <div className="grid gap-5 sm:grid-cols-3">
          {STEPS.map(({ step, icon: Icon, title, description }) => (
            <div
              key={step}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="text-xs font-bold text-slate-400">{step}</span>
              </div>
              <h3 className="mt-4 text-base font-semibold text-slate-900">
                {title}
              </h3>
              <p className="mt-2 text-[15px] leading-relaxed text-slate-600">
                {description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Key Features */}
      <section className="space-y-6">
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
            Key Features
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Built for clarity, not guesswork
          </h2>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, description }) => (
            <div
              key={title}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="mt-4 text-base font-semibold text-slate-900">
                {title}
              </h3>
              <p className="mt-2 text-[15px] leading-relaxed text-slate-600">
                {description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Why CareerLens AI */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
            Why CareerLens AI
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            Honest matching you can inspect and act on
          </h2>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-3">
          {WHY_ITEMS.map(({ icon: Icon, title, description }) => (
            <div key={title} className="space-y-2">
              <div className="flex items-center gap-2 text-slate-900">
                <Icon className="h-5 w-5 text-indigo-600" aria-hidden="true" />
                <h3 className="text-base font-semibold">{title}</h3>
              </div>
              <p className="text-[15px] leading-relaxed text-slate-600">
                {description}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

export default HomePage
