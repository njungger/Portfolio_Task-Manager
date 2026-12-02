export default function EmptyState({ title, children }) {
  return (
    <div className="flex flex-col items-center gap-1 rounded-xl border border-dashed border-gray-300 bg-white px-4 py-12 text-center">
      <p className="font-semibold text-gray-900">{title}</p>
      {children && <p className="max-w-prose text-sm text-gray-600">{children}</p>}
    </div>
  )
}
