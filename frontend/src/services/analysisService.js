import { apiRequest } from './api'

export function createAnalysis({ file, jobTitle, jobDescription }) {
  const formData = new FormData()
  formData.append('resume', file)
  formData.append('jobDescription', jobDescription)
  if (jobTitle && jobTitle.trim()) {
    formData.append('jobTitle', jobTitle.trim())
  }

  return apiRequest('/analysis', {
    method: 'POST',
    auth: true,
    body: formData,
  })
}

export function getAnalyses({ page = 1, limit = 10 } = {}) {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  })
  return apiRequest(`/analysis?${params.toString()}`, {
    method: 'GET',
    auth: true,
  })
}

export function getAnalysisById(id) {
  return apiRequest(`/analysis/${encodeURIComponent(id)}`, {
    method: 'GET',
    auth: true,
  })
}

export function deleteAnalysis(id) {
  return apiRequest(`/analysis/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    auth: true,
  })
}
