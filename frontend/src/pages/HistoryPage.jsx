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
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Saved Analysis History
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Review or manage your previous resume-to-job evaluations.
          </p>
        </div>
        <Link
          to="/analyze"
          className="inline-flex w-fit items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          New Analysis
        </Link>
      </div>

      {error && (
        <div className="flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="flex min-h-[35vh] items-center justify-center rounded-2xl border border-slate-200 bg-white">
          <div className="flex items-center gap-2.5 text-sm font-medium text-slate-600">
            <Loader2 className="h-5 w-5 animate-spin text-indigo-600" aria-hidden="true" />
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
          <Link
            to="/analyze"
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Run Your First Analysis
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid gap-4">
            {analyses.map((item) => {
              const isConfirming = confirmDeleteId === item._id
              const isDeleting = deletingId === item._id

              return (
                <div
                  key={item._id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <Link
                        to={`/history/${item._id}`}
                        className="text-base font-semibold text-slate-900 hover:text-indigo-600"
                      >
                        {item.jobTitle || 'Untitled Role'}
                      </Link>
                      <span className="text-xs text-slate-400">
                        {formatDate(item.createdAt)}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600">
                      <span>
                        Match:{' '}
                        <strong className="text-slate-900">
                          {item.overallScoreAvailable && item.matchScore !== null
                            ? `${item.matchScore}%`
                            : 'Unavailable'}
                        </strong>
                      </span>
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
                    <Link
                      to={`/history/${item._id}`}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      View
                    </Link>

                    {isConfirming ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={isDeleting}
                          onClick={() => handleDelete(item._id)}
                          className="inline-flex items-center gap-1 rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-60"
                        >
                          {isDeleting ? 'Deleting...' : 'Confirm'}
                        </button>
                        <button
                          type="button"
                          disabled={isDeleting}
                          onClick={() => setConfirmDeleteId(null)}
                          className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(item._id)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-100"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Delete
                      </button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>

          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm">
              <span className="text-slate-600">
                Page {pagination.page} of {pagination.totalPages} ({pagination.total}{' '}
                total)
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => handlePageChange(Math.max(1, page - 1))}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  Previous
                </button>
                <button
                  type="button"
                  disabled={page >= pagination.totalPages}
                  onClick={() =>
                    handlePageChange(Math.min(pagination.totalPages, page + 1))
                  }
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Next
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default HistoryPage
