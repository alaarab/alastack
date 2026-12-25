import { expect, test } from "@playwright/test";

test("home states the company and what it builds", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Business systems, built and run.");
  await expect(page.getByRole("heading", { level: 2, name: "What we build" })).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: "Company" })).toBeVisible();
  await expect(page.getByRole("link", { name: "support@alastack.com" }).first()).toBeVisible();
});

test("support page provides a public support email", async ({ page }) => {
  const response = await page.goto("/support");
  expect(response?.status()).toBe(200);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Support");
  const email = page.getByRole("main").getByRole("link", { name: "support@alastack.com" });
  await expect(email).toBeVisible();
  await expect(email).toHaveAttribute("href", "mailto:support@alastack.com");
});

test("sitemap lists the support page", async ({ request }) => {
  const response = await request.get("/sitemap.xml");
  expect(response.status()).toBe(200);
  const origin = process.env.SITE_ORIGIN ?? "https://alastack.com";
  expect(await response.text()).toContain(`<loc>${origin}/support</loc>`);
});

test("home publishes the organization support contact", async ({ page }) => {
  await page.goto("/");
  const script = page.locator('head script[type="application/ld+json"]');
  await expect(script).toBeAttached();
  const organization = JSON.parse(await script.textContent() ?? "");
  expect(organization["@type"]).toBe("Organization");
  expect(organization.contactPoint[0].email).toBe("support@alastack.com");
});

test("legal pages are prerendered", async ({ page }) => {
  for (const [path, heading] of [
    ["/privacy", "Privacy policy"],
    ["/terms", "Terms of use"],
  ]) {
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(heading);
  }
});

test("unknown routes return a real 404", async ({ page }) => {
  const response = await page.goto("/does-not-exist");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Page not found");
});

test("the 404 page is not indexable", async ({ page }) => {
  await page.goto("/does-not-exist");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex");
});

test("trailing-slash paths redirect to the canonical path", async ({ request }) => {
  const response = await request.get("/privacy/?ref=x", { maxRedirects: 0 });
  expect(response.status()).toBe(301);
  const location = new URL(response.headers()["location"], response.url());
  expect(location.pathname + location.search).toBe("/privacy?ref=x");
});

test("favicon and manifest icons resolve", async ({ request }) => {
  expect((await request.get("/favicon.svg")).status()).toBe(200);

  const home = await (await request.get("/")).text();
  const manifestHref = home.match(/<link rel="manifest" href="([^"]+)"/)?.[1];
  expect(manifestHref).toBeTruthy();
  const manifest = await (await request.get(manifestHref!)).json();
  for (const icon of manifest.icons as { src: string }[]) {
    expect((await request.get(icon.src)).status(), icon.src).toBe(200);
  }
});

test("HTML is never cached as immutable", async ({ request }) => {
  for (const path of ["/", "/index.html", "/privacy/index.html"]) {
    const response = await request.get(path);
    expect(response.status(), path).toBe(200);
    expect(response.headers()["cache-control"] ?? "", path).not.toContain("immutable");
  }
});

test("pages hydrate without console errors", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));
  for (const path of ["/", "/privacy", "/support"]) {
    await page.goto(path, { waitUntil: "networkidle" });
  }
  const documentRequests: string[] = [];
  page.on("request", (request) => {
    if (request.isNavigationRequest() && request.frame() === page.mainFrame()) {
      documentRequests.push(request.url());
    }
  });
  await page.getByRole("main").getByRole("link", { name: "Privacy policy" }).click();
  await expect(page).toHaveURL(/\/privacy$/);
  expect(documentRequests).toEqual([]);
  expect(errors).toEqual([]);
});

test("pages load only first-party resources, including the font", async ({ page, baseURL }) => {
  const origins = new Set<string>();
  page.on("request", (request) => origins.add(new URL(request.url()).origin));
  const font = page.waitForResponse((response) => response.url().endsWith("/fonts/inter-latin.woff2"));
  await page.goto("/");
  expect((await font).status()).toBe(200);
  expect([...origins]).toEqual([new URL(baseURL!).origin]);
});

test("home lists the products and links out to each, and to the founder", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 2, name: "Products" })).toBeVisible();
  await expect(page.getByRole("link", { name: /alaarab\.github\.io\/phren/ })).toHaveAttribute("href", "https://alaarab.github.io/phren/");
  await expect(page.getByRole("link", { name: /gitboy\.dev/ })).toHaveAttribute("href", "https://gitboy.dev");
  await expect(page.getByRole("link", { name: "Ala Arab" })).toHaveAttribute("href", "https://alaarab.com");
});
