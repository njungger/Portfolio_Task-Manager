import { useId } from 'react'

const kontrol =
  'w-full rounded-md border bg-white px-3 py-2 text-sm text-gray-900 ' +
  'placeholder:text-gray-500 focus-visible:outline-2 focus-visible:outline-offset-0'
const nada = {
  normal: 'border-gray-300 focus-visible:outline-brand-600',
  error: 'border-red-500 focus-visible:outline-red-600',
}

export default function FormField({ label, error, hint, as: Control = 'input', ...props }) {
  const id = useId()
  const pesanId = `${id}-pesan`
  const pesan = error || hint
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-gray-900">
        {label}
      </label>
      <Control
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={pesan ? pesanId : undefined}
        className={`${kontrol} ${error ? nada.error : nada.normal}`}
        {...props}
      />
      {pesan && (
        <p id={pesanId} className={`text-sm ${error ? 'text-red-700' : 'text-gray-600'}`}>
          {pesan}
        </p>
      )}
    </div>
  )
}
