// Satu-satunya tempat yang bicara ke backend.
// Kalau nanti backend diganti (Express, Django, dll.), cukup sesuaikan file ini
// dan BASE_URL di .env; komponen lain tidak perlu berubah.

const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8000/api'
const TOKEN_KEY = 'tm_token'

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (t) => localStorage.setItem(TOKEN_KEY, t),
  clear: () => localStorage.removeItem(TOKEN_KEY),
}

// Error yang membawa status HTTP dan (untuk 422) pesan per kolom.
export class ApiError extends Error {
  constructor(message, status, errors = {}) {
    super(message)
    this.status = status
    this.errors = errors // { title: 'Judul wajib diisi' }
  }
}

// Laravel mengirim errors: { title: ['pesan1', ...] } -> ambil pesan pertama tiap kolom.
function ratakan(errors = {}) {
  return Object.fromEntries(
    Object.entries(errors).map(([k, v]) => [k, Array.isArray(v) ? v[0] : v]),
  )
}

async function request(path, { method = 'GET', body, params } = {}) {
  const url = new URL(BASE_URL.replace(/\/$/, '') + path, window.location.origin)
  if (params) {
    Object.entries(params).forEach(([k, v]) => {
      if (v !== '' && v != null) url.searchParams.set(k, v)
    })
  }

  const headers = { Accept: 'application/json' } // wajib: agar error validasi jadi JSON 422
  if (body) headers['Content-Type'] = 'application/json'
  const token = tokenStore.get()
  if (token) headers.Authorization = `Bearer ${token}`

  let response
  try {
    response = await fetch(url, { method, headers, body: body ? JSON.stringify(body) : undefined })
  } catch {
    // fetch hanya melempar bila jaringan/CORS gagal, bukan untuk 4xx/5xx
    throw new ApiError('Tidak bisa terhubung ke server. Periksa alamat API dan CORS.', 0)
  }

  if (response.status === 204) return null
  const data = await response.json().catch(() => null)

  if (!response.ok) {
    if (response.status === 401) tokenStore.clear()
    throw new ApiError(data?.message ?? `Terjadi kesalahan (${response.status})`, response.status, ratakan(data?.errors))
  }
  return data
}

// Respons bisa berupa array langsung, { data: [...] } (Resource), atau paginate().
export const daftar = (res) => (Array.isArray(res) ? res : (res?.data ?? []))

export const api = {
  register: (b) => request('/register', { method: 'POST', body: b }),
  login: (b) => request('/login', { method: 'POST', body: b }),
  logout: () => request('/logout', { method: 'POST' }),

  projects: () => request('/projects'),
  createProject: (b) => request('/projects', { method: 'POST', body: b }),
  updateProject: (id, b) => request(`/projects/${id}`, { method: 'PUT', body: b }),
  deleteProject: (id) => request(`/projects/${id}`, { method: 'DELETE' }),
  project: (id) => request(`/projects/${id}`),

  tasks: (params) => request('/tasks', { params }),
  createTask: (b) => request('/tasks', { method: 'POST', body: b }),
  updateTask: (id, b) => request(`/tasks/${id}`, { method: 'PUT', body: b }),
  deleteTask: (id) => request(`/tasks/${id}`, { method: 'DELETE' }),

  categories: () => request('/categories'),
  createCategory: (b) => request('/categories', { method: 'POST', body: b }),
  updateCategory: (id, b) => request(`/categories/${id}`, { method: 'PUT', body: b }),
  deleteCategory: (id) => request(`/categories/${id}`, { method: 'DELETE' }),
}
