# To-Do & User Authentication API

## 📖 Tentang Aplikasi
Aplikasi ini adalah backend RESTful API yang dibangun menggunakan **Bun** dan **ElysiaJS**. Aplikasi ini menyediakan fitur manajemen tugas (To-Do list) dan sistem autentikasi pengguna (Registrasi, Login, dan manajemen sesi) yang terhubung dengan database **MySQL** menggunakan **Drizzle ORM**.

## 🏗️ Arsitektur & Struktur Folder
Aplikasi ini menggunakan struktur yang memisahkan antara routing, service (business logic), dan konfigurasi database.

```text
├── src/
│   ├── db/              # Konfigurasi koneksi database dan definisi skema (schema.ts)
│   ├── routes/          # Definisi endpoint API (contoh: users-route.ts)
│   ├── services/        # Logika bisnis dan interaksi database (contoh: users-service.ts)
│   └── index.ts         # Entry point aplikasi, inisiasi Elysia, dan routing utama (termasuk /todos)
├── tests/               # Unit testing untuk route dan service
├── drizzle/             # File migrasi database yang digenerate oleh Drizzle
├── .env                 # Konfigurasi environment variables
├── .env.example         # Template environment variables
├── package.json         # Konfigurasi project dan dependencies
├── bun.lock             # Lockfile untuk dependencies Bun
└── drizzle.config.ts    # Konfigurasi untuk Drizzle Kit
```

## 🔌 API yang Tersedia

### Todos API (Public)
* `GET /todos` - Mengambil semua data todo.
* `POST /todos` - Membuat todo baru. (Body: `title` string, `completed` boolean optional)
* `PUT /todos/:id` - Memperbarui todo berdasarkan ID. (Body: `title` string, `completed` boolean optional)
* `DELETE /todos/:id` - Menghapus todo berdasarkan ID.

### Users API
* `POST /api/users` - Registrasi pengguna baru. (Body: `name`, `email`, `password`)
* `POST /api/users/login` - Login pengguna. (Body: `name`, `email`, `password`) - *Mengembalikan token autentikasi.*
* `GET /api/users/current` - Mendapatkan profil pengguna yang sedang login. *(Membutuhkan header `Authorization: Bearer <token>`)*
* `DELETE /api/users/logout` - Logout pengguna / menghapus sesi. *(Membutuhkan header `Authorization: Bearer <token>`)*

## 🗄️ Schema Database
Database menggunakan 3 tabel utama:

1. **`todos`**
   * `id` (int, Primary Key, Auto Increment)
   * `title` (varchar 255, Not Null)
   * `completed` (boolean, Default: false)
2. **`users`**
   * `id` (int, Primary Key, Auto Increment)
   * `name` (varchar 255, Not Null)
   * `email` (varchar 255, Not Null, Unique)
   * `password` (varchar 255, Not Null)
   * `createdAt` (timestamp, Default: CURRENT_TIMESTAMP)
3. **`sessions`**
   * `id` (int, Primary Key, Auto Increment)
   * `token` (varchar 255, Not Null)
   * `userId` (int, Foreign Key ke `users.id`)
   * `createdAt` (timestamp, Default: CURRENT_TIMESTAMP)

## 🛠️ Cara Setup Project
1. Clone repositori ini atau ekstrak file project.
2. Pastikan Anda sudah menginstal [Bun](https://bun.sh/) di sistem Anda.
3. Install semua dependensi:
   ```bash
   bun install
   ```
4. Salin file `.env.example` menjadi `.env` dan sesuaikan konfigurasi koneksi MySQL Anda (seperti username, password, dan nama database).
   ```bash
   cp .env.example .env
   ```
5. Sinkronisasi skema database ke MySQL:
   ```bash
   bun run db:push
   ```

## 💻 Tech Stack
* **Runtime**: [Bun](https://bun.sh/)
* **Framework**: [ElysiaJS](https://elysiajs.com/)
* **Database**: MySQL

## 📦 Library yang Digunakan
* `elysia`: Web framework yang ringan dan cepat untuk Bun.
* `drizzle-orm` & `drizzle-kit`: ORM (Object Relational Mapping) yang type-safe untuk TypeScript.
* `mysql2`: Driver untuk koneksi ke database MySQL.
* `bcryptjs`: Library untuk melakukan hashing password demi keamanan autentikasi.

## 🚀 Cara Run Aplikasinya
Untuk menjalankan aplikasi dalam mode development (termasuk auto-reload saat ada perubahan file):
```bash
bun run dev
```
Aplikasi secara default akan berjalan di port yang ditentukan di file `.env` (biasanya di `localhost:3000`).

## 🧪 Cara Test Aplikasinya
Project ini menggunakan test runner bawaan dari Bun. Untuk menjalankan semua test yang ada di dalam folder `tests/`, gunakan perintah:
```bash
bun test
```
