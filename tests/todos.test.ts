import { describe, expect, it, beforeEach } from "bun:test";
import { app } from "../src";
import { db } from "../src/db";
import { todos } from "../src/db/schema";

describe("Todos API", () => {
  beforeEach(async () => {
    await db.delete(todos);
  });

  it("should return empty list when no todos exist", async () => {
    const res = await app.handle(new Request("http://localhost/todos"));
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body).toEqual([]);
  });

  it("should create a todo successfully", async () => {
    const res = await app.handle(
      new Request("http://localhost/todos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: "Buy groceries",
        }),
      })
    );
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body).toEqual({ success: true, message: "Todo created successfully" });

    // Verify it exists in db
    const listRes = await app.handle(new Request("http://localhost/todos"));
    const list = await listRes.json() as any;
    expect(list.length).toBe(1);
    expect(list[0].title).toBe("Buy groceries");
    expect(list[0].completed).toBe(false);
  });

  it("should create a completed todo successfully", async () => {
    const res = await app.handle(
      new Request("http://localhost/todos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: "Write unit tests",
          completed: true,
        }),
      })
    );
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body).toEqual({ success: true, message: "Todo created successfully" });

    // Verify it exists in db with completed: true
    const listRes = await app.handle(new Request("http://localhost/todos"));
    const list = await listRes.json() as any;
    expect(list.length).toBe(1);
    expect(list[0].completed).toBe(true);
  });

  it("should fail to create a todo without a title", async () => {
    const res = await app.handle(
      new Request("http://localhost/todos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          completed: true,
        }),
      })
    );
    expect(res.status).toBe(422);
  });

  it("should update a todo successfully", async () => {
    // Insert a todo first
    await db.insert(todos).values({
      title: "Task to update",
      completed: false,
    });
    const list = await db.select().from(todos).limit(1);
    const id = list[0]!.id;

    const res = await app.handle(
      new Request(`http://localhost/todos/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: "Updated Task",
          completed: true,
        }),
      })
    );
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body).toEqual({ success: true, message: "Todo updated successfully" });

    // Verify db content
    const listRes = await app.handle(new Request("http://localhost/todos"));
    const updatedList = await listRes.json() as any;
    expect(updatedList[0].title).toBe("Updated Task");
    expect(updatedList[0].completed).toBe(true);
  });

  it("should fail to update a todo with invalid completed status type", async () => {
    // Insert a todo first
    await db.insert(todos).values({
      title: "Task to update",
      completed: false,
    });
    const list = await db.select().from(todos).limit(1);
    const id = list[0]!.id;

    const res = await app.handle(
      new Request(`http://localhost/todos/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          completed: "invalid-boolean-type",
        }),
      })
    );
    expect(res.status).toBe(422);
  });

  it("should delete a todo successfully", async () => {
    // Insert a todo first
    await db.insert(todos).values({
      title: "Task to delete",
      completed: false,
    });
    const list = await db.select().from(todos).limit(1);
    const id = list[0]!.id;

    const res = await app.handle(
      new Request(`http://localhost/todos/${id}`, {
        method: "DELETE",
      })
    );
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body).toEqual({ success: true, message: "Todo deleted successfully" });

    // Verify it is deleted
    const listRes = await app.handle(new Request("http://localhost/todos"));
    const updatedList = await listRes.json() as any;
    expect(updatedList.length).toBe(0);
  });
});
