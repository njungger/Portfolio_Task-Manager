import { useCallback, useEffect, useState } from 'react'
import { daftar } from './api'

// Mengambil daftar dari API sambil mengelola 3 keadaan: loading, error, data.
// `deps` = hal yang bila berubah, data diambil ulang (mis. filter status).
export function useDaftar(fetcher, deps = []) {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [versi, setVersi] = useState(0)

  useEffect(() => {
    let batal = false // cegah setState bila komponen sudah pindah halaman
    setLoading(true)
    setError('')
    fetcher()
      .then((res) => !batal && setData(daftar(res)))
      .catch((e) => !batal && setError(e.message))
      .finally(() => !batal && setLoading(false))
    return () => {
      batal = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, versi])

  const muatUlang = useCallback(() => setVersi((v) => v + 1), [])
  return { data, loading, error, muatUlang }
}

// Setelah submit gagal, pindahkan fokus ke kolom pertama yang error (aksesibilitas).
export function useFokusError(formRef, errors) {
  useEffect(() => {
    if (Object.keys(errors).length) formRef.current?.querySelector('[aria-invalid="true"]')?.focus()
  }, [errors, formRef])
}
