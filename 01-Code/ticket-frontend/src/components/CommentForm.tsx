import { useRef, useState, type FormEvent } from 'react'
import { useSubmit } from '../hooks/useSubmit'
import { FormField } from './FormField'
import { SubmitButton } from './SubmitButton'
import { checkLength, LIMITS } from './validation'

export interface CommentFormProps {
  authorId: number | null
  onAdd: (authorId: number, body: string) => Promise<void>
}

export function CommentForm({ authorId, onAdd }: CommentFormProps) {
  const [body, setBody] = useState('')
  const [fieldError, setFieldError] = useState<string | undefined>()
  const [message, setMessage] = useState('')
  const { submit, pending, error } = useSubmit()
  const bodyRef = useRef<HTMLTextAreaElement>(null)

  function showError(text: string | undefined) {
    setFieldError(text)
    if (text) bodyRef.current?.focus()
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setMessage('')
    const invalid = checkLength('Comment', body, LIMITS.body)
    if (invalid) return showError(invalid)
    if (authorId === null) return showError('Choose who you are acting as before commenting.')
    setFieldError(undefined)
    const result = await submit(() => onAdd(authorId, body.trim()))
    if (result === 'busy') return
    if (result !== true) return showError(result.fieldErrors.body)
    setBody('')
    setFieldError(undefined)
    setMessage('Comment added.')
  }

  return (
    <form onSubmit={handleSubmit} noValidate aria-label="Add a comment">
      <output>{message}</output>
      {error && <p role="alert" className="field-error">{error.detail}</p>}
      <FormField label="Comment" hint="Up to 1000 characters" error={fieldError}>
        {(field) => (
          <textarea {...field} ref={bodyRef} rows={3} value={body} required onChange={(e) => setBody(e.target.value)} />
        )}
      </FormField>
      <SubmitButton pending={pending} label="Add comment" pendingLabel="Adding…" />
    </form>
  )
}
