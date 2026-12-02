import { NavLink, Navigate, Outlet } from 'react-router-dom'
import Container from './Container'
import Button from './Button'
import { useAuth } from '../lib/auth'

const tab = 'cursor-pointer rounded-md px-3 py-1.5 text-sm font-medium whitespace-nowrap focus-visible:outline-2 focus-visible:outline-brand-600'
const aktif = 'bg-brand-50 text-brand-700'
const nonaktif = 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'

export default function Layout() {
  const { token, logout } = useAuth()
  // Penjaga halaman: belum login -> lempar ke /login
  if (!token) return <Navigate to="/login" replace />

  return (
    <div className="flex min-h-screen flex-col bg-gray-50 text-gray-900">
      <header className="sticky top-0 z-10 border-b border-gray-200 bg-white/90 backdrop-blur">
        <Container>
          <div className="flex h-16 items-center justify-between gap-4">
            <span className="text-lg font-bold text-brand-600">Task Manager</span>
            <Button variant="ghost" size="sm" onClick={logout}>
              Keluar
            </Button>
          </div>
          <nav aria-label="Navigasi utama" className="-mx-1 flex gap-1 overflow-x-auto pb-2">
            {[
              ['/projects', 'Project'],
              ['/categories', 'Kategori'],
            ].map(([to, label]) => (
              <NavLink key={to} to={to} className={({ isActive }) => `${tab} ${isActive ? aktif : nonaktif}`}>
                {label}
              </NavLink>
            ))}
          </nav>
        </Container>
      </header>
      <main className="flex-1 py-8 sm:py-12">
        <Container>
          <Outlet />
        </Container>
      </main>
      <footer className="border-t border-gray-200 bg-white py-6">
        <Container>
          <p className="text-center text-sm text-gray-600">Task Manager · frontend React terpisah dari backend Laravel</p>
        </Container>
      </footer>
    </div>
  )
}
