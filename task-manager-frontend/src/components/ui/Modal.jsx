import { useId } from 'react'

export default function Modal({ open, onClose, title, children }) {
  const judulId = useId() // hook SEBELUM return lebih awal
  if (!open) return null
  return (
    <div onClick={onClose} className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div
        role="dialog"
        aria-labelledby={judulId}
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-full w-full max-w-md flex-col gap-4 overflow-y-auto rounded-xl bg-white p-6 text-gray-900 shadow-xl"
      >
        <div className="flex items-start justify-between gap-4">
          <h2 id={judulId} className="text-lg font-semibold">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="-m-1 cursor-pointer rounded-md p-1 text-gray-600 hover:bg-gray-100 hover:text-gray-900 focus-visible:outline-2 focus-visible:outline-brand-600"
          >
            <span aria-hidden="true" className="block size-5 text-center leading-5">
              ✕
            </span>
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}
