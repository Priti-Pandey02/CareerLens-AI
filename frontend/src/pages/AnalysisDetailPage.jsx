import { useEffect, useState } from 'react'
import { AlertCircle, ArrowLeft, Loader2, Plus } from 'lucide-react'
import AnalysisReport from '../components/AnalysisReport'
import Button from '../components/Button'
import { getAnalysisById } from '../services/analysisService'
import { useParams } from 'react-router-dom'

function AnalysisDetailPage() {
  const { id } = useParams()
  const [analysis, setAnalysis] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    async function loadDetail() {
      setLoading(true)
      setError('')
      try {
        const res = await getAnalysisById(id)
        if (active) {
          setAnalysis(res.data?.analysis || null)
        }
      } catch (err) {
        if (active) {
          setError(err.message || 'Unable to load analysis details.')
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    loadDetail()
    return () => {
      active = false
    }
  }, [id])

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button to="/history" variant="secondary" size="sm">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to History
        </Button>
        <Button to="/analyze" size="sm">
          <Plus className="h-4 w-4" aria-hidden="true" />
          New Analysis
        </Button>
      </div>

      {loading ? (
        <div className="flex min-h-[35vh] items-center justify-center rounded-2xl border border-slate-200 bg-white">
          <div className="flex items-center gap-2.5 text-sm font-medium text-slate-600">
            <Loader2
              className="h-5 w-5 animate-spin text-indigo-600"
              aria-hidden="true"
            />
            Loading analysis report...
          </div>
        </div>
      ) : error ? (
        <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          <AlertCircle
            className="mt-0.5 h-4 w-4 shrink-0 text-rose-600"
            aria-hidden="true"
          />
          <span>{error}</span>
        </div>
      ) : (
        <AnalysisReport analysis={analysis} />
      )}
    </div>
  )
}

export default AnalysisDetailPage
