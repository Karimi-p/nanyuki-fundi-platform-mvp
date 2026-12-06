import { describe, expect, it } from "vitest";
import { makeReference, REFERENCE_PATTERN } from "@/lib/ids";
import {
  buildApplicationMessage,
  buildBookingMessage,
  buildFundiJobMessage,
  describeArea,
  formatDate,
  whatsappLink,
} from "@/lib/messages";
import type { Application, Booking, JobRow } from "@/lib/validation";

const booking: Booking = {
  service: "tv-mounting",
  area: "Likii",
  landmark: "near the\n  water tank",
  date: "2026-12-12",
  time: "afternoon",
  description: "Mount a 55 inch TV\non a stone wall",
  name: "Wanjiru",
  phone: "254712345678",
  lang: "en",
};

describe("whatsappLink", () => {
  it("builds a wa.me link with encoded text", () => {
    const url = whatsappLink("+254 700 000 000", "Hi & karibu\nline 2");
    expect(url).toBe("https://wa.me/254700000000?text=Hi%20%26%20karibu%0Aline%202");
  });
  it("caps very long text", () => {
    const url = whatsappLink("254700000000", "x".repeat(5000));
    const text = decodeURIComponent(url.split("?text=")[1]!);
    expect(text.length).toBeLessThanOrEqual(1800);
    expect(text.endsWith("…")).toBe(true);
  });
});

describe("formatDate", () => {
  it("formats in English and Swahili", () => {
    expect(formatDate("2026-12-12", "en")).toBe("Sat 12 Dec 2026");
    expect(formatDate("2026-12-12", "sw")).toBe("Jumamosi 12 Des 2026");
  });
});

describe("describeArea", () => {
  it("joins area and landmark", () => {
    expect(describeArea("Likii", "blue gate", "en")).toBe("Likii, blue gate");
    expect(describeArea("Other", "", "en")).toBe("Other");
    expect(describeArea("Other", "", "sw")).toBe("Lingine");
  });
});

describe("buildBookingMessage", () => {
  it("includes every detail on its own line, in English", () => {
    const msg = buildBookingMessage(booking, "NF-261206-K7QM", false);
    expect(msg).toBe(
      [
        "Hello Nanyuki Fundi, I would like to book a fundi.",
        "",
        "Job ref: NF-261206-K7QM",
        "Service: TV mounting",
        "Area: Likii, near the water tank",
        "When: Sat 12 Dec 2026, Afternoon (12pm to 4pm)",
        "Details: Mount a 55 inch TV on a stone wall",
        "",
        "Name: Wanjiru",
        "Phone: 0712 345 678",
      ].join("\n"),
    );
  });

  it("writes in Swahili and mentions the photo", () => {
    const msg = buildBookingMessage({ ...booking, lang: "sw" }, "NF-261206-K7QM", true);
    expect(msg).toContain("Habari Nanyuki Fundi");
    expect(msg).toContain("Huduma: Kuweka TV ukutani");
    expect(msg).toContain("Lini: Jumamosi 12 Des 2026, Mchana");
    expect(msg.endsWith("Nina picha ya kazi ya kutuma.")).toBe(true);
  });
});

describe("buildFundiJobMessage", () => {
  const job: JobRow = {
    jobId: "NF-261206-K7QM",
    timestamp: "6 Dec 2026, 10:00",
    customer: "Wanjiru",
    phone: "0712 345 678",
    service: "Plumbing",
    area: "Majengo, blue gate",
    when: "Sat 12 Dec 2026, Morning (8am to 12pm)",
    description: "Leaking tap",
    status: "Assigned",
    assignedFundi: "Otieno 0722 000 111",
    price: "1500",
    paid: "No",
    photo: "",
  };

  it("gives the fundi what they need in both languages", () => {
    const msg = buildFundiJobMessage(job);
    expect(msg).toContain("Kazi mpya / New job: NF-261206-K7QM");
    expect(msg).toContain("Eneo / Area: Majengo, blue gate");
    expect(msg).toContain("Simu / Phone: 0712 345 678");
    expect(msg).toContain("Estimate: KES 1500");
    expect(msg).toContain("Reply YES to accept this job.");
  });

  it("leaves out the estimate when there is no price", () => {
    expect(buildFundiJobMessage({ ...job, price: "" })).not.toContain("Estimate");
  });
});

describe("buildApplicationMessage", () => {
  it("lists trades by name and skips empty optional fields", () => {
    const a: Application = {
      name: "Kamau",
      phone: "254711222333",
      trades: ["electrical", "plumbing"],
      area: "Timau",
      years: 4,
      hasId: "yes",
      reference: "",
      notes: "",
      lang: "en",
    };
    const msg = buildApplicationMessage(a, "FA-261206-ABCD");
    expect(msg).toContain("Work: Electrical, Plumbing");
    expect(msg).toContain("Has national ID: Yes");
    expect(msg).not.toContain("Reference:");
  });
});

describe("makeReference", () => {
  it("uses the Nairobi date and an unambiguous alphabet", () => {
    const ref = makeReference("NF", new Date("2026-12-05T21:30:00Z"));
    expect(ref.startsWith("NF-261206-")).toBe(true);
    expect(ref).toMatch(REFERENCE_PATTERN);
    for (let i = 0; i < 200; i++) expect(makeReference("FA")).toMatch(REFERENCE_PATTERN);
  });
});
