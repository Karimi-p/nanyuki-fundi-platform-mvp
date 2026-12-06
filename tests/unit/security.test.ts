import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { RateLimiter } from "@/lib/rateLimit";

vi.mock("next/headers", () => ({ cookies: vi.fn() }));

describe("RateLimiter", () => {
  it("allows up to the limit per window, then blocks", () => {
    const rl = new RateLimiter(3, 1000);
    expect([rl.hit("a", 0), rl.hit("a", 1), rl.hit("a", 2), rl.hit("a", 3)]).toEqual([true, true, true, false]);
    expect(rl.hit("b", 3)).toBe(true);
    expect(rl.hit("a", 1000)).toBe(true);
  });

  it("does not grow without bound", () => {
    const rl = new RateLimiter(1, 60_000, 10);
    for (let i = 0; i < 100; i++) rl.hit(`ip-${i}`, 0);
    // @ts-expect-error reading private state for the test
    expect(rl.buckets.size).toBeLessThanOrEqual(10);
  });
});

describe("ops session", () => {
  beforeEach(() => vi.stubEnv("OPS_PASSPHRASE", "a-long-enough-passphrase"));
  afterEach(() => vi.unstubAllEnvs());

  it("checks the passphrase", async () => {
    const auth = await import("@/lib/opsAuth");
    expect(auth.checkPassphrase("a-long-enough-passphrase")).toBe(true);
    expect(auth.checkPassphrase("wrong")).toBe(false);
  });

  it("signs sessions that expire and break when the passphrase changes", async () => {
    const auth = await import("@/lib/opsAuth");
    const now = 1_000_000;
    const value = auth.makeSessionValue(now)!;
    expect(auth.verifySessionValue(value, now + 1000)).toBe(true);
    expect(auth.verifySessionValue(value, now + 13 * 60 * 60 * 1000)).toBe(false);
    expect(auth.verifySessionValue(`${Number(value.split(".")[0]) + 1}.${value.split(".")[1]}`, now)).toBe(false);
    vi.stubEnv("OPS_PASSPHRASE", "a-different-passphrase");
    expect(auth.verifySessionValue(value, now + 1000)).toBe(false);
  });

  it("is disabled with a short passphrase", async () => {
    vi.stubEnv("OPS_PASSPHRASE", "short");
    const auth = await import("@/lib/opsAuth");
    expect(auth.isOpsEnabled()).toBe(false);
    expect(auth.checkPassphrase("short")).toBe(false);
  });
});
