import { Elysia, t } from "elysia";
import { db } from "./db";
import { todos } from "./db/schema";
import { eq } from "drizzle-orm";
import { usersRoute } from "./routes/users-route";
import { swagger } from "@elysiajs/swagger";

const app = new Elysia()
  .use(
    swagger({
      path: "/swagger",
      documentation: {
        info: {
          title: "To-Do & User Authentication API",
          version: "1.0.0",
          description: "API Documentation untuk project manajemen To-Do dan User Auth",
        },
      },
    })
  )
  .use(usersRoute)
  .get("/", () => ({ message: "Elysia + Drizzle + MySQL Server is running!" }))
  .group("/todos", (group) =>
    group
      .get(
        "/",
        async ({ set }) => {
          try {
            return await db.select().from(todos);
          } catch (error: any) {
            set.status = 500;
            return { error: error.message };
          }
        },
        {
          response: {
            200: t.Array(
              t.Object({
                id: t.Numeric(),
                title: t.String(),
                completed: t.Boolean(),
              })
            ),
            500: t.Object({
              error: t.String(),
            }),
          },
        }
      )
      .post(
        "/",
        async ({ body, set }) => {
          try {
            await db.insert(todos).values({
              title: body.title,
              completed: body.completed ?? false,
            });
            return { success: true, message: "Todo created successfully" };
          } catch (error: any) {
            set.status = 500;
            return { error: error.message };
          }
        },
        {
          body: t.Object({
            title: t.String(),
            completed: t.Optional(t.Boolean()),
          }),
          response: {
            200: t.Object({
              success: t.Boolean(),
              message: t.String(),
            }),
            500: t.Object({
              error: t.String(),
            }),
          },
        }
      )
      .put(
        "/:id",
        async ({ params, body, set }) => {
          try {
            const todoId = parseInt(params.id);
            await db
              .update(todos)
              .set({
                title: body.title,
                completed: body.completed,
              })
              .where(eq(todos.id, todoId));
            return { success: true, message: "Todo updated successfully" };
          } catch (error: any) {
            set.status = 500;
            return { error: error.message };
          }
        },
        {
          params: t.Object({
            id: t.String(),
          }),
          body: t.Object({
            title: t.Optional(t.String()),
            completed: t.Optional(t.Boolean()),
          }),
          response: {
            200: t.Object({
              success: t.Boolean(),
              message: t.String(),
            }),
            500: t.Object({
              error: t.String(),
            }),
          },
        }
      )
      .delete(
        "/:id",
        async ({ params, set }) => {
          try {
            const todoId = parseInt(params.id);
            await db.delete(todos).where(eq(todos.id, todoId));
            return { success: true, message: "Todo deleted successfully" };
          } catch (error: any) {
            set.status = 500;
            return { error: error.message };
          }
        },
        {
          params: t.Object({
            id: t.String(),
          }),
          response: {
            200: t.Object({
              success: t.Boolean(),
              message: t.String(),
            }),
            500: t.Object({
              error: t.String(),
            }),
          },
        }
      )
  );

if (process.env.NODE_ENV !== "test") {
  app.listen(process.env.PORT || 3000);
  console.log(
    `🚀 Elysia is running at ${app.server?.hostname}:${app.server?.port}`
  );
}

export { app };
export type App = typeof app;
