import type { DynamicField, DynamicImage, DynamicInsight } from '@/store/insightsApi'

export const FIELD_TYPE_LABELS: Record<DynamicField['type'], string> = {
  text: 'Text',
  textarea: 'Long text',
  number: 'Number',
  boolean: 'Yes / No',
  date: 'Date',
  url: 'Link (URL)',
  email: 'Email',
  select: 'Choose one',
  multiselect: 'Choose many',
  image: 'Image',
}

// Types the backend accepts in ?filters (see backend FILTERABLE_TYPES)
export const FILTERABLE_TYPES: DynamicField['type'][] = ['text', 'number', 'boolean', 'select', 'multiselect']

// Types that can be localized (backend LOCALIZABLE_TYPES)
export const LOCALIZABLE_TYPES: DynamicField['type'][] = ['text', 'textarea']

// Types that take min / max (number = value, others = length or count)
export const RANGE_TYPES: DynamicField['type'][] = ['number', 'text', 'textarea', 'url', 'email', 'multiselect']

export const isImageField = (f: Pick<DynamicField, 'type'>) => f.type === 'image'

// Message from an RTK Query error (the backend sends { status, message })
export const getErrorMessage = (error: unknown, fallback = 'Something went wrong'): string => {
  const e = error as { data?: { message?: string }; message?: string } | undefined
  return e?.data?.message || e?.message || fallback
}

// Empty for the form's purposes: blank text, no options picked, or a localized
// value with both languages blank
export const isBlankValue = (f: Pick<DynamicField, 'type' | 'localized'>, value: unknown): boolean => {
  if (value === null || value === undefined) return true
  if (f.type === 'boolean' || typeof value === 'number') return false // false and 0 are real values
  if (Array.isArray(value)) return value.length === 0
  if (f.localized && typeof value === 'object') {
    const pair = value as { en?: string; ar?: string }
    return !pair.en?.trim() && !pair.ar?.trim()
  }
  if (typeof value === 'string') return value.trim() === ''
  return false // e.g. stored image objects
}

// Text of a localized value in the given language, falling back to English
export const localizedText = (value: unknown, lang: 'en' | 'ar' = 'en'): string => {
  if (!value || typeof value !== 'object') return typeof value === 'string' ? value : ''
  const pair = value as { en?: string; ar?: string }
  return pair[lang] || pair.en || ''
}

// Value of a record field as short text for a table cell
export const formatCell = (field: DynamicField, value: unknown): string => {
  if (value === undefined || value === null || value === '') return '—'
  switch (field.type) {
    case 'boolean':
      return value ? 'Yes' : 'No'
    case 'date':
      return new Date(String(value)).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
    case 'multiselect':
      return Array.isArray(value) ? value.map((v) => field.options.find((o) => o.value === v)?.label.en ?? String(v)).join(', ') : '—'
    case 'select':
      return field.options.find((o) => o.value === value)?.label.en ?? String(value)
    case 'image': {
      const media = value as DynamicImage
      return media?.en?.length || media?.ar?.length ? 'Image' : '—'
    }
    default:
      if (field.localized) return localizedText(value) || '—'
      return String(value)
  }
}

// The first few text-like fields are shown as columns in the table
export const tableColumns = (fields: DynamicField[], max = 3) => fields.filter((f) => f.type !== 'image' && f.type !== 'textarea').slice(0, max)

// Converts a stored ISO date to the yyyy-mm-dd value of <input type="date">
export const toDateInput = (iso: unknown): string => (iso ? String(iso).slice(0, 10) : '')

// Converts a stored ISO date to the value of <input type="datetime-local">
export const toLocalDateTimeInput = (iso: string): string => {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

// Shown on a record's row when it is scheduled (publishedAt in the future)
export const isScheduled = (r: Pick<DynamicInsight, 'publishedAt'>) => new Date(r.publishedAt).getTime() > Date.now()
