import { db } from "../db";
import { users, sessions } from "../db/schema";
import { eq } from "drizzle-orm";
import bcryptjs from "bcryptjs";

export class UsersService {
  /**
   * Mendaftarkan pengguna baru ke dalam sistem.
   * Fungsi ini akan mengecek apakah email sudah terdaftar, melakukan hashing pada password,
   * dan menyimpan data pengguna ke database.
   * 
   * @param data - Objek yang berisi nama, email, dan password pengguna baru.
   * @returns Objek dengan status success: true jika berhasil.
   * @throws Error jika email sudah terdaftar.
   */
  static async registerUser(data: { name: string; email: string; password: string }) {
    // 1. Periksa apakah email sudah terdaftar
    const existingUsers = await db
      .select()
      .from(users)
      .where(eq(users.email, data.email))
      .limit(1);

    if (existingUsers.length > 0) {
      throw new Error("Email sudah terdaftar");
    }

    // 2. Hashing password menggunakan bcryptjs
    const hashedPassword = await bcryptjs.hash(data.password, 10);

    // 3. Simpan data user baru ke database
    await db.insert(users).values({
      name: data.name,
      email: data.email,
      password: hashedPassword,
    });

    return { success: true };
  }

  /**
   * Melakukan proses login pengguna.
   * Fungsi ini akan memvalidasi email dan password. Jika valid, akan meng-generate
   * token sesi unik (UUID) dan menyimpannya di database session.
   * 
   * @param data - Objek yang berisi nama, email, dan password pengguna untuk login.
   * @returns Token sesi (UUID) berupa string yang digunakan untuk autentikasi.
   * @throws Error jika email atau password salah.
   */
  static async loginUser(data: { name: string; email: string; password: string }) {
    // 1. Cari user di database berdasarkan email
    const existingUsers = await db
      .select()
      .from(users)
      .where(eq(users.email, data.email))
      .limit(1);

    const user = existingUsers[0];
    if (!user) {
      throw new Error("Email atau password salah");
    }

    // 2. Bandingkan password
    const isPasswordValid = await bcryptjs.compare(data.password, user.password);
    if (!isPasswordValid) {
      throw new Error("Email atau password salah");
    }

    // 3. Generate token UUID
    const token = crypto.randomUUID();

    // 4. Simpan session baru ke database
    await db.insert(sessions).values({
      token,
      userId: user.id,
    });

    return token;
  }

  /**
   * Mengambil data profil pengguna yang sedang login berdasarkan token sesi.
   * Fungsi ini akan melakukan join antara tabel sessions dan users untuk
   * mendapatkan informasi pengguna yang memiliki token tersebut.
   * 
   * @param token - Token sesi autentikasi (Bearer token).
   * @returns Objek profil pengguna (id, name, email, created_at).
   * @throws Error "Unauthorized" jika sesi tidak ditemukan atau tidak valid.
   */
  static async getCurrentUser(token: string) {
    const result = await db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        createdAt: users.createdAt,
      })
      .from(sessions)
      .innerJoin(users, eq(sessions.userId, users.id))
      .where(eq(sessions.token, token))
      .limit(1);

    const sessionUser = result[0];
    if (!sessionUser) {
      throw new Error("Unauthorized");
    }
    return {
      id: sessionUser.id,
      name: sessionUser.name,
      email: sessionUser.email,
      created_at: sessionUser.createdAt,
    };
  }

  /**
   * Melakukan proses logout dengan menghapus data sesi dari database.
   * Ini akan membuat token autentikasi yang diberikan menjadi tidak berlaku.
   * 
   * @param token - Token sesi autentikasi yang akan dihapus.
   * @throws Error "Unauthorized" jika token tidak ditemukan di database.
   */
  static async logoutUser(token: string) {
    const [result] = await db.delete(sessions).where(eq(sessions.token, token));
    if (result.affectedRows === 0) {
      throw new Error("Unauthorized");
    }
  }
}

