import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Button, { buttonClass } from '../components/Button'
import PageHeader from '../components/PageHeader'
import Alert from '../components/ui/Alert'
import ConfirmDelete from '../components/ui/ConfirmDelete'
import EmptyState from '../components/ui/EmptyState'
import FormField from '../components/ui/FormField'
import Modal from '../components/ui/Modal'
import StatCard from '../components/ui/StatCard'
import { api } from '../lib/api'
import { useDaftar, useFokusError } from '../lib/hooks'

// Validasi = fungsi murni di luar komponen; objek kosong = valid
const validasi = (n) => (n.name.trim() ? {} : { name: 'Nama project wajib diisi' })

function ProjectForm({ project, onClose, onSaved }) {
  const formRef = useRef(null)
  const [nilai, setNilai] = useState({ name: project?.name ?? '', description: project?.description ?? '' })
  const [errors, setErrors] = useState({})
  const [pesan, setPesan] = useState('')
  const [loading, setLoading] = useState(false)
  useFokusError(formRef, errors)

  const ubah = (e) => setNilai((l) => ({ ...l, [e.target.name]: e.target.value }))

  async function kirim(e) {
    e.preventDefault()
    const lokal = validasi(nilai)
    setErrors(lokal)
    if (Object.keys(lokal).length) return
    setLoading(true)
    setPesan('')
    try {
      if (project) await api.updateProject(project.id, nilai)
      else await api.createProject(nilai)
      onSaved()
    } catch (err) {
      if (err.status === 422) setErrors(err.errors)
      else setPesan(err.message)
      setLoading(false)
    }
  }

  return (
    <Modal open onClose={onClose} title={project ? 'Ubah project' : 'Project baru'}>
      {pesan && <Alert tone="error">{pesan}</Alert>}
      <form ref={formRef} onSubmit={kirim} noValidate className="flex flex-col gap-4">
        <FormField label="Nama" name="name" value={nilai.name} onChange={ubah} error={errors.name} />
        <FormField label="Deskripsi" name="description" as="textarea" rows={3} value={nilai.description} onChange={ubah} error={errors.description} hint="Opsional" />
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

export default function Projects() {
  const { data: projects, loading, error, muatUlang } = useDaftar(() => api.projects())
  const [form, setForm] = useState(null) // null | 'baru' | project
  const [hapus, setHapus] = useState(null)

  // Derived state: dihitung tiap render, tidak disimpan di useState
  const totalTask = projects.reduce((n, p) => n + (p.tasks_count ?? 0), 0)

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Project"
        description="Kelompokkan pekerjaan Anda per project, lalu kelola task di dalamnya."
        action={<Button onClick={() => setForm('baru')}>Project baru</Button>}
      />

      {error && <Alert tone="error">{error}</Alert>}

      <dl className="grid grid-cols-2 gap-3 sm:gap-4">
        <StatCard label="Total project" value={projects.length} />
        <StatCard label="Total task" value={totalTask} />
      </dl>

      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-36 animate-pulse rounded-xl bg-gray-200" />
          ))}
        </div>
      ) : projects.length === 0 && !error ? (
        <EmptyState title="Belum ada project">Klik “Project baru” untuk membuat yang pertama.</EmptyState>
      ) : (
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
          {projects.map((p) => (
            <li key={p.id} className="flex flex-col overflow-hidden rounded-xl border border-gray-200 bg-white transition hover:shadow-md">
              <div className="flex flex-1 flex-col gap-3 p-4">
                <div className="flex flex-col gap-1">
                  <p className="text-xs font-medium tracking-wide text-gray-600 uppercase">{p.tasks_count ?? 0} task</p>
                  <h2 className="line-clamp-2 font-semibold text-gray-900">{p.name}</h2>
                  <p className="line-clamp-2 text-sm text-gray-600">{p.description || 'Tanpa deskripsi'}</p>
                </div>
                <div className="mt-auto flex flex-col gap-3">
                  <Link to={`/projects/${p.id}`} className={buttonClass({ variant: 'primary', full: true })}>
                    Buka project
                  </Link>
                  <div className="flex justify-end gap-1">
                    <Button variant="ghost" size="sm" aria-label={`Ubah ${p.name}`} onClick={() => setForm(p)}>
                      Ubah
                    </Button>
                    <Button variant="dangerGhost" size="sm" aria-label={`Hapus ${p.name}`} onClick={() => setHapus(p)}>
                      Hapus
                    </Button>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      {/* Dirender hanya saat dibutuhkan agar form selalu mulai dari keadaan segar */}
      {form && (
        <ProjectForm
          project={form === 'baru' ? null : form}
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
            await api.deleteProject(hapus.id)
            setHapus(null)
            muatUlang()
          }}
        />
      )}
    </div>
  )
}
