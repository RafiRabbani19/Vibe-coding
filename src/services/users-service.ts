import { db } from "../db";
import { users, sessions } from "../db/schema";
import { eq } from "drizzle-orm";
import bcryptjs from "bcryptjs";

export class UsersService {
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

  static async loginUser(data: { name: string; email: string; password: string }) {
    // 1. Cari user di database berdasarkan email
    const existingUsers = await db
      .select()
      .from(users)
      .where(eq(users.email, data.email))
      .limit(1);

    if (existingUsers.length === 0) {
      throw new Error("Email atau password salah");
    }

    const user = existingUsers[0];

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

    if (result.length === 0) {
      throw new Error("Unauthorized");
    }

    const sessionUser = result[0];
    return {
      id: sessionUser.id,
      name: sessionUser.name,
      email: sessionUser.email,
      created_at: sessionUser.createdAt,
    };
  }

  static async logoutUser(token: string) {
    const [result] = await db.delete(sessions).where(eq(sessions.token, token));
    if (result.affectedRows === 0) {
      throw new Error("Unauthorized");
    }
  }
}

