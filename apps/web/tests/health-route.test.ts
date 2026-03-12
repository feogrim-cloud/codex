import { describe, expect, it } from "vitest";
import { GET } from "../app/api/health/route";

describe("health route", () => {
  it("returns healthy status", async () => {
    const response = await GET();
    const body = await response.json();
    expect(body.status).toBe("ok");
  });
});
