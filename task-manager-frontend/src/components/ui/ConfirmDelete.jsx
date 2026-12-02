import { useState } from 'react'
import Button from '../Button'
import Alert from './Alert'
import Modal from './Modal'

// Modal konfirmasi hapus yang dipakai Project, Task, dan Kategori.
// `onConfirm` harus mengembalikan Promise (panggilan API).
export default function ConfirmDelete({ nama, onConfirm, onClose }) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function hapus() {
    setLoading(true)
    setError('')
    try {
      await onConfirm()
    } catch (e) {
      setError(e.message)
      setLoading(false)
    }
  }

  return (
    <Modal open onClose={onClose} title="Hapus data?">
      <p className="text-sm text-gray-600">
        Anda akan menghapus <span className="font-semibold text-gray-900">{nama}</span>. Tindakan ini tidak bisa dibatalkan.
      </p>
      {error && <Alert tone="error">{error}</Alert>}
      <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
        <Button variant="secondary" onClick={onClose} disabled={loading}>
          Batal
        </Button>
        <Button variant="danger" onClick={hapus} disabled={loading}>
          {loading ? 'Menghapus…' : 'Ya, hapus'}
        </Button>
      </div>
    </Modal>
  )
}
