import {
  AlertTriangle,
  CheckCircle2,
  FileText,
  Info,
  Lightbulb,
  Link2,
  Target,
  XCircle,
} from 'lucide-react'

const PRIORITY_STYLES = {
  high: 'bg-rose-50 text-rose-700 border-rose-200',
  medium: 'bg-amber-50 text-amber-700 border-amber-200',
  low: 'bg-slate-100 text-slate-700 border-slate-200',
}

function formatScore(value, available) {
  if (!available || value === null || value === undefined) {
    return 'Unavailable'
  }
  return `${value}%`
}

function formatDate(dateString) {
  if (!dateString) return ''
  return new Date(dateString).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

/**
 * Displays a complete resume-vs-job analysis result including scores,
 * matched/missing/related skills, recommendations, and PDF metadata.
 */
function AnalysisReport({ analysis }) {
  if (!analysis) return null

  const {
    jobTitle = 'Untitled Role',
    createdAt,
    matchScore,
    overallScoreAvailable,
    overallScoreNote,
    skillCoverage,
    skillCoverageAvailable,
    skillCoverageNote,
    semanticSimilarity,
    similarityMethodNote,
    matchedSkills = [],
    missingSkills = [],
    relatedSkills = [],
    jobSkills = [],
    recommendations = [],
    metadata,
  } = analysis

  return (
    <div className="space-y-6">
      {/* Summary Header */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-xl font-bold text-slate-900">{jobTitle}</h2>
            <p className="mt-1 text-sm text-slate-500">
              {createdAt ? `Analyzed on ${formatDate(createdAt)}` : 'Analysis Summary'}
              {metadata?.pageCount
                ? ` · ${metadata.pageCount} page${metadata.pageCount > 1 ? 's' : ''} · ${metadata.wordCount} words`
                : ''}
            </p>
          </div>
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700">
            <Target className="h-3.5 w-3.5" aria-hidden="true" />
            {matchedSkills.length} / {jobSkills.length} Required Skills Matched
          </span>
        </div>

        {/* Score Cards */}
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Overall Match Score
            </p>
            <p className="mt-2 text-2xl font-bold text-slate-900">
              {formatScore(matchScore, overallScoreAvailable)}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {overallScoreAvailable
                ? 'Weighted: 60% skill coverage + 40% text similarity'
                : overallScoreNote || 'Unavailable without recognized job skills'}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Skill Coverage
            </p>
            <p className="mt-2 text-2xl font-bold text-slate-900">
              {formatScore(skillCoverage, skillCoverageAvailable)}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {skillCoverageAvailable
                ? `${matchedSkills.length} of ${jobSkills.length} recognized JD skills`
                : skillCoverageNote || 'No recognized technical skills in JD'}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Text Similarity (TF-IDF)
            </p>
            <p className="mt-2 text-2xl font-bold text-slate-900">
              {semanticSimilarity ?? 0}%
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Lexical cosine similarity baseline
            </p>
          </div>
        </div>

        {similarityMethodNote && (
          <div className="mt-4 flex items-start gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
            <span>{similarityMethodNote}</span>
          </div>
        )}
      </div>

      {/* Skills Breakdown */}
      <div className="grid gap-5 lg:grid-cols-3">
        {/* Matched Skills */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-emerald-600" aria-hidden="true" />
            <h3 className="text-sm font-semibold text-slate-900">
              Matched Skills ({matchedSkills.length})
            </h3>
          </div>
          {matchedSkills.length > 0 ? (
            <div className="mt-3 flex flex-wrap gap-2">
              {matchedSkills.map((skill) => (
                <span
                  key={skill}
                  className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700"
                >
                  {skill}
                </span>
              ))}
            </div>
          ) : (
            <p className="mt-3 text-sm text-slate-500">
              No exact skill matches found.
            </p>
          )}
        </div>

        {/* Missing Skills */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2">
            <XCircle className="h-5 w-5 text-rose-600" aria-hidden="true" />
            <h3 className="text-sm font-semibold text-slate-900">
              Missing Skills ({missingSkills.length})
            </h3>
          </div>
          {missingSkills.length > 0 ? (
            <div className="mt-3 flex flex-wrap gap-2">
              {missingSkills.map((skill) => (
                <span
                  key={skill}
                  className="rounded-full border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-700"
                >
                  {skill}
                </span>
              ))}
            </div>
          ) : (
            <p className="mt-3 text-sm text-slate-500">
              No missing recognized skills.
            </p>
          )}
        </div>

        {/* Related Skills */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2">
            <Link2 className="h-5 w-5 text-amber-600" aria-hidden="true" />
            <h3 className="text-sm font-semibold text-slate-900">
              Related Skills ({relatedSkills.length})
            </h3>
          </div>
          {relatedSkills.length > 0 ? (
            <ul className="mt-3 space-y-2.5">
              {relatedSkills.map((item) => (
                <li
                  key={item.requiredSkill}
                  className="rounded-lg border border-amber-200 bg-amber-50/70 p-2.5 text-xs"
                >
                  <p className="font-semibold text-amber-900">
                    {item.requiredSkill}
                  </p>
                  <p className="mt-0.5 text-amber-800">{item.reason}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-sm text-slate-500">
              No related bridge skills identified.
            </p>
          )}
        </div>
      </div>

      {/* Recommendations */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-2">
          <Lightbulb className="h-5 w-5 text-indigo-600" aria-hidden="true" />
          <h3 className="text-base font-semibold text-slate-900">
            Actionable Recommendations
          </h3>
        </div>

        {recommendations.length > 0 ? (
          <ul className="mt-4 space-y-3">
            {recommendations.map((rec, index) => {
              const priorityClass =
                PRIORITY_STYLES[rec.priority] || PRIORITY_STYLES.medium
              return (
                <li
                  key={`${rec.category}-${index}`}
                  className="rounded-xl border border-slate-200 bg-slate-50/60 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-slate-900">
                      {rec.title}
                    </p>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize ${priorityClass}`}
                    >
                      {rec.priority} priority
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                    {rec.reason}
                  </p>
                </li>
              )
            })}
          </ul>
        ) : (
          <div className="mt-4 flex items-center gap-2 text-sm text-slate-500">
            <AlertTriangle className="h-4 w-4 text-slate-400" aria-hidden="true" />
            <span>No recommendations available for this analysis.</span>
          </div>
        )}
      </div>

      {/* Job Description Snapshot */}
      {analysis.jobDescription && (
        <details className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <summary className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-slate-800">
            <FileText className="h-4 w-4 text-slate-500" aria-hidden="true" />
            View Submitted Job Description
          </summary>
          <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-600">
            {analysis.jobDescription}
          </p>
        </details>
      )}
    </div>
  )
}

export default AnalysisReport
