import { describe, expect, it } from "vitest";
import { extractKenyanPhone, formatLocalPhone, normalizeKenyanPhone } from "@/lib/phone";

describe("normalizeKenyanPhone", () => {
  it.each([
    ["0712345678", "254712345678"],
    ["0712 345 678", "254712345678"],
    ["+254 712 345 678", "254712345678"],
    ["254712345678", "254712345678"],
    ["712345678", "254712345678"],
    ["0112345678", "254112345678"],
    ["(0712)-345-678", "254712345678"],
  ])("accepts %s", (input, expected) => {
    expect(normalizeKenyanPhone(input)).toBe(expected);
  });

  it.each(["", "0212345678", "071234567", "07123456789", "+255712345678", "07123abc78", "0712345678; drop"])(
    "rejects %s",
    (input) => {
      expect(normalizeKenyanPhone(input)).toBeNull();
    },
  );
});

describe("formatLocalPhone", () => {
  it("formats for reading aloud", () => {
    expect(formatLocalPhone("254712345678")).toBe("0712 345 678");
  });
});

describe("extractKenyanPhone", () => {
  it("finds a number inside a name", () => {
    expect(extractKenyanPhone("Otieno 0712 345 678")).toBe("254712345678");
    expect(extractKenyanPhone("Wanjiru +254-711-222-333 (plumber)")).toBe("254711222333");
  });
  it("returns null without a number", () => {
    expect(extractKenyanPhone("Kamau, plumber")).toBeNull();
  });
});
