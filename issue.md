# Planning: Implementasi Fitur Registrasi User Baru (ElysiaJS + Drizzle + MySQL)

Dokumen ini berisi panduan perencanaan langkah demi langkah untuk mengimplementasikan fitur registrasi user. Panduan ini dirancang untuk junior programmer atau model AI agar dapat mengimplementasikan fitur ini dengan standar yang konsisten.

---

## 1. Spesifikasi Fitur

### A. Skema Tabel `users`
Tabel `users` didefinisikan pada database MySQL menggunakan Drizzle ORM dengan spesifikasi:
* `id`: Integer, auto increment, primary key.
* `name`: Varchar(255), not null.
* `email`: Varchar(255), not null, unique.
* `password`: Varchar(255), not null (berisi hash dari bcrypt).
* `created_at`: Timestamp, default `current_timestamp`.

### B. Endpoint API Registrasi
* **Endpoint**: `POST /api/users`
* **Request Body**:
  ```json
  {
    "name": "Eko",
    "email": "eko@localhost",
    "password": "rahasia"
  }
  ```
* **Response Body (Success - HTTP 201 Created)**:
  ```json
  {
    "data": "OK"
  }
  ```
* **Response Body (Error - Email Sudah Terdaftar - HTTP 400 Bad Request)**:
  ```json
  {
    "error": "Email sudah terdaftar"
  }
  ```

---

## 2. Struktur Folder & Berkas Baru
Pastikan struktur penamaan file mengikuti pola modular berikut di dalam direktori `src`:
```text
src/
├── db/
│   └── schema.ts           # Edit: tambahkan definisi tabel users
├── services/
│   └── users-service.ts    # Baru: logika bisnis registrasi (hash & DB query)
├── routes/
│   └── users-route.ts      # Baru: definisi routing Elysia & schema validator
└── index.ts                # Edit: pasang route ke aplikasi utama
```

---

## 3. Tahapan Implementasi

### Langkah 1: Inisialisasi Dependensi Hashing
Kita membutuhkan modul untuk melakukan hashing password menggunakan bcrypt.
* Jalankan perintah berikut untuk menginstal `bcryptjs` (lebih aman dan stabil untuk dijalankan di berbagai OS tanpa perlu kompilasi C++):
  ```bash
  bun add bcryptjs
  bun add -d @types/bcryptjs
  ```

### Langkah 2: Tambahkan Skema Tabel `users`
* Buka berkas [src/db/schema.ts](file:///d:/downloads/project/src/db/schema.ts).
* Impor fungsi-fungsi MySQL yang diperlukan dari `drizzle-orm/mysql-core` (seperti `mysqlTable`, `int`, `varchar`, `timestamp`).
* Definisikan tabel `users` dengan constraint `unique()` pada kolom `email`.
* Contoh deklarasi skema:
  ```typescript
  import { mysqlTable, int, varchar, timestamp } from "drizzle-orm/mysql-core";
  import { sql } from "drizzle-orm";

  export const users = mysqlTable("users", {
    id: int("id").primaryKey().autoincrement(),
    name: varchar("name", { length: 255 }).notNull(),
    email: varchar("email", { length: 255 }).notNull().unique(),
    password: varchar("password", { length: 255 }).notNull(),
    createdAt: timestamp("created_at").default(sql`CURRENT_TIMESTAMP`).notNull(),
  });
  ```

### Langkah 3: Eksekusi Migrasi Database
* Lakukan generate file migrasi SQL baru:
  ```bash
  bun run db:generate
  ```
* Push/terapkan perubahan tabel ke database MySQL lokal:
  ```bash
  bun run db:push
  ```

### Langkah 4: Buat Service Registrasi (`users-service.ts`)
* Buat file baru di [src/services/users-service.ts](file:///d:/downloads/project/src/services/users-service.ts).
* Buat fungsi/method `registerUser` yang menerima parameter `name`, `email`, dan `password`.
* **Alur Logika**:
  1. Cek apakah email sudah terdaftar di database menggunakan query select Drizzle ORM (misal `db.select().from(users).where(eq(users.email, email))`).
  2. Jika email sudah ada, lemparkan error (*throw error*) dengan pesan `"Email sudah terdaftar"`.
  3. Jika email belum terdaftar, lakukan hash password menggunakan `bcryptjs.hash(password, 10)`.
  4. Masukkan data pengguna baru (name, email, hashed password) ke tabel `users` menggunakan query insert Drizzle ORM.
  5. Kembalikan nilai sukses atau data yang menandakan pembuatan berhasil.

### Langkah 5: Buat Route Registrasi (`users-route.ts`)
* Buat file baru di [src/routes/users-route.ts](file:///d:/downloads/project/src/routes/users-route.ts).
* Inisialisasi router Elysia baru (misal `const usersRoute = new Elysia({ prefix: "/api/users" })`).
* Buat handler `POST "/"` (yang akan menjadi `POST /api/users` karena prefix):
  * Gunakan skema validasi bawaan Elysia (`t.Object`) untuk memastikan request body memiliki properti `name`, `email`, dan `password` berupa string.
  * Panggil method service `registerUser` di dalam blok `try...catch`.
  * **Penanganan Sukses**:
    * Set response status ke `201` (Created) dan kembalikan `{ "data": "OK" }`.
  * **Penanganan Error**:
    * Jika error pesan adalah `"Email sudah terdaftar"`, set response status ke `400` (Bad Request) dan kembalikan `{ "error": "Email sudah terdaftar" }`.
    * Untuk error lainnya, tangani sebagai server error (HTTP 500) dan kembalikan pesan error generic.
* Export default / export named router tersebut.

### Langkah 6: Integrasikan Route ke Aplikasi Utama (`index.ts`)
* Buka berkas [src/index.ts](file:///d:/downloads/project/src/index.ts).
* Impor router `usersRoute` yang baru dibuat.
* Sambungkan/daftarkan router tersebut ke instance utama Elysia menggunakan `.use()` (misal `.use(usersRoute)`).

---

## 4. Kriteria Pengujian (Verification Checklist)
* [ ] Jalankan server local (`bun run dev`).
* [ ] Lakukan request `POST /api/users` dengan email baru menggunakan alat uji HTTP (curl/Postman) dan pastikan mendapatkan response `{ "data": "OK" }` dengan status HTTP `201`.
* [ ] Lakukan kembali request `POST /api/users` dengan email yang sama dan pastikan mendapatkan response `{ "error": "Email sudah terdaftar" }` dengan status HTTP `400`.
* [ ] Verifikasi di database MySQL bahwa password tersimpan dalam bentuk terenkripsi hash (bukan plain-text).
