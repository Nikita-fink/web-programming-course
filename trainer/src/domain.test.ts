import { describe, expect, it } from "vitest";

function isFilledText(value: string): boolean {
  return value.trim().length > 0;
}

describe("isFilledText", () => {
  it("считает пробельную строку пустой", () => {
    expect(isFilledText("   ")).toBe(false);
  });

  it("считает непустую строку заполненной", () => {
    expect(isFilledText("ответ")).toBe(true);
  });

  it("считает пустую строку пустой", () => {
    expect(isFilledText("")).toBe(false);
  });
});
