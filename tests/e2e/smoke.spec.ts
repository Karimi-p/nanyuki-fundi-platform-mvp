import { type Page, expect, test } from "@playwright/test";

/** Collects CSP violations and page errors so a broken policy fails the test. */
function watchErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });
  page.on("pageerror", (err) => errors.push(err.message));
  return errors;
}

test("root redirects to English by default", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/en$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
});

test.describe("Swahili browser", () => {
  test.use({ locale: "sw-KE" });
  test("root redirects to Swahili", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveURL(/\/sw$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "sw");
  });
});

test("home page shows services, steps and the verification policy", async ({ page }) => {
  const errors = watchErrors(page);
  const res = await page.goto("/en");
  expect(res?.headers()["content-security-policy"]).toContain("nonce-");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Verified fundis for your home in Nanyuki");
  for (const name of ["TV mounting", "Plumbing", "Electrical", "Internet and TV setup"]) {
    await expect(page.getByRole("link", { name: new RegExp(name) })).toBeVisible();
  }
  await expect(page.locator("#how ol > li")).toHaveCount(4);
  await expect(page.locator("#verified").getByRole("heading", { level: 3 })).toHaveText([
    "ID check",
    "Reference check",
    "Trial job",
    "Before the fundi arrives",
  ]);
  await expect(page.locator("#areas li")).toHaveCount(10);
  expect(errors).toEqual([]);
});

test("language switch goes to Swahili and back", async ({ page }) => {
  await page.goto("/en/services/plumbing");
  await page.getByRole("link", { name: "Soma kwa Kiswahili" }).click();
  await expect(page).toHaveURL(/\/sw\/services\/plumbing$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Mabomba");
  await page.getByRole("link", { name: "Read in English" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Plumbing");
});

test("booking form validates, then opens WhatsApp with the request", async ({ page }) => {
  const errors = watchErrors(page);
  // Stand in for wa.me so the test never leaves localhost.
  let waUrl = "";
  await page.route("https://wa.me/**", (route) => {
    waUrl = route.request().url();
    return route.fulfill({ status: 200, contentType: "text/html", body: "<p>whatsapp</p>" });
  });

  await page.goto("/en/book?service=plumbing");
  await expect(page.getByLabel("Service")).toHaveValue("plumbing");

  await page.getByRole("button", { name: "Send request on WhatsApp" }).click();
  await expect(page.locator("p[role=alert]")).toHaveText("Check the highlighted fields.");
  await expect(page.getByLabel("Area", { exact: true })).toBeFocused();

  await page.getByLabel("Area", { exact: true }).selectOption("Likii");
  await page.getByLabel("Landmark or directions").fill("Blue gate behind the church");
  const date = await page.getByLabel("Preferred date").getAttribute("min");
  await page.getByLabel("Preferred date").fill(date!);
  await page.getByLabel("What needs doing?").fill("Kitchen tap leaking at the base");
  await page.getByLabel("Your name").fill("Wanjiru");
  await page.getByLabel("Phone number").fill("0712 345 678");
  await page.getByRole("button", { name: "Send request on WhatsApp" }).click();

  await page.waitForURL(/wa\.me/);
  const text = decodeURIComponent(new URL(waUrl).searchParams.get("text") ?? "");
  expect(waUrl).toContain("https://wa.me/254700000000");
  expect(text).toContain("Service: Plumbing");
  expect(text).toContain("Area: Likii, Blue gate behind the church");
  expect(text).toMatch(/Job ref: NF-\d{6}-[2-9A-HJ-NP-Z]{4}/);
  expect(text).toContain("Phone: 0712 345 678");
  expect(errors).toEqual([]);
});

test("fundi application form saves or falls back to WhatsApp", async ({ page }) => {
  await page.goto("/sw/join");
  await page.getByLabel("Jina kamili").fill("Kamau Njoroge");
  await page.getByLabel("Namba ya simu (WhatsApp)").fill("0711222333");
  await page.getByLabel("Umeme").check();
  await page.getByLabel("Unaishi wapi?").selectOption("Timau");
  await page.getByLabel("Miaka ya uzoefu").fill("6");
  await page.getByLabel("Ndiyo").check();
  await page.getByRole("button", { name: "Tuma maombi" }).click();
  await expect(page.getByRole("heading", { name: "Maombi yamepokelewa" })).toBeVisible();
  await expect(page.getByTestId("application-ref")).toContainText(/FA-\d{6}-/);
  // No sheet in the test environment, so the WhatsApp fallback must be offered.
  await expect(page.getByRole("link", { name: "Fungua WhatsApp" })).toHaveAttribute("href", /wa\.me\/254700000000/);
});

test("ops page needs the passphrase", async ({ page }) => {
  await page.goto("/ops");
  await expect(page.getByRole("heading", { name: "Log in to see jobs" })).toBeVisible();
  await page.getByLabel("Passphrase").fill("wrong-passphrase");
  await page.getByRole("button", { name: "Open jobs" }).click();
  await expect(page.locator("#passphrase-error")).toHaveText("That passphrase is not right.");
  await page.getByLabel("Passphrase").fill("test-passphrase-123");
  await page.getByRole("button", { name: "Open jobs" }).click();
  // Logged in; no sheet configured in tests, so the page says how to connect it.
  await expect(page.getByRole("heading", { name: "The job sheet is not connected" })).toBeVisible();
});

test("unknown language or service is a 404", async ({ page }) => {
  expect((await page.goto("/fr"))?.status()).toBe(404);
  expect((await page.goto("/en/services/roofing"))?.status()).toBe(404);
});
