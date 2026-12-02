# Task Manager — Frontend React (terpisah dari Laravel)

React 19 + Vite + Tailwind v4 + React Router. Berjalan di `http://localhost:5173`, backend Laravel di `http://localhost:8000`. Keduanya **dua aplikasi berbeda** yang hanya berbicara lewat HTTP/JSON.

## Menjalankan

```bash
# Terminal 1 — backend (di folder Laravel)
php artisan serve                  # http://localhost:8000

# Terminal 2 — frontend (di folder ini)
npm install
cp .env.example .env               # lalu sesuaikan VITE_API_URL
npm run dev                        # http://localhost:5173
```

`.env`:
```
VITE_API_URL=http://localhost:8000/api        # atau .../api/v1 bila routes-mu diberi prefix v1
```
Variabel Vite **harus** berawalan `VITE_`, dan baru terbaca setelah `npm run dev` dijalankan ulang.

## Kenapa bisa dipisah? Dan apa yang harus diperhatikan

Backend-mu sudah memakai **token Sanctum** (`Authorization: Bearer ...`), bukan cookie session. Itu persis yang dibutuhkan frontend terpisah: token disimpan di `localStorage`, dikirim di setiap request. Tidak ada CSRF, tidak ada `@csrf`, tidak ada Blade.

Satu hal baru yang muncul karena dipisah: **CORS**.

- Browser menganggap `localhost:5173` dan `localhost:8000` sebagai **origin berbeda** (port beda = origin beda).
- Secara bawaan browser memblokir JavaScript membaca respons dari origin lain, kecuali server membalas dengan header `Access-Control-Allow-Origin`.
- Untuk request dengan header `Authorization` atau body JSON, browser lebih dulu mengirim request **preflight** (`OPTIONS`). Server harus membalasnya dengan izin.
- Laravel 11/12 sudah memasang middleware `HandleCors` secara global, dan bawaannya mengizinkan semua origin untuk path `api/*`. Jadi **kemungkinan besar langsung jalan tanpa perubahan.** (Ini berdasarkan perilaku bawaan Laravel; coba sendiri di mesinmu.)
- Gejala CORS gagal: di console browser muncul `blocked by CORS policy`, dan aplikasi menampilkan "Tidak bisa terhubung ke server. Periksa alamat API dan CORS." Di tab Network request tidak punya status code.

Kalau ingin membatasi origin (disarankan untuk production):
```bash
php artisan config:publish cors
```
lalu di `config/cors.php`:
```php
'paths' => ['api/*'],
'allowed_origins' => ['http://localhost:5173'],   // di production: domain frontend-mu
'allowed_methods' => ['*'],
'allowed_headers' => ['*'],
'supports_credentials' => false,                  // false karena pakai token, bukan cookie
```
Lalu `php artisan config:clear`.

## Kontrak API yang diharapkan frontend

Sesuai controller di `Logika-Transaksi-Controller.md`. Semua kecuali login/register butuh token.

| Aksi | Request | Respons yang dibaca frontend |
|---|---|---|
| Daftar | `POST /register` `{name,email,password,password_confirmation}` | `{ token }` (**wajib ada `token`**) |
| Masuk | `POST /login` `{email,password}` | `{ token }`, 401 bila salah |
| Keluar | `POST /logout` | 204 |
| Daftar project | `GET /projects` | array project, tiap item punya `tasks_count` (`withCount('tasks')`) |
| Detail project | `GET /projects/{id}` | objek project (`name`, `description`) |
| CRUD project | `POST/PUT/DELETE /projects[/{id}]` | `{name, description}` |
| Daftar task | `GET /tasks?project_id=1&status=done` | array, atau `{data:[...]}` dari paginate/Resource. Tiap task punya `categories` |
| CRUD task | `POST /tasks` `{title,description,status,due_date,category_ids,project_id}`; `PUT /tasks/{id}` (tanpa `project_id`) | task |
| Kategori | `GET /categories` (dengan `tasks_count`), `POST/PUT/DELETE` | `{name}` |

Format error validasi yang dibaca: `422 { "errors": { "title": ["pesan"] } }`, yaitu format standar Laravel. Request selalu mengirim `Accept: application/json`; tanpanya Laravel membalas redirect HTML, bukan JSON 422.

Fungsi `daftar()` di `src/lib/api.js` menerima array biasa maupun `{data:[...]}`, jadi tidak masalah kalau sebagian endpoint memakai API Resource.

### Penyesuaian backend yang mungkin perlu
1. **`due_date`**: frontend mengirim tenggat. Tambahkan `'due_date' => 'nullable|date'` ke validasi `store` dan `update` Task; kalau tidak, `validated()` akan membuangnya tanpa error. Kolom `due_date` juga harus ada di migration dan `$fillable`.
2. **`tasks_count`** pada project dan kategori memerlukan `withCount('tasks')` di `index` masing-masing.
3. **Task `index`** harus mengembalikan `categories` (`with('categories')`) dan mendukung filter `project_id` dan `status`.
4. **Paginasi**: `paginate(10)` hanya mengembalikan 10 task pertama, dan frontend ini **belum punya tombol halaman berikutnya** (paginasi belum dipelajari). Untuk saat ini hanya halaman pertama yang tampil.

## Struktur dan pola

```
src/
  lib/api.js        satu-satunya tempat yang tahu alamat & bentuk API (+ ApiError, tokenStore)
  lib/auth.jsx      Context: token, login, register, logout
  lib/hooks.js      useDaftar (loading/error/data), useFokusError
  lib/format.js     tanggal, STATUS
  components/       Container, Button, Badge, Layout, PageHeader
  components/ui/    FormField, Modal, Alert, StatCard, EmptyState, ConfirmDelete
  pages/            AuthPage, Projects, ProjectDetail, Categories
```

Hal baru dibanding pola sebelumnya (masing-masing satu konsep):
- **React Router** (`NavLink`, `useParams`, `Navigate`, `Outlet`) untuk banyak halaman.
- **Context** (`AuthProvider`) agar semua komponen tahu status login.
- **Custom hook** `useDaftar` agar loading/error/data tidak ditulis ulang di tiap halaman.

## Kalau backend diganti framework lain
Yang berubah hanya `src/lib/api.js` (path, bentuk body, nama field token/error) dan `VITE_API_URL`. Komponen dan halaman tidak tersentuh. Itulah gunanya semua panggilan jaringan lewat satu file.

## Yang sudah diuji dan yang belum
- Diuji dengan **API tiruan** (bukan Laravel sungguhan) di 375/768/1280px: login, daftar project, detail, form task dengan 422 dari server, validasi lokal, filter status, daftar kategori. Tidak ada scroll horizontal; token terkirim di header; `project_id` terkirim sebagai angka.
- **Belum diuji** terhadap backend Laravel-mu yang asli (termasuk CORS), pembaca layar, dan browser selain Chromium.
- Belum ada: paginasi, toast, mode gelap, pembaruan cepat status task tanpa membuka form.
