import { Elysia, t } from "elysia";
import { UsersService } from "../services/users-service";

export const usersRoute = new Elysia({ prefix: "/api/users" })
  .post(
    "/",
    async ({ body, set }) => {
      try {
        await UsersService.registerUser({
          name: body.name,
          email: body.email,
          password: body.password,
        });
        
        set.status = 201; // Created
        return { data: "OK" };
      } catch (error: any) {
        if (error.message === "Email sudah terdaftar") {
          set.status = 400; // Bad Request
          return { error: "Email sudah terdaftar" };
        }
        
        set.status = 500; // Internal Server Error
        return { error: error.message || "Internal Server Error" };
      }
    },
    {
      body: t.Object({
        name: t.String(),
        email: t.String(),
        password: t.String(),
      }),
    }
  )
  .post(
    "/login",
    async ({ body, set }) => {
      try {
        const token = await UsersService.loginUser({
          name: body.name,
          email: body.email,
          password: body.password,
        });
        
        set.status = 200; // OK
        return { data: token };
      } catch (error: any) {
        if (error.message === "Email atau password salah") {
          set.status = 400; // Bad Request
          return { error: "Email atau password salah" };
        }
        
        set.status = 500; // Internal Server Error
        return { error: error.message || "Internal Server Error" };
      }
    },
    {
      body: t.Object({
        name: t.String(),
        email: t.String(),
        password: t.String(),
      }),
    }
  );
