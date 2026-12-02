export const tanggal = (s) =>
  s ? new Date(s).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : '-'

// Input type="date" butuh format YYYY-MM-DD; API bisa mengirim ISO lengkap.
export const untukInputTanggal = (s) => (s ? String(s).slice(0, 10) : '')

export const STATUS = {
  pending: { label: 'Menunggu', tone: 'gray' },
  in_progress: { label: 'Dikerjakan', tone: 'yellow' },
  done: { label: 'Selesai', tone: 'green' },
}
