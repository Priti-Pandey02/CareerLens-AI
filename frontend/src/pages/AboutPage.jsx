import {
  AlertTriangle,
  ArrowRight,
  Cpu,
  FileSearch,
  Lock,
  Sparkles,
  Target,
} from 'lucide-react'
import Button from '../components/Button'
import { useAuth } from '../hooks/useAuth'

const PIPELINE_STEPS = [
  {
    icon: FileSearch,
    title: 'In-Memory PDF Parsing',
    description:
      'PyMuPDF extracts text from your uploaded PDF in memory. Your resume file and full text are never saved permanently.',
  },
  {
    icon: Cpu,
    title: 'Skill Normalization',
    description:
      'Technical skills and aliases (like JS → JavaScript or ML → Machine Learning) are extracted using boundary-safe matching.',
  },
  {
    icon: Target,
    title: 'Explainable Scoring',
    description:
      'Overall Match Score blends 60% Skill Coverage and 40% TF-IDF Cosine Similarity—without black-box hiring claims.',
  },
]

function AboutPage() {
  const { isAuthenticated } = useAuth()

  return (
    <div className="space-y-10 py-4 sm:py-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
        <div className="inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          About CareerLens AI
        </div>
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Transparent resume matching for every applicant
        </h1>
        <p className="mt-3 max-w-3xl text-base leading-relaxed text-slate-600">
          Students, fresh graduates, and job seekers often guess why a resume
          falls short for a role. CareerLens AI replaces guesswork with a
          clear breakdown of matched skills, missing skills, transferable
          related skills, and lexical alignment.
        </p>
      </section>

      <section className="space-y-5">
        <h2 className="text-xl font-bold text-slate-900">
          How Resume Matching Works
        </h2>
        <div className="grid gap-5 sm:grid-cols-3">
          {PIPELINE_STEPS.map(({ icon: Icon, title, description }) => (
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
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                {description}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2 text-slate-900">
            <Lock className="h-5 w-5 text-indigo-600" aria-hidden="true" />
            <h2 className="text-base font-semibold">Privacy &amp; Data Handling</h2>
          </div>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-slate-600">
            <li>PDF files are validated (max 5 MB) and parsed strictly in memory.</li>
            <li>Original PDFs and full resume text are never stored in MongoDB.</li>
            <li>Only structured analysis results and job descriptions are saved to your private history.</li>
          </ul>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2 text-slate-900">
            <AlertTriangle className="h-5 w-5 text-amber-600" aria-hidden="true" />
            <h2 className="text-base font-semibold">Scope &amp; Limitations</h2>
          </div>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-slate-600">
            <li>TF-IDF similarity measures lexical overlap, not hiring probability.</li>
            <li>Scanned or image-only PDFs without selectable text require OCR before upload.</li>
            <li>Skill detection relies on a curated technical dictionary and never fabricates experience.</li>
          </ul>
        </div>
      </section>

      <section className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-indigo-100 bg-indigo-50/70 p-6 sm:flex-row sm:items-center sm:p-8">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Ready to test your resume?
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Run a match analysis or reach out if you have questions.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button to={isAuthenticated ? '/analyze' : '/register'}>
            Analyze My Resume
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
          <Button to="/contact" variant="secondary">
            Contact Us
          </Button>
        </div>
      </section>
    </div>
  )
}

export default AboutPage
