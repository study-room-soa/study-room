import { MessageSquareText, Pencil, Trash2 } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { toast } from 'react-toastify'
import { createReview, deleteReview, getRating, getReviews, updateReview } from '../api/reviews.js'
import { getUser } from '../api/users.js'
import { useAuth } from '../auth/context.js'
import { errorMessage } from '../lib/errors.js'
import { dateFormat, initials, plural, ratingFormat } from '../lib/format.js'
import Button from './Button.jsx'
import StarInput from './StarInput.jsx'
import StarRating from './StarRating.jsx'
import TextArea from './TextArea.jsx'

const reviewWords = ['ocena', 'oceni', 'ocene', 'ocen']
const maxComment = 500

async function loadAuthors(reviews) {
  const ids = [...new Set(reviews.map((review) => review.userId))]
  const entries = await Promise.all(
    ids.map((id) =>
      getUser(id)
        .then((user) => [id, user.name])
        .catch(() => [id, 'Nekdanji uporabnik']),
    ),
  )
  return new Map(entries)
}

function ReviewForm({ initial, onSubmit, onCancel }) {
  const [rating, setRating] = useState(initial?.rating ?? 0)
  const [comment, setComment] = useState(initial?.comment ?? '')
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setFormError('')

    const validation = {}
    if (!rating) validation.rating = 'Izberite oceno od 1 do 5.'
    if (comment.length > maxComment) validation.comment = `Komentar je lahko dolg največ ${maxComment} znakov.`
    setErrors(validation)
    if (Object.keys(validation).length > 0) return

    setSubmitting(true)
    try {
      await onSubmit({ rating, comment: comment.trim() })
    } catch (error) {
      if (error.response?.status !== 401) setFormError(errorMessage(error))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {formError && (
        <p role="alert" className="rounded-lg border border-brick/30 bg-brick/5 px-4 py-3 text-sm text-brick">
          {formError}
        </p>
      )}
      <StarInput value={rating} onChange={setRating} error={errors.rating} />
      <TextArea
        label="Komentar"
        placeholder="Kako se vam je zdel prostor? Mir, svetloba, oprema …"
        value={comment}
        onChange={(event) => setComment(event.target.value)}
        error={errors.comment}
        hint={`${comment.length}/${maxComment}`}
      />
      <div className="flex flex-wrap gap-3">
        <Button type="submit" loading={submitting}>
          {initial ? 'Shrani oceno' : 'Oddaj oceno'}
        </Button>
        {onCancel && (
          <Button type="button" variant="secondary" onClick={onCancel}>
            Prekliči
          </Button>
        )}
      </div>
    </form>
  )
}

export default function RoomReviews({ roomId, onRatingChange }) {
  const { user } = useAuth()
  const [reviews, setReviews] = useState(null)
  const [summary, setSummary] = useState(null)
  const [authors, setAuthors] = useState(new Map())
  const [error, setError] = useState('')
  const [editing, setEditing] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)

  const load = useCallback(async () => {
    const [reviewData, ratingData] = await Promise.all([getReviews(roomId), getRating(roomId)])
    setReviews(reviewData)
    setSummary(ratingData)
    onRatingChange?.(ratingData.averageRating)
    setAuthors(await loadAuthors(reviewData))
  }, [roomId, onRatingChange])

  useEffect(() => {
    load().catch((err) => setError(errorMessage(err)))
  }, [load])

  const ownReview = reviews?.find((review) => review.userId === user.id)
  const otherReviews = reviews?.filter((review) => review.userId !== user.id) ?? []

  async function handleCreate(values) {
    await createReview({ userId: user.id, roomId, ...values })
    toast.success('Hvala za vašo oceno.')
    await load()
  }

  async function handleUpdate(values) {
    await updateReview(ownReview.id, values)
    toast.success('Ocena je posodobljena.')
    setEditing(false)
    await load()
  }

  async function handleDelete() {
    try {
      await deleteReview(ownReview.id)
      toast.success('Ocena je izbrisana.')
      setConfirmDelete(false)
      await load()
    } catch (err) {
      if (err.response?.status !== 401) toast.error(errorMessage(err))
    }
  }

  if (error) {
    return (
      <p role="alert" className="mt-6 rounded-xl border border-brick/30 bg-brick/5 px-4 py-3 text-sm text-brick">
        {error}
      </p>
    )
  }

  if (!reviews || !summary) {
    return (
      <div className="mt-6 space-y-3" aria-busy="true">
        <div className="h-24 animate-pulse rounded-2xl bg-bone" />
        <div className="h-16 animate-pulse rounded-2xl bg-bone" />
      </div>
    )
  }

  return (
    <div className="mt-6 space-y-6">
      <div className="grid gap-6 md:grid-cols-[220px_1fr]">
        <div className="flex flex-col items-center justify-center rounded-2xl bg-kombu px-6 py-8 text-center text-paper">
          {summary.count > 0 ? (
            <>
              <span className="text-5xl font-bold">{ratingFormat.format(summary.averageRating)}</span>
              <span className="mt-2">
                <StarRating value={summary.averageRating} size="size-5" />
              </span>
              <span className="mt-2 text-sm text-bone/80">{plural(summary.count, reviewWords)}</span>
            </>
          ) : (
            <>
              <MessageSquareText className="size-9 text-moss" aria-hidden="true" />
              <span className="mt-3 text-sm text-bone/90">Še brez ocen. Bodite prvi, ki deli svojo izkušnjo.</span>
            </>
          )}
        </div>

        <div className="rounded-2xl border border-moss/30 bg-white/60 p-6">
          {ownReview && !editing ? (
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-lg font-bold text-noir">Vaša ocena</h3>
                <StarRating value={ownReview.rating} />
              </div>
              {ownReview.comment && <p className="mt-3 text-sm leading-relaxed text-noir/80">{ownReview.comment}</p>}
              <div className="mt-5 flex flex-wrap gap-3">
                <Button type="button" variant="secondary" onClick={() => setEditing(true)}>
                  <Pencil className="size-4" aria-hidden="true" />
                  Uredi
                </Button>
                {confirmDelete ? (
                  <>
                    <Button type="button" variant="danger" onClick={handleDelete}>
                      <Trash2 className="size-4" aria-hidden="true" />
                      Potrdi izbris
                    </Button>
                    <Button type="button" variant="ghost" onClick={() => setConfirmDelete(false)}>
                      Prekliči
                    </Button>
                  </>
                ) : (
                  <Button type="button" variant="ghost" onClick={() => setConfirmDelete(true)}>
                    <Trash2 className="size-4" aria-hidden="true" />
                    Izbriši
                  </Button>
                )}
              </div>
            </div>
          ) : (
            <>
              <h3 className="mb-5 text-lg font-bold text-noir">{ownReview ? 'Uredite svojo oceno' : 'Ocenite učilnico'}</h3>
              <ReviewForm
                key={ownReview?.id ?? 'new'}
                initial={ownReview}
                onSubmit={ownReview ? handleUpdate : handleCreate}
                onCancel={ownReview ? () => setEditing(false) : undefined}
              />
            </>
          )}
        </div>
      </div>

      {otherReviews.length > 0 && (
        <ul className="divide-y divide-tan/60 rounded-2xl border border-moss/30 bg-white/60">
          {otherReviews.map((review) => {
            const name = authors.get(review.userId) ?? 'Uporabnik'
            return (
              <li key={review.id} className="flex gap-4 p-5">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-moss/20 text-sm font-bold text-kombu">
                  {initials(name)}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-bold text-noir">{name}</p>
                    <StarRating value={review.rating} />
                  </div>
                  <p className="text-xs text-noir/60">{dateFormat.format(new Date(review.createdAt))}</p>
                  {review.comment && <p className="mt-2 text-sm leading-relaxed text-noir/80">{review.comment}</p>}
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
