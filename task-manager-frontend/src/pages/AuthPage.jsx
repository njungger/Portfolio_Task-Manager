import { useRef, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import Button from '../components/Button'
import Alert from '../components/ui/Alert'
import FormField from '../components/ui/FormField'
import { useAuth } from '../lib/auth'
import { useFokusError } from '../lib/hooks'

const AWAL = { name: '', email: '', password: '', password_confirmation: '' }

export default function AuthPage({ mode }) {
  const isRegister = mode === 'register'
  const { token, login, register } = useAuth()
  const navigate = useNavigate()
  const formRef = useRef(null)
  const [nilai, setNilai] = useState(AWAL)
  const [errors, setErrors] = useState({})
  const [pesan, setPesan] = useState('')
  const [loading, setLoading] = useState(false)
  useFokusError(formRef, errors)

  if (token) return <Navigate to="/projects" replace />

  // Satu handler untuk semua kolom: name atribut = key state
  const ubah = (e) => setNilai((l) => ({ ...l, [e.target.name]: e.target.value }))

  async function kirim(e) {
    e.preventDefault()
    setPesan('')
    setErrors({})
    setLoading(true)
    try {
      if (isRegister) await register(nilai)
      else await login({ email: nilai.email, password: nilai.password })
      navigate('/projects')
    } catch (err) {
      if (err.status === 422) setErrors(err.errors) // tampil di FormField yang sesuai
      else setPesan(err.message) // 401 / jaringan
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 p-4 text-gray-900">
      <div className="flex w-full max-w-md flex-col gap-6 rounded-xl border border-gray-200 bg-white p-6 sm:p-8">
        <div className="flex flex-col gap-1">
          <p className="text-lg font-bold text-brand-600">Task Manager</p>
          <h1 className="text-2xl font-bold tracking-tight">{isRegister ? 'Buat akun' : 'Masuk'}</h1>
        </div>

        {pesan && <Alert tone="error">{pesan}</Alert>}

        <form ref={formRef} onSubmit={kirim} noValidate className="flex flex-col gap-4">
          {isRegister && (
            <FormField label="Nama" name="name" value={nilai.name} onChange={ubah} error={errors.name} autoComplete="name" />
          )}
          <FormField label="Email" name="email" type="email" value={nilai.email} onChange={ubah} error={errors.email} autoComplete="email" />
          <FormField
            label="Password"
            name="password"
            type="password"
            value={nilai.password}
            onChange={ubah}
            error={errors.password}
            hint={isRegister ? 'Minimal 8 karakter' : undefined}
            autoComplete={isRegister ? 'new-password' : 'current-password'}
          />
          {isRegister && (
            <FormField
              label="Ulangi password"
              name="password_confirmation"
              type="password"
              value={nilai.password_confirmation}
              onChange={ubah}
              autoComplete="new-password"
            />
          )}
          <Button type="submit" full disabled={loading}>
            {loading ? 'Memproses…' : isRegister ? 'Daftar' : 'Masuk'}
          </Button>
        </form>

        <p className="text-center text-sm text-gray-600">
          {isRegister ? 'Sudah punya akun? ' : 'Belum punya akun? '}
          <Link to={isRegister ? '/login' : '/register'} className="font-medium text-brand-700 hover:underline">
            {isRegister ? 'Masuk' : 'Daftar'}
          </Link>
        </p>
      </div>
    </div>
  )
}
