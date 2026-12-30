import { useState } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  HelpCircle,
  Mail,
  Send,
} from 'lucide-react'
import Button from '../components/Button'
import FormField, { INPUT_CLASSES } from '../components/FormField'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const SUPPORT_EMAIL = 'support@careerlens.ai'

const FAQS = [
  {
    q: 'Are my uploaded PDF resumes stored on the server?',
    a: 'No. PDFs are parsed in memory by PyMuPDF and discarded immediately after analysis.',
  },
  {
    q: 'Why does Skill Coverage sometimes show "Unavailable"?',
    a: 'If a job description contains no recognized technical skills, CareerLens AI marks coverage and overall score as unavailable instead of showing a misleading 0% or 100%.',
  },
  {
    q: 'What PDF formats are supported?',
    a: 'Text-based PDFs up to 5 MB. Scanned or image-only PDFs cannot be read without OCR.',
  },
]

function ContactPage() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [subject, setSubject] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [submitted, setSubmitted] = useState(false)

  function buildMailtoHref() {
    const mailSubject = encodeURIComponent(
      subject.trim() || 'CareerLens AI Inquiry'
    )
    const mailBody = encodeURIComponent(
      `Name: ${name.trim()}\nEmail: ${email.trim()}\n\n${message.trim()}`
    )
    return `mailto:${SUPPORT_EMAIL}?subject=${mailSubject}&body=${mailBody}`
  }

  function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSubmitted(false)

    if (!name.trim() || !email.trim() || !subject.trim() || !message.trim()) {
      setError('Please complete all fields before submitting.')
      return
    }

    if (!EMAIL_REGEX.test(email.trim())) {
      setError('Please enter a valid email address.')
      return
    }

    setSubmitted(true)
  }

  return (
    <div className="space-y-10 py-4 sm:py-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          Contact &amp; Support
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
          Have feedback, a bug report, or a question about CareerLens AI?
          Send a message below or open your email client directly.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 lg:col-span-7">
          {error && (
            <div className="mb-5 flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0 text-rose-600"
                aria-hidden="true"
              />
              <span>{error}</span>
            </div>
          )}

          {submitted && (
            <div className="mb-5 space-y-2 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
              <div className="flex items-start gap-2.5">
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
                  aria-hidden="true"
                />
                <span>
                  Your message has been validated and prepared. Click{' '}
                  <strong>Open in Email App</strong> below to send it directly to{' '}
                  {SUPPORT_EMAIL}.
                </span>
              </div>
              <a
                href={buildMailtoHref()}
                className="inline-flex items-center gap-1.5 font-semibold text-emerald-900 underline"
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
                Open in Email App
              </a>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField id="contact-name" label="Your name">
                <input
                  id="contact-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Morgan"
                  className={INPUT_CLASSES}
                />
              </FormField>

              <FormField id="contact-email" label="Email address">
                <input
                  id="contact-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className={INPUT_CLASSES}
                />
              </FormField>
            </div>

            <FormField id="contact-subject" label="Subject">
              <input
                id="contact-subject"
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Question about resume analysis"
                className={INPUT_CLASSES}
              />
            </FormField>

            <FormField id="contact-message" label="Message">
              <textarea
                id="contact-message"
                rows={5}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="How can we help?"
                className={INPUT_CLASSES}
              />
            </FormField>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Button type="submit">
                <Send className="h-4 w-4" aria-hidden="true" />
                Prepare Message
              </Button>
              <a
                href={`mailto:${SUPPORT_EMAIL}`}
                className="inline-flex items-center gap-2 rounded-[10px] border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition-colors hover:bg-slate-50"
              >
                <Mail className="h-4 w-4 text-slate-500" aria-hidden="true" />
                Email {SUPPORT_EMAIL}
              </a>
            </div>
          </form>
        </div>

        <aside className="space-y-4 lg:col-span-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2 text-slate-900">
              <HelpCircle className="h-5 w-5 text-indigo-600" aria-hidden="true" />
              <h2 className="text-base font-semibold">
                Frequently Asked Questions
              </h2>
            </div>

            <dl className="mt-4 space-y-4">
              {FAQS.map((item) => (
                <div
                  key={item.q}
                  className="border-t border-slate-100 pt-4 first:border-t-0 first:pt-0"
                >
                  <dt className="text-sm font-semibold text-slate-900">
                    {item.q}
                  </dt>
                  <dd className="mt-1 text-sm leading-relaxed text-slate-600">
                    {item.a}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </aside>
      </div>
    </div>
  )
}

export default ContactPage
