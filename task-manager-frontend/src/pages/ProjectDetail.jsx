import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Badge from '../components/Badge'
import Button from '../components/Button'
import PageHeader from '../components/PageHeader'
import Alert from '../components/ui/Alert'
import ConfirmDelete from '../components/ui/ConfirmDelete'
import EmptyState from '../components/ui/EmptyState'
import FormField from '../components/ui/FormField'
import Modal from '../components/ui/Modal'
import StatCard from '../components/ui/StatCard'
import { api } from '../lib/api'
import { STATUS, tanggal, untukInputTanggal } from '../lib/format'
import { useDaftar, useFokusError } from '../lib/hooks'

const validasi = (n) => (n.title.trim() ? {} : { title: 'Judul task wajib diisi' })

function TaskForm({ task, projectId, categories, onClose, onSaved }) {
  const formRef = useRef(null)
  const [nilai, setNilai] = useState({
    title: task?.title ?? '',
    description: task?.description ?? '',
    status: task?.status ?? 'pending',
    due_date: untukInputTanggal(task?.due_date),
    category_ids: (task?.categories ?? []).map((c) => c.id),
  })
  const [errors, setErrors] = useState({})
  const [pesan, setPesan] = useState('')
  const [loading, setLoading] = useState(false)
  useFokusError(formRef, errors)

  const ubah = (e) => setNilai((l) => ({ ...l, [e.target.name]: e.target.value }))
  const toggleKategori = (id) =>
    setNilai((l) => ({
      ...l,
      category_ids: l.category_ids.includes(id) ? l.category_ids.filter((x) => x !== id) : [...l.category_ids, id],
    }))

  async function kirim(e) {
    e.preventDefault()
    const lokal = validasi(nilai)
    setErrors(lokal)
    if (Object.keys(lokal).length) return
    setLoading(true)
    setPesan('')

    // Key harus identik dengan rule validasi di backend (title, status, category_ids, ...)
    const body = { ...nilai, due_date: nilai.due_date || null }
    try {
      if (task) await api.updateTask(task.id, body)
      else await api.createTask({ ...body, project_id: Number(projectId) }) // useParams = string -> Number
      onSaved()
    } catch (err) {
      if (err.status === 422) setErrors(err.errors)
      else setPesan(err.message)
      setLoading(false)
    }
  }

  return (
    <Modal open onClose={onClose} title={task ? 'Ubah task' : 'Task baru'}>
      {pesan && <Alert tone="error">{pesan}</Alert>}
      <form ref={formRef} onSubmit={kirim} noValidate className="flex flex-col gap-4">
        <FormField label="Judul" name="title" value={nilai.title} onChange={ubah} error={errors.title} />
        <FormField label="Deskripsi" name="description" as="textarea" rows={3} value={nilai.description} onChange={ubah} error={errors.description} hint="Opsional" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField label="Status" name="status" as="select" value={nilai.status} onChange={ubah} error={errors.status}>
            {Object.entries(STATUS).map(([v, s]) => (
              <option key={v} value={v}>
                {s.label}
              </option>
            ))}
          </FormField>
          <FormField label="Tenggat" name="due_date" type="date" value={nilai.due_date} onChange={ubah} error={errors.due_date} />
        </div>

        {categories.length > 0 && (
          <fieldset className="flex flex-col gap-2">
            <legend className="text-sm font-medium text-gray-900">Kategori</legend>
            <div className="flex flex-wrap gap-x-4 gap-y-2">
              {categories.map((c) => (
                <label key={c.id} className="flex cursor-pointer items-center gap-2 text-sm text-gray-900">
                  <input
                    type="checkbox"
                    className="size-4 cursor-pointer accent-brand-600"
                    checked={nilai.category_ids.includes(c.id)}
                    onChange={() => toggleKategori(c.id)}
                  />
                  {c.name}
                </label>
              ))}
            </div>
            {errors.category_ids && <p className="text-sm text-red-700">{errors.category_ids}</p>}
          </fieldset>
        )}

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

function StatusBadge({ status }) {
  const s = STATUS[status] ?? { label: status, tone: 'gray' }
  return <Badge tone={s.tone}>{s.label}</Badge>
}

// Dipakai di tabel (layar lebar) dan kartu (HP) agar tidak ditulis dua kali
function AksiBaris({ task, onEdit, onDelete }) {
  return (
    <div className="flex justify-end gap-1">
      <Button variant="ghost" size="sm" aria-label={`Ubah ${task.title}`} onClick={() => onEdit(task)}>
        Ubah
      </Button>
      <Button variant="dangerGhost" size="sm" aria-label={`Hapus ${task.title}`} onClick={() => onDelete(task)}>
        Hapus
      </Button>
    </div>
  )
}

function Kategori({ task }) {
  const list = task.categories ?? []
  if (!list.length) return <span className="text-gray-500">-</span>
  return (
    <span className="flex flex-wrap gap-1">
      {list.map((c) => (
        <Badge key={c.id}>{c.name}</Badge>
      ))}
    </span>
  )
}

export default function ProjectDetail() {
  const { id } = useParams()
  const [project, setProject] = useState(null)
  const [errProject, setErrProject] = useState('')
  const [status, setStatus] = useState('')
  const [form, setForm] = useState(null)
  const [hapus, setHapus] = useState(null)

  useEffect(() => {
    api
      .project(id)
      .then((res) => setProject(res.data ?? res))
      .catch((e) => setErrProject(e.status === 404 ? 'Project tidak ditemukan.' : e.status === 403 ? 'Anda tidak berhak membuka project ini.' : e.message))
  }, [id])

  // Ambil ulang otomatis saat `id` atau filter `status` berubah
  const { data: tasks, loading, error, muatUlang } = useDaftar(() => api.tasks({ project_id: id, status }), [id, status])
  const { data: categories } = useDaftar(() => api.categories())

  const selesai = tasks.filter((t) => t.status === 'done').length

  if (errProject) {
    return (
      <div className="flex flex-col items-start gap-4">
        <Alert tone="error">{errProject}</Alert>
        <Link to="/projects" className="text-sm font-medium text-brand-700 hover:underline">
          ← Kembali ke daftar project
        </Link>
      </div>
    )
  }

  const aksi = { onEdit: setForm, onDelete: setHapus }

  return (
    <div className="flex flex-col gap-8">
      <Link to="/projects" className="w-fit text-sm font-medium text-brand-700 hover:underline">
        ← Semua project
      </Link>

      <PageHeader
        title={project?.name ?? 'Memuat…'}
        description={project?.description}
        action={<Button onClick={() => setForm('baru')}>Task baru</Button>}
      />

      {error && <Alert tone="error">{error}</Alert>}

      <dl className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
        <StatCard label="Task ditampilkan" value={tasks.length} />
        <StatCard label="Selesai" value={selesai} />
        <StatCard label="Belum selesai" value={tasks.length - selesai} />
      </dl>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="w-full sm:max-w-xs">
          <FormField label="Filter status" as="select" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">Semua status</option>
            {Object.entries(STATUS).map(([v, s]) => (
              <option key={v} value={v}>
                {s.label}
              </option>
            ))}
          </FormField>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col gap-3" aria-busy="true">
          {['w-11/12', 'w-4/5', 'w-3/5'].map((lebar) => (
            <div key={lebar} className={`h-4 animate-pulse rounded bg-gray-200 ${lebar}`} />
          ))}
        </div>
      ) : tasks.length === 0 && !error ? (
        <EmptyState title={status ? 'Tidak ada task dengan status ini' : 'Belum ada task'}>
          {status ? 'Coba pilih status lain.' : 'Klik “Task baru” untuk menambahkan.'}
        </EmptyState>
      ) : (
        <>
          {/* Layar lebar: tabel */}
          <div className="hidden overflow-x-auto rounded-xl border border-gray-200 bg-white md:block">
            <table className="min-w-full text-left text-sm">
              <caption className="sr-only">Daftar task</caption>
              <thead className="bg-gray-50 text-xs tracking-wide text-gray-600 uppercase">
                <tr>
                  <th scope="col" className="px-4 py-3 font-medium whitespace-nowrap">Task</th>
                  <th scope="col" className="px-4 py-3 font-medium whitespace-nowrap">Status</th>
                  <th scope="col" className="hidden px-4 py-3 font-medium whitespace-nowrap lg:table-cell">Kategori</th>
                  <th scope="col" className="hidden px-4 py-3 font-medium whitespace-nowrap lg:table-cell">Tenggat</th>
                  <th scope="col" className="px-4 py-3 text-right font-medium whitespace-nowrap">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {tasks.map((t) => (
                  <tr key={t.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <div className="flex min-w-56 flex-col gap-1">
                        <span className="line-clamp-2 font-medium text-gray-900">{t.title}</span>
                        <span className="text-xs text-gray-600 lg:hidden">
                          <Kategori task={t} />
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={t.status} />
                    </td>
                    <td className="hidden px-4 py-3 lg:table-cell">
                      <Kategori task={t} />
                    </td>
                    <td className="hidden px-4 py-3 whitespace-nowrap lg:table-cell">{tanggal(t.due_date)}</td>
                    <td className="px-4 py-3">
                      <AksiBaris task={t} {...aksi} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* HP: kartu */}
          <ul className="flex flex-col gap-3 md:hidden">
            {tasks.map((t) => (
              <li key={t.id} className="flex flex-col gap-3 rounded-xl border border-gray-200 bg-white p-4">
                <div className="flex items-start justify-between gap-3">
                  <p className="min-w-0 flex-1 font-medium text-gray-900">{t.title}</p>
                  <StatusBadge status={t.status} />
                </div>
                <Kategori task={t} />
                <p className="text-sm text-gray-600">Tenggat: {tanggal(t.due_date)}</p>
                <AksiBaris task={t} {...aksi} />
              </li>
            ))}
          </ul>
        </>
      )}

      {form && (
        <TaskForm
          task={form === 'baru' ? null : form}
          projectId={id}
          categories={categories}
          onClose={() => setForm(null)}
          onSaved={() => {
            setForm(null)
            muatUlang()
          }}
        />
      )}
      {hapus && (
        <ConfirmDelete
          nama={hapus.title}
          onClose={() => setHapus(null)}
          onConfirm={async () => {
            await api.deleteTask(hapus.id)
            setHapus(null)
            muatUlang()
          }}
        />
      )}
    </div>
  )
}
