import { describe, expect, it } from "vitest";
import {
  applicationSchema,
  bookingSchema,
  fieldErrors,
  jobUpdateSchema,
  nairobiToday,
} from "@/lib/validation";

// 21:30 UTC on 5 Dec is 00:30 on 6 Dec in Nairobi.
const NOW = new Date("2026-12-05T21:30:00Z");

const valid = {
  service: "plumbing",
  area: "Likii",
  landmark: "Behind the church",
  date: "2026-12-07",
  time: "morning",
  description: "Kitchen tap leaking at the base",
  name: "Wanjiru",
  phone: "0712 345 678",
  lang: "sw",
};

describe("nairobiToday", () => {
  it("uses East Africa Time, not UTC", () => {
    expect(nairobiToday(NOW)).toBe("2026-12-06");
  });
});

describe("bookingSchema", () => {
  const schema = bookingSchema(NOW);

  it("accepts a valid booking and normalises the phone", () => {
    const r = schema.parse(valid);
    expect(r.phone).toBe("254712345678");
    expect(r.lang).toBe("sw");
  });

  it("allows the 'Other' area and an empty landmark", () => {
    const r = schema.parse({ ...valid, area: "Other", landmark: undefined });
    expect(r.area).toBe("Other");
    expect(r.landmark).toBe("");
  });

  it("falls back to English for an unknown language", () => {
    expect(schema.parse({ ...valid, lang: "fr" }).lang).toBe("en");
  });

  it("trims text fields", () => {
    expect(schema.parse({ ...valid, name: "  Wanjiru  " }).name).toBe("Wanjiru");
  });

  it.each([
    ["service", { service: "roofing" }, "service_invalid"],
    ["area", { area: "Nairobi CBD" }, "area_invalid"],
    ["date", { date: "2026-12-05" }, "date_out_of_range"],
    ["date", { date: "2027-03-01" }, "date_out_of_range"],
    ["date", { date: "2026-02-30" }, "date_invalid"],
    ["time", { time: "midnight" }, "time_invalid"],
    ["description", { description: "leak" }, "too_short"],
    ["description", { description: "x".repeat(601) }, "too_long"],
    ["name", { name: "" }, "required"],
    ["phone", { phone: "12345" }, "phone_invalid"],
    ["phone", { phone: undefined }, "required"],
  ])("rejects bad %s", (field, patch, key) => {
    const r = schema.safeParse({ ...valid, ...patch });
    expect(r.success).toBe(false);
    if (!r.success) expect(fieldErrors(r.error)[field]).toBe(key);
  });

  it("accepts today's date in Nairobi", () => {
    expect(schema.safeParse({ ...valid, date: "2026-12-06" }).success).toBe(true);
  });
});

describe("applicationSchema", () => {
  const app = {
    name: "Kamau Njoroge",
    phone: "+254711222333",
    trades: ["electrical", "tv-mounting"],
    area: "Majengo",
    years: "6",
    hasId: "yes",
    reference: "Mary 0722000111",
    notes: "",
    lang: "en",
  };

  it("accepts a valid application", () => {
    const r = applicationSchema.parse(app);
    expect(r.years).toBe(6);
    expect(r.phone).toBe("254711222333");
  });

  it("needs at least one trade", () => {
    const r = applicationSchema.safeParse({ ...app, trades: [] });
    expect(r.success).toBe(false);
    if (!r.success) expect(fieldErrors(r.error).trades).toBe("trades_required");
  });

  it.each([["-1"], ["51"], ["2.5"], ["many"]])("rejects years=%s", (years) => {
    expect(applicationSchema.safeParse({ ...app, years }).success).toBe(false);
  });

  it("rejects unknown trades and missing ID answer", () => {
    expect(applicationSchema.safeParse({ ...app, trades: ["welding"] }).success).toBe(false);
    expect(applicationSchema.safeParse({ ...app, hasId: undefined }).success).toBe(false);
  });
});

describe("jobUpdateSchema", () => {
  const base = { jobId: "NF-261206-K7QM", status: "Assigned", assignedFundi: "Otieno 0712345678", price: "2500", paid: "No" };

  it("accepts a valid update", () => {
    expect(jobUpdateSchema.parse(base).price).toBe("2500");
  });
  it.each([
    [{ jobId: "NF-261206-K7Q0" }],
    [{ jobId: "=HYPERLINK(1)" }],
    [{ status: "Lost" }],
    [{ price: "2,500" }],
    [{ paid: "Maybe" }],
  ])("rejects %o", (patch) => {
    expect(jobUpdateSchema.safeParse({ ...base, ...patch }).success).toBe(false);
  });
});
