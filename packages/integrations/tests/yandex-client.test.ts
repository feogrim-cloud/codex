import { describe, expect, it, vi } from "vitest";
import { YandexWebmasterClient } from "../src/yandex-client";

describe("YandexWebmasterClient", () => {
  it("maps user id", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => ({ userId: "u1" }) }));
    const client = new YandexWebmasterClient("t");
    await expect(client.fetchUserId()).resolves.toEqual("u1");
  });
});
