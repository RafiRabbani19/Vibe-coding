import { describe, expect, it, beforeEach } from "bun:test";
import { app } from "../src";
import { db } from "../src/db";
import { users, sessions } from "../src/db/schema";

describe("Users API", () => {
  beforeEach(async () => {
    // Clear sessions first due to foreign key constraint, then users
    await db.delete(sessions);
    await db.delete(users);
  });

  it("should register a user successfully", async () => {
    const res = await app.handle(
      new Request("http://localhost/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "Test User",
          email: "test@example.com",
          password: "password123",
        }),
      })
    );
    expect(res.status).toBe(201);
    const body = await res.json();
    expect(body).toEqual({ data: "OK" });
  });

  it("should fail to register if email is already registered", async () => {
    const payload = {
      name: "Test User",
      email: "dup@example.com",
      password: "password123",
    };

    const res1 = await app.handle(
      new Request("http://localhost/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
    );
    expect(res1.status).toBe(201);

    const res2 = await app.handle(
      new Request("http://localhost/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
    );
    expect(res2.status).toBe(400);
    const body2 = await res2.json();
    expect(body2).toEqual({ error: "Email sudah terdaftar" });
  });

  it("should fail to register if name exceeds 255 characters", async () => {
    const longName = "a".repeat(256);
    const res = await app.handle(
      new Request("http://localhost/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: longName,
          email: "long@example.com",
          password: "password123",
        }),
      })
    );
    expect(res.status).toBe(422);
  });

  it("should login successfully with valid credentials", async () => {
    const email = "login@example.com";
    await app.handle(
      new Request("http://localhost/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "Test User",
          email,
          password: "password123",
        }),
      })
    );

    const loginRes = await app.handle(
      new Request("http://localhost/api/users/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "Test User",
          email,
          password: "password123",
        }),
      })
    );
    expect(loginRes.status).toBe(200);
    const body = await loginRes.json() as any;
    expect(body.data).toBeDefined();
  });

  it("should fail to login with invalid password", async () => {
    const email = "loginfail@example.com";
    await app.handle(
      new Request("http://localhost/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "Test User",
          email,
          password: "password123",
        }),
      })
    );

    const loginRes = await app.handle(
      new Request("http://localhost/api/users/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "Test User",
          email,
          password: "wrongpassword",
        }),
      })
    );
    expect(loginRes.status).toBe(400);
    const body = await loginRes.json();
    expect(body).toEqual({ error: "Email atau password salah" });
  });

  it("should get current user with valid token", async () => {
    const email = "current@example.com";
    await app.handle(
      new Request("http://localhost/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "Current User",
          email,
          password: "password123",
        }),
      })
    );

    const loginRes = await app.handle(
      new Request("http://localhost/api/users/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "Current User",
          email,
          password: "password123",
        }),
      })
    );
    const loginBody = await loginRes.json() as any;
    const token = loginBody.data;

    const currentRes = await app.handle(
      new Request("http://localhost/api/users/current", {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${token}`,
        },
      })
    );
    expect(currentRes.status).toBe(200);
    const currentBody = await currentRes.json() as any;
    expect(currentBody.data.email).toBe(email);
    expect(currentBody.data.name).toBe("Current User");
    expect(currentBody.data.password).toBeUndefined();
  });

  it("should return 401 when fetching current user without token", async () => {
    const res = await app.handle(
      new Request("http://localhost/api/users/current", {
        method: "GET",
      })
    );
    expect(res.status).toBe(401);
    const body = await res.json();
    expect(body).toEqual({ error: "Unauthorized" });
  });

  it("should logout successfully", async () => {
    const email = "logout@example.com";
    await app.handle(
      new Request("http://localhost/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "Logout User",
          email,
          password: "password123",
        }),
      })
    );

    const loginRes = await app.handle(
      new Request("http://localhost/api/users/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "Logout User",
          email,
          password: "password123",
        }),
      })
    );
    const loginBody = await loginRes.json() as any;
    const token = loginBody.data;

    const logoutRes = await app.handle(
      new Request("http://localhost/api/users/logout", {
        method: "DELETE",
        headers: {
          "Authorization": `Bearer ${token}`,
        },
      })
    );
    expect(logoutRes.status).toBe(200);
    const logoutBody = await logoutRes.json();
    expect(logoutBody).toEqual({ data: "OK" });

    // Try current user again with the logged-out token
    const currentRes = await app.handle(
      new Request("http://localhost/api/users/current", {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${token}`,
        },
      })
    );
    expect(currentRes.status).toBe(401);
  });
});
