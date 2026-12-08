import { describe, expect, it, vi, beforeEach } from "vitest";
import { fetchAvailableSets } from "./api";

describe("fetchAvailableSets", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("передаёт код доступа в заголовке X-Access-Code", async () => {
    const mockResponse = {
      ok: true,
      json: () => Promise.resolve({ sets: [], currentAttemptId: null }),
    };
    vi.spyOn(globalThis, "fetch").mockResolvedValue(mockResponse as Response);

    await fetchAvailableSets("http://localhost:3001", "DEMO-A6");

    expect(globalThis.fetch).toHaveBeenCalledWith(
      "http://localhost:3001/api/available-sets",
      {
        headers: { "X-Access-Code": "DEMO-A6" },
      }
    );
  });
});
