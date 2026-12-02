import { useRef, useState } from 'react'
import Button from '../components/Button'
import PageHeader from '../components/PageHeader'
import Alert from '../components/ui/Alert'
import ConfirmDelete from '../components/ui/ConfirmDelete'
import EmptyState from '../components/ui/EmptyState'
import FormField from '../components/ui/FormField'
import Modal from '../components/ui/Modal'
import { api } from '../lib/api'
import { useDaftar, useFokusError } from '../lib/hooks'

const validasi = (n) => (n.name.trim() ? {} : { name: 'Nama kategori wajib diisi' })

function CategoryForm({ category, onClose, onSaved }) {
  const formRef = useRef(null)
  const [nilai, setNilai] = useState({ name: category?.name ?? '' })
  const [errors, setErrors] = useState({})
  const [pesan, setPesan] = useState('')
  const [loading, setLoading] = useState(false)
  useFokusError(formRef, errors)

  async function kirim(e) {
    e.preventDefault()
    const lokal = validasi(nilai)
    setErrors(lokal)
    if (Object.keys(lokal).length) return
    setLoading(true)
    setPesan('')
    try {
      if (category) await api.updateCategory(category.id, nilai)
      else await api.createCategory(nilai)
      onSaved()
    } catch (err) {
      if (err.status === 422) setErrors(err.errors) // mis. "name sudah dipakai" (unique)
      else setPesan(err.message)
      setLoading(false)
    }
  }

  return (
    <Modal open onClose={onClose} title={category ? 'Ubah kategori' : 'Kategori baru'}>
      {pesan && <Alert tone="error">{pesan}</Alert>}
      <form ref={formRef} onSubmit={kirim} noValidate className="flex flex-col gap-4">
        <FormField label="Nama" name="name" value={nilai.name} onChange={(e) => setNilai({ name: e.target.value })} error={errors.name} />
        <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={onClose} disabled={loading}>
            Batal
          </Button>
          <Button type="submit" disabled={loading}>
            {loading ? 'Menyimpan…' : 'Simpan'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}

export default function Categories() {
  const { data: categories, loading, error, muatUlang } = useDaftar(() => api.categories())
  const [form, setForm] = useState(null)
  const [hapus, setHapus] = useState(null)

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Kategori"
        description="Label yang bisa dipasang pada task, misalnya “Urgent” atau “Desain”."
        action={<Button onClick={() => setForm('baru')}>Kategori baru</Button>}
      />

      {error && <Alert tone="error">{error}</Alert>}

      {loading ? (
        <div className="h-40 animate-pulse rounded-xl bg-gray-200" />
      ) : categories.length === 0 && !error ? (
        <EmptyState title="Belum ada kategori">Buat kategori agar task mudah dikelompokkan.</EmptyState>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
          <table className="min-w-full text-left text-sm">
            <caption className="sr-only">Daftar kategori</caption>
            <thead className="bg-gray-50 text-xs tracking-wide text-gray-600 uppercase">
              <tr>
                <th scope="col" className="px-4 py-3 font-medium whitespace-nowrap">Nama</th>
                <th scope="col" className="px-4 py-3 text-right font-medium whitespace-nowrap">Jumlah task</th>
                <th scope="col" className="px-4 py-3 text-right font-medium whitespace-nowrap">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {categories.map((c) => (
                <tr key={c.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-900">{c.name}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{c.tasks_count ?? 0}</td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="sm" aria-label={`Ubah ${c.name}`} onClick={() => setForm(c)}>
                        Ubah
                      </Button>
                      <Button variant="dangerGhost" size="sm" aria-label={`Hapus ${c.name}`} onClick={() => setHapus(c)}>
                        Hapus
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {form && (
        <CategoryForm
          category={form === 'baru' ? null : form}
          onClose={() => setForm(null)}
          onSaved={() => {
            setForm(null)
            muatUlang()
          }}
        />
      )}
      {hapus && (
        <ConfirmDelete
          nama={hapus.name}
          onClose={() => setHapus(null)}
          onConfirm={async () => {
            await api.deleteCategory(hapus.id)
            setHapus(null)
            muatUlang()
          }}
        />
      )}
    </div>
  )
}
