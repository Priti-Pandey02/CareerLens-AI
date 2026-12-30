import { useState } from 'react'
import {
  AlertCircle,
  FileUp,
  History,
  Loader2,
  Sparkles,
} from 'lucide-react'
import AnalysisReport from '../components/AnalysisReport'
import Button from '../components/Button'
import FormField, { INPUT_CLASSES } from '../components/FormField'
import { createAnalysis } from '../services/analysisService'

const MAX_PDF_SIZE_BYTES = 5 * 1024 * 1024
const MAX_JD_LENGTH = 20000

function AnalyzePage() {
  const [file, setFile] = useState(null)
  const [jobTitle, setJobTitle] = useState('')
  const [jobDescription, setJobDescription] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [analysis, setAnalysis] = useState(null)

  function handleFileChange(event) {
    setError('')
    const selected = event.target.files?.[0] || null

    if (!selected) {
      setFile(null)
      return
    }

    if (!selected.name.toLowerCase().endsWith('.pdf')) {
      setFile(null)
      setError('Only PDF files (.pdf) are supported.')
      return
    }

    if (selected.size === 0) {
      setFile(null)
      setError('The selected PDF file is empty.')
      return
    }

    if (selected.size > MAX_PDF_SIZE_BYTES) {
      setFile(null)
      setError('PDF file exceeds the maximum allowed size of 5 MB.')
      return
    }

    setFile(selected)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    if (!file) {
      setError('Please select a PDF resume to analyze.')
      return
    }

    if (!jobDescription.trim()) {
      setError('Please paste the target job description.')
      return
    }

    if (jobDescription.trim().length > MAX_JD_LENGTH) {
      setError('Job description cannot exceed 20,000 characters.')
      return
    }

    setSubmitting(true)
    try {
      const res = await createAnalysis({
        file,
        jobTitle,
        jobDescription: jobDescription.trim(),
      })
      setAnalysis(res.data?.analysis || null)
    } catch (err) {
      setError(
        err.message || 'Unable to complete resume analysis. Please try again.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Analyze Resume
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Upload your PDF resume and paste a job description to evaluate match
            score, skill gaps, and tailored recommendations.
          </p>
        </div>
        <Button to="/history" variant="secondary" className="w-fit">
          <History className="h-4 w-4 text-slate-500" aria-hidden="true" />
          View History
        </Button>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
        noValidate
      >
        {error && (
          <div className="mb-5 flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
            <AlertCircle
              className="mt-0.5 h-4 w-4 shrink-0 text-rose-600"
              aria-hidden="true"
            />
            <span>{error}</span>
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-5">
            <FormField
              id="resume-file"
              label="1. Upload Resume PDF"
              hint="Max 5 MB"
            >
              <label
                htmlFor="resume-file"
                className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/70 px-4 py-8 text-center transition-colors hover:border-indigo-400 hover:bg-indigo-50/30"
              >
                <FileUp
                  className="h-8 w-8 text-indigo-600"
                  aria-hidden="true"
                />
                <span className="mt-2 text-sm font-semibold text-slate-800">
                  {file ? file.name : 'Click to choose a PDF file'}
                </span>
                <span className="mt-1 text-xs text-slate-500">
                  {file
                    ? `${(file.size / 1024).toFixed(1)} KB · Ready for analysis`
                    : 'Text-based PDF only, parsed in memory'}
                </span>
                <input
                  id="resume-file"
                  type="file"
                  accept=".pdf,application/pdf"
                  onChange={handleFileChange}
                  className="sr-only"
                />
              </label>
            </FormField>

            <FormField id="job-title" label="Target Job Title" optional>
              <input
                id="job-title"
                type="text"
                maxLength={150}
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
                placeholder="e.g. Full-Stack Software Engineer"
                className={INPUT_CLASSES}
              />
            </FormField>
          </div>

          <FormField
            id="job-description"
            label="2. Paste Job Description"
            hint={`${jobDescription.length.toLocaleString()} / 20,000`}
          >
            <textarea
              id="job-description"
              rows={10}
              required
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste the full job description, required skills, and responsibilities here..."
              className={INPUT_CLASSES}
            />
          </FormField>
        </div>

        <div className="mt-6 flex items-center justify-end gap-3 border-t border-slate-100 pt-5">
          <Button type="submit" disabled={submitting} size="lg">
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Analyzing resume...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                Run Analysis
              </>
            )}
          </Button>
        </div>
      </form>

      {analysis && <AnalysisReport analysis={analysis} />}
    </div>
  )
}

export default AnalyzePage
