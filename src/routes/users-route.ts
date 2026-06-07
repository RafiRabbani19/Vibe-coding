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
        name: t.String({ maxLength: 255 }),
        email: t.String({ maxLength: 255 }),
        password: t.String({ maxLength: 255 }),
      }),
      response: {
        201: t.Object({
          data: t.String(),
        }),
        400: t.Object({
          error: t.String(),
        }),
        500: t.Object({
          error: t.String(),
        }),
      },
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
        name: t.String({ maxLength: 255 }),
        email: t.String({ maxLength: 255 }),
        password: t.String({ maxLength: 255 }),
      }),
      response: {
        200: t.Object({
          data: t.String(),
        }),
        400: t.Object({
          error: t.String(),
        }),
        500: t.Object({
          error: t.String(),
        }),
      },
    }
  )
  .group("", (app) =>
    app
      .derive(({ headers }) => {
        const authHeader = headers["authorization"];
        const token = authHeader && authHeader.startsWith("Bearer ") ? authHeader.substring(7) : null;
        return { token };
      })
      .onBeforeHandle(({ token, set }) => {
        if (!token) {
          set.status = 401;
          return { error: "Unauthorized" };
        }
      })
      .get(
        "/current",
        async ({ token, set }) => {
          try {
            const user = await UsersService.getCurrentUser(token as string);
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
        },
        {
          response: {
            200: t.Object({
              data: t.Object({
                id: t.Numeric(),
                name: t.String(),
                email: t.String(),
                created_at: t.Any(),
              }),
            }),
            401: t.Object({
              error: t.String(),
            }),
            500: t.Object({
              error: t.String(),
            }),
          },
        }
      )
      .delete(
        "/logout",
        async ({ token, set }) => {
          try {
            await UsersService.logoutUser(token as string);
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
        },
        {
          response: {
            200: t.Object({
              data: t.String(),
            }),
            401: t.Object({
              error: t.String(),
            }),
            500: t.Object({
              error: t.String(),
            }),
          },
        }
      )
  );

