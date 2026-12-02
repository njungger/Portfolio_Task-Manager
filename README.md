# Task Manager

Aplikasi **Task Manager** berbasis web untuk mengelola pekerjaan berdasarkan project. Aplikasi ini dibangun dengan arsitektur terpisah: **Laravel sebagai backend REST API** dan **React sebagai frontend**.

Pengguna dapat membuat akun, masuk, membuat project, mengelola task di dalam project, serta mengelompokkan task menggunakan kategori. Setiap task juga memiliki status dan tenggat waktu sehingga pekerjaan lebih mudah dipantau.

---

## Daftar Isi

- [Gambaran Umum](#gambaran-umum)
- [Fitur](#fitur)
- [Teknologi](#teknologi)
- [Arsitektur Aplikasi](#arsitektur-aplikasi)
- [Alur Penggunaan](#alur-penggunaan)
- [Model Data dan Relasi](#model-data-dan-relasi)
- [Struktur Direktori](#struktur-direktori)
- [API Endpoint](#api-endpoint)
- [Persyaratan](#persyaratan)
- [Konfigurasi dan Menjalankan Project](#konfigurasi-dan-menjalankan-project)
- [Validasi dan Otorisasi](#validasi-dan-otorisasi)
- [Catatan Implementasi](#catatan-implementasi)
- [Kontribusi](#kontribusi)
- [Lisensi](#lisensi)

## Gambaran Umum

Task Manager membantu pengguna mengatur pekerjaan dengan membaginya ke dalam beberapa project. Setiap project dapat memiliki banyak task. Task dapat diberi deskripsi, status pengerjaan, tenggat waktu, dan satu atau lebih kategori.

Aplikasi menggunakan dua bagian yang berkomunikasi melalui HTTP API:

1. **Backend (`task-api`)** — aplikasi Laravel yang menangani autentikasi, validasi, penyimpanan data, relasi database, dan otorisasi.
2. **Frontend (`task-frontend`)** — aplikasi React yang menyediakan antarmuka untuk berinteraksi dengan API.

Pemisahan ini membuat frontend dan backend dapat dikembangkan secara terpisah. Frontend berkomunikasi dengan backend melalui satu modul API client, sehingga alamat server API dapat diatur melalui environment variable.

### Preview aplikasi

Bagian ini cocok untuk menampilkan satu screenshot utama yang memberi gambaran paling jelas tentang aplikasi, misalnya halaman daftar project setelah pengguna berhasil login.

![Halaman daftar project Task Manager](docs/screenshots/projects.png)

## Fitur

### Autentikasi dan akun pengguna

- Registrasi menggunakan nama, email, password, dan konfirmasi password.
- Login menggunakan email dan password.
- Logout dengan menghapus token akses yang sedang digunakan.
- Autentikasi API menggunakan Laravel Sanctum Personal Access Token.
- Halaman aplikasi selain login dan registrasi dilindungi oleh pemeriksaan status login di frontend.

![Halaman login dan registrasi](docs/screenshots/auth.png)

### Pengelolaan project

- Melihat daftar project milik pengguna yang sedang login.
- Membuat project dengan nama dan deskripsi opsional.
- Mengubah informasi project.
- Menghapus project.
- Melihat jumlah task pada setiap project.
- Membuka halaman detail project untuk mengelola task di dalamnya.

![Halaman daftar project](docs/screenshots/projects.png)

### Pengelolaan task

- Membuat task di dalam project.
- Mengubah judul, deskripsi, status, tenggat waktu, dan kategori task.
- Menghapus task.
- Memfilter task berdasarkan status pada halaman detail project.
- Menampilkan ringkasan jumlah task, task selesai, dan task yang belum selesai.
- Mendukung status:
  - `pending` — Menunggu.
  - `in_progress` — Dikerjakan.
  - `done` — Selesai.
- Mendukung tenggat waktu (`due_date`).

![Halaman detail project dan daftar task](docs/screenshots/project-detail.png)

### Pengelolaan kategori

- Melihat daftar kategori.
- Membuat kategori baru.
- Mengubah nama kategori.
- Menghapus kategori.
- Melihat jumlah task yang menggunakan kategori.
- Menghubungkan beberapa kategori ke sebuah task.

Kategori pada implementasi backend bersifat global dan digunakan bersama oleh seluruh pengguna yang login, bukan dimiliki secara individual oleh pengguna.

![Halaman pengelolaan kategori](docs/screenshots/categories.png)

### Komentar task (backend API)

Backend menyediakan endpoint untuk menambahkan komentar pada task dan menghapus komentar. Penambahan komentar dibatasi pada pengguna yang berhak melihat task, sedangkan penghapusan komentar hanya dapat dilakukan oleh penulis komentar.

> **Catatan:** Pada frontend yang disertakan dalam arsip, belum ditemukan halaman atau komponen antarmuka komentar. Fitur komentar tersedia pada API backend, tetapi belum tampak terintegrasi ke antarmuka React.

### Antarmuka pengguna

- Navigasi antara halaman Project dan Kategori.
- Halaman login dan registrasi.
- Form tambah dan ubah menggunakan modal.
- Dialog konfirmasi sebelum penghapusan.
- Pesan kesalahan validasi dari backend ditampilkan pada form.
- Tampilan responsif: daftar task menggunakan tabel pada layar lebar dan kartu pada layar kecil.

## Teknologi

Teknologi yang dapat dikenali dari source code:

| Teknologi | Penggunaan |
| --- | --- |
| PHP | Bahasa pemrograman backend |
| Laravel | Framework backend dan REST API |
| Laravel Sanctum | Autentikasi API menggunakan personal access token |
| Eloquent ORM | Model dan relasi database |
| SQLite | Terdapat file database SQLite pada arsip; konfigurasi aktif tetap perlu diperiksa |
| React | Library untuk membangun antarmuka frontend |
| React Router | Routing halaman frontend |
| Vite | Tooling frontend yang digunakan melalui `import.meta.env` |
| Tailwind CSS | Styling antarmuka melalui directive `@import "tailwindcss"` |
| JavaScript (ES Modules) | Bahasa pemrograman frontend |

Versi Laravel, PHP, React, Vite, dan package lainnya **belum dapat dipastikan dari arsip yang tersedia**, karena `composer.json`, `package.json`, dan lockfile tidak disertakan.

## Arsitektur Aplikasi

```mermaid
flowchart TD
    U["Pengguna"] --> FE["Frontend React"]
    FE --> ROUTER["React Router"]
    FE --> CLIENT["API Client (src/lib/api.js)"]
    CLIENT -->|"HTTP JSON + Bearer Token"| API["Laravel REST API"]
    API --> AUTH["AuthController"]
    API --> CTRL["Resource Controllers"]
    AUTH --> SANCTUM["Laravel Sanctum"]
    CTRL --> POLICY["Authorization Policies"]
    CTRL --> ORM["Eloquent Models"]
    ORM --> DB[("Database")]
```

### Frontend

Folder `task-frontend` bertanggung jawab atas tampilan dan interaksi pengguna. Beberapa tanggung jawab utamanya:

- Mengatur halaman menggunakan React Router.
- Menyimpan status autentikasi melalui React Context.
- Menyimpan token akses pada `localStorage`.
- Mengirim request HTTP ke backend melalui `src/lib/api.js`.
- Menampilkan data project, task, dan kategori.
- Menangani loading state, error, validasi form, serta konfirmasi penghapusan.

### Backend

Folder `task-api` bertanggung jawab atas:

- Registrasi, login, dan logout.
- Pembuatan dan pengelolaan project.
- Pembuatan dan pengelolaan task.
- Pengelolaan kategori.
- Penambahan dan penghapusan komentar.
- Validasi input.
- Pembatasan akses berdasarkan kepemilikan project dan task.

Request API yang membutuhkan autentikasi menggunakan header:

```http
Authorization: Bearer YOUR_ACCESS_TOKEN
Accept: application/json
```

## Alur Penggunaan

1. Pengguna membuka aplikasi dan melakukan registrasi atau login.
2. Backend memvalidasi data autentikasi dan mengembalikan token.
3. Frontend menyimpan token untuk digunakan pada request berikutnya.
4. Pengguna masuk ke halaman Project.
5. Pengguna membuat project sebagai wadah pekerjaan.
6. Pengguna membuka project dan membuat task di dalamnya.
7. Pengguna dapat memberi kategori, mengatur status, dan menentukan tenggat waktu task.
8. Pengguna dapat memperbarui atau menghapus project, task, maupun kategori sesuai hak aksesnya.
9. Pengguna melakukan logout untuk menghapus token akses dari sesi frontend dan mencabut token aktif di backend.

## Model Data dan Relasi

Aplikasi memiliki lima model utama:

| Model | Fungsi |
| --- | --- |
| `User` | Menyimpan akun pengguna |
| `Project` | Menyimpan project yang dimiliki pengguna |
| `Task` | Menyimpan pekerjaan di dalam project |
| `Category` | Menyimpan kategori yang dapat dipasang pada task |
| `Comment` | Menyimpan komentar pada task |

### Relasi antarmodel

- `User` memiliki banyak `Project` (`one-to-many`).
- `Project` dimiliki oleh satu `User` (`many-to-one`).
- `Project` memiliki banyak `Task` (`one-to-many`).
- `Task` berada di dalam satu `Project` (`many-to-one`).
- `Task` dan `Category` memiliki relasi many-to-many melalui tabel pivot `category_task`.
- `Task` memiliki banyak `Comment` (`one-to-many`).
- `Comment` ditulis oleh satu `User`; relasi penulis dapat bernilai kosong jika akun penulis dihapus.

Diagram relasi:

```mermaid
erDiagram
    USERS ||--o{ PROJECTS : memiliki
    PROJECTS ||--o{ TASKS : berisi
    TASKS ||--o{ COMMENTS : memiliki
    USERS ||--o{ COMMENTS : menulis
    TASKS ||--o{ CATEGORY_TASK : dikelompokkan
    CATEGORIES ||--o{ CATEGORY_TASK : mengelompokkan

    USERS {
        bigint id PK
        string name
        string email
        string password
    }
    PROJECTS {
        bigint id PK
        bigint user_id FK
        string name
        text description
    }
    TASKS {
        bigint id PK
        bigint project_id FK
        string title
        text description
        enum status
        date due_date
    }
    CATEGORIES {
        bigint id PK
        string name
    }
    CATEGORY_TASK {
        bigint id PK
        bigint category_id FK
        bigint task_id FK
    }
    COMMENTS {
        bigint id PK
        bigint task_id FK
        bigint user_id FK
        text content
    }
```

## Struktur Direktori

```text
Laravel+React_Task-manager/
├── task-api/
│   ├── app/
│   │   ├── Http/
│   │   │   └── Controllers/
│   │   │       ├── AuthController.php
│   │   │       ├── CategoryController.php
│   │   │       ├── CommentController.php
│   │   │       ├── ProjectController.php
│   │   │       └── TaskController.php
│   │   ├── Models/
│   │   │   ├── Category.php
│   │   │   ├── Comment.php
│   │   │   ├── Project.php
│   │   │   ├── Task.php
│   │   │   └── User.php
│   │   ├── Policies/
│   │   │   ├── CommentPolicy.php
│   │   │   ├── ProjectPolicy.php
│   │   │   └── TaskPolicy.php
│   │   └── Providers/
│   ├── database/
│   │   ├── factories/
│   │   ├── migrations/
│   │   ├── seeders/
│   │   └── database.sqlite
│   └── routes/
│       ├── api.php
│       ├── console.php
│       └── web.php
│
└── task-frontend/
    └── src/
        ├── components/
        │   ├── ui/
        │   ├── Badge.jsx
        │   ├── Button.jsx
        │   ├── Container.jsx
        │   ├── Layout.jsx
        │   └── PageHeader.jsx
        ├── lib/
        │   ├── api.js
        │   ├── auth.jsx
        │   ├── format.js
        │   └── hooks.js
        ├── pages/
        │   ├── AuthPage.jsx
        │   ├── Categories.jsx
        │   ├── ProjectDetail.jsx
        │   └── Projects.jsx
        ├── App.jsx
        ├── index.css
        └── main.jsx
```

Struktur di atas merangkum file aplikasi yang terdapat pada arsip. Beberapa file konfigurasi standar Laravel/Vite dan manifest dependency tidak disertakan.

## API Endpoint

Semua endpoint pada `routes/api.php` otomatis memiliki prefix `/api`.

### Autentikasi

| Method | Endpoint | Autentikasi | Keterangan |
| --- | --- | --- | --- |
| POST | `/api/register` | Tidak | Membuat akun dan mengembalikan token |
| POST | `/api/login` | Tidak | Login dan mengembalikan token |
| POST | `/api/logout` | Ya | Menghapus token akses yang sedang digunakan |

Endpoint login memiliki middleware `throttle:10,1` untuk membatasi percobaan login.

### Project

Semua endpoint project membutuhkan autentikasi.

| Method | Endpoint | Keterangan |
| --- | --- | --- |
| GET | `/api/projects` | Mengambil project milik pengguna |
| POST | `/api/projects` | Membuat project |
| GET | `/api/projects/{project}` | Mengambil detail project |
| PUT/PATCH | `/api/projects/{project}` | Memperbarui project |
| DELETE | `/api/projects/{project}` | Menghapus project |

### Task

Semua endpoint task membutuhkan autentikasi.

| Method | Endpoint | Keterangan |
| --- | --- | --- |
| GET | `/api/tasks` | Mengambil daftar task |
| POST | `/api/tasks` | Membuat task |
| GET | `/api/tasks/{task}` | Mengambil detail task |
| PUT/PATCH | `/api/tasks/{task}` | Memperbarui task |
| DELETE | `/api/tasks/{task}` | Menghapus task |

Endpoint daftar task mendukung query parameter berikut:

| Parameter | Fungsi |
| --- | --- |
| `status` | Filter berdasarkan status task |
| `project_id` | Filter berdasarkan project |
| `category_id` | Filter berdasarkan kategori |
| `search` | Mencari judul task |

Daftar task menggunakan pagination sebanyak 50 data per halaman.

Contoh:

```http
GET /api/tasks?project_id=1&status=in_progress
```

### Kategori

Semua endpoint kategori membutuhkan autentikasi.

| Method | Endpoint | Keterangan |
| --- | --- | --- |
| GET | `/api/categories` | Mengambil daftar kategori dan jumlah task |
| POST | `/api/categories` | Membuat kategori |
| GET | `/api/categories/{category}` | Mengambil detail kategori |
| PUT/PATCH | `/api/categories/{category}` | Memperbarui kategori |
| DELETE | `/api/categories/{category}` | Menghapus kategori |

### Komentar

Semua endpoint komentar membutuhkan autentikasi.

| Method | Endpoint | Keterangan |
| --- | --- | --- |
| POST | `/api/tasks/{task}/comments` | Menambahkan komentar pada task |
| DELETE | `/api/comments/{comment}` | Menghapus komentar |

### Format respons dan validasi

Backend mengembalikan data dalam format JSON. Jika validasi request gagal, Laravel mengembalikan respons HTTP `422` dengan pesan kesalahan per field. Frontend membaca pesan tersebut dan menampilkannya pada form.

Status HTTP yang umum digunakan:

- `200` — request berhasil.
- `201` — data berhasil dibuat.
- `204` — aksi berhasil tanpa response body, misalnya logout atau penghapusan.
- `401` — autentikasi gagal atau token tidak valid.
- `403` — pengguna tidak memiliki izin.
- `404` — resource tidak ditemukan.
- `422` — validasi input gagal.

## Persyaratan

Siapkan perangkat pengembangan berikut:

### Backend

- PHP dengan versi yang kompatibel dengan versi Laravel yang digunakan.
- Composer.
- Database yang didukung konfigurasi Laravel (arsip menyertakan file SQLite).
- Ekstensi PHP yang dibutuhkan oleh Laravel dan driver database pilihan.

### Frontend

- Node.js.
- npm atau package manager lain yang sesuai dengan manifest project.
- Browser modern.

> Versi minimum dan versi dependency yang tepat perlu ditentukan dari `composer.json` dan `package.json`. Kedua file tersebut tidak terdapat pada ZIP yang diperiksa.

## Konfigurasi dan Menjalankan Project

Project di dalam arsip belum menyertakan manifest dependency (`composer.json`, `package.json`) maupun lockfile. Karena itu, langkah berikut menjelaskan konfigurasi yang diperlukan, tetapi instalasi dependency belum dapat dilakukan secara andal hanya dari arsip ini. Lengkapi file manifest dari project sumber sebelum menjalankan perintah instalasi.

### 1. Backend Laravel

Masuk ke direktori backend:

```bash
cd task-api
```

Pada repository lengkap, instal dependency:

```bash
composer install
```

Siapkan file environment dari template Laravel:

```bash
cp .env.example .env
```

Jika `.env.example` tidak tersedia, buat `.env` berdasarkan konfigurasi yang diperlukan oleh aplikasi Laravel dan sesuaikan dengan versi project.

Atur koneksi database. Untuk SQLite, konfigurasi umumnya seperti berikut:

```env
DB_CONNECTION=sqlite
DB_DATABASE=/absolute/path/to/task-api/database/database.sqlite
```

Pastikan file database tersedia dan path-nya sesuai lingkungan lokal. Alternatifnya, gunakan database lain yang didukung Laravel dan sesuaikan konfigurasi `.env`.

Generate application key:

```bash
php artisan key:generate
```

Jalankan migration:

```bash
php artisan migrate
```

Seeder pada project membuat satu akun contoh dengan nama `Test User` dan email `test@example.com`. Password berasal dari `UserFactory`, sehingga periksa factory sebelum menggunakan akun tersebut. Jalankan seeder jika memang diperlukan:

```bash
php artisan db:seed
```

Jalankan server backend:

```bash
php artisan serve
```

Secara default, Laravel berjalan pada:

```text
http://127.0.0.1:8000
```

API tersedia dengan prefix:

```text
http://127.0.0.1:8000/api
```

### 2. Frontend React

Buka terminal baru, lalu masuk ke direktori frontend:

```bash
cd task-frontend
```

Setelah `package.json` dan lockfile yang sesuai tersedia, instal dependency:

```bash
npm install
```

Buat file `.env` pada direktori `task-frontend` dan tentukan URL API:

```env
VITE_API_URL=http://localhost:8000/api
```

Frontend menggunakan nilai tersebut sebagai alamat dasar API. Jika variabel tidak ditentukan, kode menggunakan default `http://localhost:8000/api`.

Jalankan development server sesuai script pada `package.json` project:

```bash
npm run dev
```

Buka URL lokal yang ditampilkan oleh Vite di terminal.

### 3. Hal yang perlu diperiksa jika frontend dan backend gagal terhubung

- Pastikan backend Laravel sedang berjalan.
- Pastikan `VITE_API_URL` menunjuk ke alamat API yang benar dan berakhiran `/api`.
- Pastikan konfigurasi CORS backend mengizinkan origin frontend.
- Pastikan token Bearer dikirim pada request endpoint yang membutuhkan autentikasi.
- Setelah mengubah environment variable Vite, jalankan ulang development server.

## Validasi dan Otorisasi

Backend tidak hanya mengandalkan proteksi halaman frontend. Hak akses juga diperiksa pada sisi server melalui Laravel Policies.

### Kepemilikan project

- Project dibuat melalui relasi user yang sedang login, sehingga `user_id` ditentukan dari token, bukan dari body request.
- Pengguna hanya mendapatkan daftar project miliknya.
- Pengguna hanya dapat melihat, mengubah, dan menghapus project miliknya.

### Kepemilikan task

Task tidak memiliki `user_id` secara langsung. Kepemilikan task mengikuti project induknya.

- Daftar task dibatasi pada task yang project-nya dimiliki pengguna.
- Pengguna harus memiliki hak akses terhadap project untuk membuat task di dalamnya.
- Pengguna hanya dapat melihat, mengubah, dan menghapus task pada project miliknya.

### Komentar

- Pengguna harus memiliki akses untuk melihat task sebelum menambahkan komentar.
- `user_id` komentar ditentukan dari pengguna yang sedang login, bukan dari request body.
- Hanya penulis komentar yang dapat menghapus komentar tersebut.

### Kategori

Kategori tidak memiliki `user_id` dan endpoint kategori tersedia bagi pengguna yang sudah terautentikasi. Dengan demikian, kategori digunakan bersama oleh para pengguna aplikasi.

## Catatan Implementasi

Beberapa hal penting yang terlihat dari implementasi:

- Token autentikasi disimpan di `localStorage` dengan key `tm_token`.
- API client terpusat di `task-frontend/src/lib/api.js`.
- Jika API mengembalikan HTTP `401`, API client menghapus token lokal.
- Status task disimpan sebagai `pending`, `in_progress`, atau `done`; frontend menampilkan label berbahasa Indonesia.
- Penghapusan project akan menghapus task terkait berdasarkan aturan cascade database.
- Kategori dapat dipasang pada banyak task dan satu task dapat memiliki banyak kategori.
- Endpoint daftar task menyediakan pencarian dan filter, tetapi halaman frontend yang disertakan baru menggunakan filter status pada halaman detail project.
- Endpoint komentar tersedia di backend, tetapi belum ada integrasi antarmuka komentar yang terlihat pada frontend dalam arsip.
- ZIP tidak menyertakan manifest dependency, lockfile, dan seluruh file konfigurasi standar. Pastikan file tersebut disertakan dalam repository GitHub agar orang lain dapat memasang dan menjalankan aplikasi secara konsisten.
- Jangan commit token, password, atau kredensial database yang bersifat rahasia.
