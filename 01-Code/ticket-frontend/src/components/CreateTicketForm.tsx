import { useRef, useState, type FormEvent } from 'react'
import { useSubmit } from '../hooks/useSubmit'
import type { TicketCreateInput, TicketPriority } from '../types/ticket'
import { FormField } from './FormField'
import { SubmitButton } from './SubmitButton'
import { checkLength, LIMITS, type FieldErrors } from './validation'

export interface CreateTicketFormProps {
  requesterId: number | null
  onCreate: (input: TicketCreateInput) => Promise<void>
}

const priorities: TicketPriority[] = ['low', 'medium', 'high']

export function CreateTicketForm({ requesterId, onCreate }: CreateTicketFormProps) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [priority, setPriority] = useState<TicketPriority>('medium')
  const [errors, setErrors] = useState<FieldErrors>({})
  const { submit, pending, error } = useSubmit()
  const titleRef = useRef<HTMLInputElement>(null)
  const descriptionRef = useRef<HTMLTextAreaElement>(null)

  function showErrors(next: FieldErrors) {
    setErrors(next)
    if (next.title) titleRef.current?.focus()
    else if (next.description) descriptionRef.current?.focus()
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const found: FieldErrors = {}
    const titleError = checkLength('Title', title, LIMITS.title)
    const descriptionError = checkLength('Description', description, LIMITS.description)
    if (titleError) found.title = titleError
    if (descriptionError) found.description = descriptionError
    if (requesterId === null) found.requester_id = 'Choose who you are acting as before creating a ticket.'
    if (Object.keys(found).length > 0 || requesterId === null) return showErrors(found)

    setErrors({})
    const input = { title: title.trim(), description: description.trim(), priority, requester_id: requesterId }
    const result = await submit(() => onCreate(input))
    if (result === 'busy') return
    if (result !== true) return showErrors(result.fieldErrors)
    setTitle('')
    setDescription('')
    setPriority('medium')
    setErrors({})
  }

  return (
    <form onSubmit={handleSubmit} noValidate aria-labelledby="create-heading" className="panel">
      <h2 id="create-heading">Create a ticket</h2>
      {errors.requester_id && <p role="alert" className="field-error">{errors.requester_id}</p>}
      {error && <p role="alert" className="field-error">{error.detail}</p>}
      <FormField label="Title" hint="3 to 100 characters" error={errors.title}>
        {(field) => (
          <input {...field} ref={titleRef} value={title} required onChange={(e) => setTitle(e.target.value)} />
        )}
      </FormField>
      <FormField label="Description" hint="Up to 2000 characters" error={errors.description}>
        {(field) => (
          <textarea
            {...field}
            ref={descriptionRef}
            rows={4}
            value={description}
            required
            onChange={(e) => setDescription(e.target.value)}
          />
        )}
      </FormField>
      <FormField label="Priority" error={errors.priority}>
        {(field) => (
          <select
            {...field}
            value={priority}
            onChange={(e) => setPriority(priorities.find((p) => p === e.target.value) ?? 'medium')}
          >
            {priorities.map((value) => <option key={value} value={value}>{value}</option>)}
          </select>
        )}
      </FormField>
      <SubmitButton pending={pending} label="Create ticket" pendingLabel="Creating…" />
    </form>
  )
}
