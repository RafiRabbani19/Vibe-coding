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
      .get("/", async () => {
        try {
          return await db.select().from(todos);
        } catch (error: any) {
          return { error: error.message };
        }
      })
      .post(
        "/",
        async ({ body }) => {
          try {
            await db.insert(todos).values({
              title: body.title,
              completed: body.completed ?? false,
            });
            return { success: true, message: "Todo created successfully" };
          } catch (error: any) {
            return { error: error.message };
          }
        },
        {
          body: t.Object({
            title: t.String(),
            completed: t.Optional(t.Boolean()),
          }),
        }
      )
      .put(
        "/:id",
        async ({ params, body }) => {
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
        }
      )
      .delete(
        "/:id",
        async ({ params }) => {
          try {
            const todoId = parseInt(params.id);
            await db.delete(todos).where(eq(todos.id, todoId));
            return { success: true, message: "Todo deleted successfully" };
          } catch (error: any) {
            return { error: error.message };
          }
        },
        {
          params: t.Object({
            id: t.String(),
          }),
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
