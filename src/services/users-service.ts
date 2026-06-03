import { db } from "../db";
import { users } from "../db/schema";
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
}
