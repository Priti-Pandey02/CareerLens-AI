import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FileSearch,
  Loader2,
  Plus,
  Trash2,
} from 'lucide-react'
import Button from '../components/Button'
import { deleteAnalysis, getAnalyses } from '../services/analysisService'

const PAGE_LIMIT = 8

function formatDate(dateString) {
  if (!dateString) return ''
  return new Date(dateString).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

function getScoreBadgeClasses(score, available) {
  if (!available || score === null || score === undefined) {
    return 'border-slate-200 bg-slate-100 text-slate-600'
  }
  if (score >= 70) {
    return 'border-emerald-200 bg-emerald-50 text-emerald-700'
  }
  if (score >= 45) {
    return 'border-amber-200 bg-amber-50 text-amber-700'
  }
  return 'border-rose-200 bg-rose-50 text-rose-700'
}

function HistoryPage() {
  const [analyses, setAnalyses] = useState([])
  const [pagination, setPagination] = useState({
    page: 1,
    limit: PAGE_LIMIT,
    total: 0,
    totalPages: 0,
  })
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [confirmDeleteId, setConfirmDeleteId] = useState(null)
  const [deletingId, setDeletingId] = useState(null)

  const fetchHistoryPage = useCallback(async (targetPage) => {
    const res = await getAnalyses({ page: targetPage, limit: PAGE_LIMIT })
    setAnalyses(res.data?.analyses || [])
    setPagination(
      res.data?.pagination || {
        page: targetPage,
        limit: PAGE_LIMIT,
        total: 0,
        totalPages: 0,
      }
    )
  }, [])

  useEffect(() => {
    let active = true

    async function loadInitialPage() {
      try {
        const res = await getAnalyses({ page, limit: PAGE_LIMIT })
        if (active) {
          setAnalyses(res.data?.analyses || [])
          setPagination(
            res.data?.pagination || {
              page,
              limit: PAGE_LIMIT,
              total: 0,
              totalPages: 0,
            }
          )
        }
      } catch (err) {
        if (active) {
          setError(err.message || 'Unable to load analysis history.')
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    loadInitialPage()

    return () => {
      active = false
    }
  }, [page])

  function handlePageChange(nextPage) {
    setError('')
    setLoading(true)
    setPage(nextPage)
  }

  async function handleDelete(id) {
    setDeletingId(id)
    setError('')
    try {
      await deleteAnalysis(id)
      setConfirmDeleteId(null)
      if (analyses.length === 1 && page > 1) {
        setLoading(true)
        setPage((prev) => prev - 1)
      } else {
        setLoading(true)
        await fetchHistoryPage(page)
        setLoading(false)
      }
    } catch (err) {
      setError(err.message || 'Unable to delete analysis.')
      setLoading(false)
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Saved Analysis History
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Review or manage your previous resume-to-job evaluations.
          </p>
        </div>
        <Button to="/analyze" className="w-fit">
          <Plus className="h-4 w-4" aria-hidden="true" />
          New Analysis
        </Button>
      </div>

      {error && (
        <div className="flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-700">
          <AlertCircle
            className="mt-0.5 h-4 w-4 shrink-0 text-rose-600"
            aria-hidden="true"
          />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="flex min-h-[35vh] items-center justify-center rounded-2xl border border-slate-200 bg-white">
          <div className="flex items-center gap-2.5 text-sm font-medium text-slate-600">
            <Loader2
              className="h-5 w-5 animate-spin text-indigo-600"
              aria-hidden="true"
            />
            Loading analysis history...
          </div>
        </div>
      ) : analyses.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <FileSearch className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="mt-4 text-base font-semibold text-slate-900">
            No saved analyses yet
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Upload your PDF resume and a job description to generate your first
            match report.
          </p>
          <Button to="/analyze" className="mt-5">
            <Plus className="h-4 w-4" aria-hidden="true" />
            Run Your First Analysis
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid gap-4">
            {analyses.map((item) => {
              const isConfirming = confirmDeleteId === item._id
              const isDeleting = deletingId === item._id
              const scoreLabel =
                item.overallScoreAvailable && item.matchScore !== null
                  ? `${item.matchScore}% Match`
                  : 'Score Unavailable'

              return (
                <div
                  key={item._id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-colors hover:border-slate-300 sm:flex-row sm:items-center"
                >
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <Link
                        to={`/history/${item._id}`}
                        className="text-base font-semibold text-slate-900 hover:text-indigo-600"
                      >
                        {item.jobTitle || 'Untitled Role'}
                      </Link>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getScoreBadgeClasses(
                          item.matchScore,
                          item.overallScoreAvailable
                        )}`}
                      >
                        {scoreLabel}
                      </span>
                      <span className="text-xs text-slate-400">
                        {formatDate(item.createdAt)}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600">
                      <span>
                        Skill Coverage:{' '}
                        <strong className="text-slate-900">
                          {item.skillCoverageAvailable &&
                          item.skillCoverage !== null
                            ? `${item.skillCoverage}%`
                            : 'Unavailable'}
                        </strong>
                      </span>
                      <span>
                        Similarity:{' '}
                        <strong className="text-slate-900">
                          {item.semanticSimilarity ?? 0}%
                        </strong>
                      </span>
                      <span>
                        Matched:{' '}
                        <strong className="text-slate-900">
                          {item.matchedSkills?.length || 0}/
                          {item.jobSkills?.length || 0}
                        </strong>
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      to={`/history/${item._id}`}
                      variant="secondary"
                      size="sm"
                    >
                      <ExternalLink
                        className="h-3.5 w-3.5"
                        aria-hidden="true"
                      />
                      View Report
                    </Button>

                    {isConfirming ? (
                      <div className="flex items-center gap-1.5">
                        <Button
                          variant="danger"
                          size="sm"
                          disabled={isDeleting}
                          onClick={() => handleDelete(item._id)}
                        >
                          {isDeleting ? 'Deleting...' : 'Confirm'}
                        </Button>
                        <Button
                          variant="secondary"
                          size="sm"
                          disabled={isDeleting}
                          onClick={() => setConfirmDeleteId(null)}
                        >
                          Cancel
                        </Button>
                      </div>
                    ) : (
                      <Button
                        variant="dangerSoft"
                        size="sm"
                        onClick={() => setConfirmDeleteId(item._id)}
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Delete
                      </Button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>

          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm">
              <span className="text-slate-600">
                Page {pagination.page} of {pagination.totalPages} (
                {pagination.total} total)
              </span>
              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => handlePageChange(Math.max(1, page - 1))}
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  Previous
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={page >= pagination.totalPages}
                  onClick={() =>
                    handlePageChange(
                      Math.min(pagination.totalPages, page + 1)
                    )
                  }
                >
                  Next
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default HistoryPage
