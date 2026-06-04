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
  )
  .get(
    "/current",
    async ({ headers, set }) => {
      try {
        const authHeader = headers["authorization"];
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
          set.status = 401;
          return { error: "Unauthorized" };
        }

        const token = authHeader.substring(7);
        if (!token) {
          set.status = 401;
          return { error: "Unauthorized" };
        }

        const user = await UsersService.getCurrentUser(token);
        set.status = 200;
        return { data: user };
      } catch (error: any) {
        if (error.message === "Unauthorized") {
          set.status = 401;
          return { error: "Unauthorized" };
        }

        set.status = 500;
        return { error: error.message || "Internal Server Error" };
      }
    }
  )
  .delete(
    "/logout",
    async ({ headers, set }) => {
      try {
        const authHeader = headers["authorization"];
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
          set.status = 401;
          return { error: "Unauthorized" };
        }

        const token = authHeader.substring(7);
        if (!token) {
          set.status = 401;
          return { error: "Unauthorized" };
        }

        await UsersService.logoutUser(token);
        set.status = 200;
        return { data: "OK" };
      } catch (error: any) {
        if (error.message === "Unauthorized") {
          set.status = 401;
          return { error: "Unauthorized" };
        }

        set.status = 500;
        return { error: error.message || "Internal Server Error" };
      }
    }
  );

