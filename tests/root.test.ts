import { describe, expect, it } from "bun:test";
import { app } from "../src";

describe("Root API", () => {
  it("should return welcome message", async () => {
    const response = await app.handle(new Request("http://localhost/"));
    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body).toEqual({ message: "Elysia + Drizzle + MySQL Server is running!" });
  });

  it("should return swagger UI page", async () => {
    const response = await app.handle(new Request("http://localhost/swagger"));
    expect(response.status).toBe(200);
    const text = await response.text();
    expect(text).toContain("html");
  });
});
