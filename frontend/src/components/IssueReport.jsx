import { TriangleAlert } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'react-toastify'
import { reportIssue } from '../api/reviews.js'
import { useAuth } from '../auth/context.js'
import { errorMessage } from '../lib/errors.js'
import Button from './Button.jsx'
import TextArea from './TextArea.jsx'

export default function IssueReport({ roomId }) {
  const { user } = useAuth()
  const [open, setOpen] = useState(false)
  const [description, setDescription] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    if (!description.trim()) {
      setError('Opišite, kaj ne deluje.')
      return
    }

    setError('')
    setSubmitting(true)
    try {
      await reportIssue({ userId: user.id, roomId, description: description.trim() })
      toast.success('Hvala, okvara je prijavljena.')
      setDescription('')
      setOpen(false)
    } catch (err) {
      if (err.response?.status !== 401) setError(errorMessage(err))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mt-6 rounded-2xl border border-dashed border-moss/50 bg-white/40 p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-moss/20 text-kombu">
            <TriangleAlert className="size-5" aria-hidden="true" />
          </span>
          <div>
            <p className="font-bold text-noir">Je kaj narobe s prostorom?</p>
            <p className="text-sm text-noir/70">Projektor, ogrevanje, razsvetljava … Sporočite nam in poskrbeli bomo za popravilo.</p>
          </div>
        </div>
        {!open && (
          <Button type="button" variant="secondary" onClick={() => setOpen(true)}>
            Prijavi okvaro
          </Button>
        )}
      </div>

      {open && (
        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
          <TextArea
            label="Opis okvare"
            rows={3}
            placeholder="Npr. projektor se ne prižge, na mizi pri oknu ne dela vtičnica."
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            error={error}
          />
          <div className="flex flex-wrap gap-3">
            <Button type="submit" loading={submitting}>
              Pošlji prijavo
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                setOpen(false)
                setError('')
              }}
            >
              Prekliči
            </Button>
          </div>
        </form>
      )}
    </div>
  )
}
