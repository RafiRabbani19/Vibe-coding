# Planning: Inisialisasi Proyek Web Service dengan Bun, ElysiaJS, Drizzle ORM, dan MySQL

Dokumen ini berisi panduan tingkat tinggi (high-level planning) untuk menginisialisasi proyek backend baru di folder ini. Panduan ini dirancang agar mudah dipahami dan dieksekusi oleh programmer lain atau model AI.

---

## 1. Spesifikasi Stack Teknologi
* **Runtime**: [Bun](https://bun.sh/)
* **Web Framework**: [ElysiaJS](https://elysiajs.com/)
* **ORM**: [Drizzle ORM](https://orm.drizzle.team/)
* **Database**: MySQL (menggunakan driver `mysql2`)

---

## 2. Struktur Folder yang Direkomendasikan
```text
├── src/
│   ├── db/
│   │   ├── index.ts          # Inisialisasi koneksi database (Drizzle + Client)
│   │   └── schema.ts         # Definisi skema tabel database
│   ├── routes/               # Modular router/controller (opsional, untuk kerapihan)
│   └── index.ts              # Entry point aplikasi ElysiaJS
├── drizzle/                  # Folder output migrasi SQL (dihasilkan oleh drizzle-kit)
├── .env                      # File konfigurasi environment (tidak masuk git)
├── .env.example              # Template variabel environment
├── drizzle.config.ts         # Konfigurasi Drizzle Kit untuk migrasi
├── package.json              # Manajer proyek & dependensi
└── tsconfig.json             # Konfigurasi TypeScript
```

---

## 3. Langkah-Langkah Implementasi

### Langkah 1: Inisialisasi Proyek Bun
* Inisialisasi proyek TypeScript kosong menggunakan perintah bawaan Bun (`bun init`).
* Sesuaikan konfigurasi `tsconfig.json` bawaan jika diperlukan.

### Langkah 2: Instalasi Dependensi
* **Dependensi Utama**:
  * `elysia` (Web framework)
  * `drizzle-orm` (ORM)
  * `mysql2` (Database client driver untuk MySQL)
* **Dependensi Pengembangan (Dev Dependencies)**:
  * `drizzle-kit` (CLI tool untuk mengelola migrasi)
  * `@types/node` (Type definitions untuk Node/Bun)

### Langkah 3: Konfigurasi Environment & Database Connection
* Buat file `.env` dan `.env.example` yang mendefinisikan variabel koneksi database MySQL:
  ```env
  DATABASE_URL=mysql://user:password@localhost:3306/db_name
  PORT=3000
  ```
* Buat file konfigurasi database di `src/db/index.ts` untuk menginisialisasi client `mysql2` dengan koneksi pool dan menghubungkannya dengan Drizzle ORM.

### Langkah 4: Pembuatan Skema Database & Konfigurasi Drizzle Kit
* Definisikan setidaknya satu tabel contoh (misalnya tabel `users` atau `tasks`) di `src/db/schema.ts` menggunakan tipe data MySQL yang disediakan oleh Drizzle.
* Buat file konfigurasi `drizzle.config.ts` di root folder. Konfigurasi ini mengarahkan Drizzle Kit ke file skema (`src/db/schema.ts`), folder output migrasi (`drizzle/`), dan detail database MySQL dari `.env`.

### Langkah 5: Eksekusi Migrasi Database
* Tambahkan script di `package.json` untuk mempermudah eksekusi Drizzle Kit:
  * Script untuk generate migrasi berdasarkan skema: `drizzle-kit generate`
  * Script untuk push/run migrasi langsung ke database: `drizzle-kit push` atau `drizzle-kit migrate`
* Jalankan proses generate dan push migrasi pertama untuk membuat tabel di database MySQL.

### Langkah 6: Pembuatan Server Utama (ElysiaJS)
* Di file `src/index.ts`:
  * Impor `Elysia` dan buat instance aplikasi.
  * Buat endpoint HTTP sederhana untuk verifikasi (misalnya: GET `/` yang mengembalikan status server).
  * Buat endpoint CRUD dasar yang terhubung dengan database menggunakan Drizzle ORM untuk membaca dan menulis data pada tabel yang telah didefinisikan di Langkah 4.
  * Jalankan server Elysia untuk mendengarkan (listen) pada port yang ditentukan di environment.

### Langkah 7: Pengujian & Validasi
* Tambahkan script start/dev di `package.json` menggunakan hot reload bawaan Bun (`bun --watch src/index.ts`).
* Verifikasi bahwa:
  1. Aplikasi berjalan tanpa error runtime.
  2. Endpoint REST API merespons dengan benar.
  3. Operasi database (membaca/menulis data) berhasil dilakukan pada database MySQL.

---

## 4. Kriteria Keberhasilan (Definition of Done)
1. Terdapat file `package.json` dengan dependensi yang tepat dan script untuk menjalankan server serta migrasi.
2. Drizzle ORM terkonfigurasi dengan driver `mysql2`.
3. Skema tabel MySQL didefinisikan menggunakan Drizzle.
4. Migrasi berhasil di-generate dan diterapkan ke database MySQL.
5. Server ElysiaJS berjalan di runtime Bun dan memiliki minimal satu endpoint API yang melakukan query ke database MySQL secara sukses.
