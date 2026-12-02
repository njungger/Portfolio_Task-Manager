import { createContext, useContext, useState } from 'react'
import { api, tokenStore } from './api'

// Context dipakai supaya semua komponen bisa tahu "sudah login atau belum"
// tanpa meneruskan props berlapis-lapis.
const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [token, setToken] = useState(tokenStore.get())

  async function masuk(res) {
    tokenStore.set(res.token)
    setToken(res.token)
  }
  async function login(form) {
    await masuk(await api.login(form))
  }
  async function register(form) {
    await masuk(await api.register(form))
  }
  async function logout() {
    try {
      await api.logout()
    } catch {
      // token sudah tidak valid pun, tetap keluarkan user
    }
    tokenStore.clear()
    setToken(null)
  }

  return <AuthContext value={{ token, login, register, logout }}>{children}</AuthContext>
}

export const useAuth = () => useContext(AuthContext)
