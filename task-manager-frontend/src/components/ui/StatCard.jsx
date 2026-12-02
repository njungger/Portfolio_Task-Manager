export default function StatCard({ label, value }) {
  return (
    <div className="flex flex-col gap-1 rounded-xl border border-gray-200 bg-white p-4">
      <dt className="text-sm text-gray-600">{label}</dt>
      <dd className="text-lg font-bold whitespace-nowrap tabular-nums sm:text-2xl">{value}</dd>
    </div>
  )
}
