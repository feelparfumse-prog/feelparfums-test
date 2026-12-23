import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { addToBag, drawer, fillAddress, quiet } from "./helpers";
test.beforeEach(async ({ page }) => quiet(page));

test("opens in Dutch and switches language on the same page", async ({ page }) => {
  await page.goto("/"); await expect(page).toHaveURL(/\/nl$/); await expect(page.locator("h1")).toHaveText("ONTDEK DE KUNST VAN PARFUM");
  await page.goto("/nl/shop?mood=calm"); await page.getByRole("link", { name: "Français" }).click(); await expect(page).toHaveURL(/\/fr\/shop\?mood=calm/); await expect(page.locator("h1")).toHaveText("Tous les parfums"); await expect(page.locator("html")).toHaveAttribute("lang", "fr");
});
test("every internal link works, in every language", async ({ page, request }) => {
  test.setTimeout(240_000); const seen = new Set<string>(), queue = ["/nl", "/fr", "/en"];
  while (queue.length) {
    const path = queue.shift()!; if (seen.has(path)) continue; seen.add(path);
    const r = await request.get(path); expect(r.status(), path).toBe(200); const html = await r.text();
    expect(html, path).not.toMatch(/MISSING_MESSAGE|undefined ml|NaN/);
    for (const m of html.matchAll(/href="(\/(?:nl|fr|en)(?:\/[^"?#]*)?)"/g)) if (!seen.has(m[1]!)) queue.push(m[1]!);
  }
  expect(seen.size).toBeGreaterThan(80); void page;
});
test("images load, none broken", async ({ page }) => {
  test.setTimeout(120_000);
  for (const path of ["/en", "/en/shop"]) { await page.goto(path); const n = await page.locator("main img").count(); for (let i = 0; i < n; i++) { const im = page.locator("main img").nth(i); if (!(await im.isVisible())) continue; await im.scrollIntoViewIfNeeded(); await expect.poll(() => im.evaluate((e: HTMLImageElement) => e.complete && e.naturalWidth), { message: `${path} image ${i}`, timeout: 30_000 }).toBeGreaterThan(0); } }
});
test("filters, sorting, chips and empty state", async ({ page }) => {
  await page.goto("/en/shop"); const cards = page.locator("main article"), side = drawer(page), openFilters = () => page.getByRole("button", { name: /^Filters/ }).click(), closeFilters = () => side.getByRole("button", { name: /^Show/ }).click(); await expect(cards).toHaveCount(15); await openFilters();
  await side.getByLabel(/^Women/).check(); await expect(page).toHaveURL(/gender=women/); await expect(cards).toHaveCount(5);
  await side.getByText("Concentration", { exact: true }).click(); await side.getByLabel(/^Extrait/).check(); await expect(cards).toHaveCount(1); await expect(cards.first()).toContainText("Iris Velours"); await closeFilters();
  await page.getByRole("button", { name: "Remove filter Women" }).click(); await expect(cards).toHaveCount(3);
  await page.getByRole("button", { name: "Clear all" }).click(); await expect(cards).toHaveCount(15);
  await page.getByLabel("Sort").selectOption("price-asc"); await expect(cards.first()).toContainText("Neroli Sospeso"); await page.getByLabel("Sort").selectOption("price-desc"); await expect(cards.first()).toContainText("Ambre Safran");
  await page.goto("/en/shop?min=900"); await expect(page.getByRole("heading", { name: /No fragrance matches/ })).toBeVisible();
});
test("search finds notes and explains when it finds nothing", async ({ page }) => {
  await page.goto("/en"); await page.getByRole("button", { name: "Search", exact: true }).click(); const box = page.locator("#site-search"); await box.fill("saffron"); await expect(drawer(page).getByRole("link", { name: /Ambre Safran/ })).toBeVisible();
  await box.fill("pancake"); await expect(drawer(page)).toContainText("No fragrance found"); await box.fill("vetiver"); await box.press("Enter"); await expect(page).toHaveURL(/shop\?q=vetiver/); await expect(page.locator("main article").first()).toContainText("Cold Vetiver");
});
test("wishlist keeps its contents", async ({ page }) => {
  await page.goto("/en/wishlist"); await expect(page.getByText("Your wishlist is still empty")).toBeVisible(); await page.goto("/en/shop"); await page.getByRole("button", { name: "Save Soie Blanche to your wishlist" }).click({ force: true }); await page.goto("/en/wishlist"); await expect(page.locator("main article")).toHaveCount(1);
  await page.reload(); await page.getByRole("button", { name: "Remove Soie Blanche from your wishlist" }).click(); await expect(page.getByText("Your wishlist is still empty")).toBeVisible();
});
test("cart arithmetic, persistence and removal", async ({ page }) => {
  await addToBag(page, "limonaia"); const d = drawer(page); await expect(d).toContainText("€16.00 away"); await expect(d.locator("dl")).toContainText("€63.95"); await expect(d.locator("dl")).toContainText("€11.10");
  await d.getByRole("button", { name: "One more" }).click(); await expect(d.locator("dl")).toContainText("€118.00"); await expect(d).toContainText("ships free"); await expect(d.locator("dl")).toContainText("€20.48");
  await page.reload(); await page.getByRole("button", { name: "Shopping bag, 2 items" }).click(); await expect(drawer(page).locator("dl")).toContainText("€118.00"); await drawer(page).getByRole("link", { name: "View bag" }).click();
  await expect(page.locator("h1")).toHaveText("Shopping bag"); await page.locator("main").getByRole("button", { name: "Remove Limonaia, 50 ml" }).click(); await expect(page.locator("main")).toContainText("Your bag is empty");
});
test("stock limits and sold-out sizes", async ({ page }) => {
  await page.goto("/en/product/grafiet"); await expect(page.getByText("Only 3 left in stock")).toBeVisible(); for (let i = 0; i < 2; i++) await page.locator("main").getByRole("button", { name: "One more" }).click(); await expect(page.locator("main").getByRole("button", { name: "One more" })).toBeDisabled();
  await page.getByRole("radio", { name: "100 ml" }).check({ force: true }); await expect(page.getByRole("button", { name: "Sold out" })).toBeDisabled();
});
test("checkout validates, then records a demo order without claiming payment", async ({ page }) => {
  await addToBag(page, "zilt"); await drawer(page).getByRole("link", { name: "Check out" }).click(); const go = page.getByRole("button", { name: /Place demonstration order/ }); await go.click();
  await expect(page.getByText("Check 9 fields")).toBeVisible(); await fillAddress(page, { email: "eva@", postalCode: "0123" }); await go.click(); await expect(page.locator("#email-error")).toBeVisible(); await expect(page.locator("#postalCode-error")).toContainText("four digits");
  await page.locator("#country").selectOption("NL"); await page.locator("#postalCode").fill("1012 AB"); await page.locator("#email").fill("eva@example.be"); await expect(page.locator("form")).toContainText("€14.95"); await go.click();
  await expect(page.locator("h1")).toHaveText("Demonstration order recorded"); await expect(page.locator("main")).toContainText("No payment was made"); await expect(page.locator("main")).not.toContainText("Thank you"); await page.goto("/en/cart"); await expect(page.locator("main")).toContainText("Your bag is empty");
});
test("the server ignores prices sent by the browser", async ({ request }) => {
  const address = { firstName: "A", lastName: "B", email: "a@example.be", phone: "+32470123456", country: "BE", street: "S", houseNumber: "1", extra: "", postalCode: "1000", city: "Brussel", terms: true };
  const r = await request.post("/api/checkout", { data: { checkoutId: crypto.randomUUID(), lines: [{ variantId: "FP-014-50", quantity: 1 }], method: "standard", locale: "en", expectedTotal: 1, address } }); expect(r.status()).toBe(409);
  expect((await request.post("/api/cart", { data: { lines: [{ variantId: "FP-014-50", quantity: -5 }], country: "BE", method: null, locale: "en" } })).status()).toBe(400);
  expect((await request.post("/api/cart", { data: {}, headers: { origin: "https://evil.example" } })).status()).toBe(403);
});
test("newsletter needs a valid address and consent", async ({ page }) => {
  await page.goto("/en"); const f = page.locator("section form").last(); await f.getByLabel("Email address").fill("nope"); await f.getByRole("button", { name: "Sign me up" }).click(); await expect(f).toContainText("valid email"); await f.getByLabel("Email address").fill("eva@example.be"); await f.getByRole("button", { name: "Sign me up" }).click(); await expect(f).toContainText("Tick the box");
  await f.getByLabel("Email address").fill("eva@example.be"); await f.getByRole("checkbox").check(); await f.getByRole("button", { name: "Sign me up" }).click(); await expect(page.getByText("You’re signed up")).toBeVisible();
});
test("cookie choice is asked once and can be changed", async ({ page }) => {
  await page.context().clearCookies(); await page.goto("/en"); const b = page.getByRole("region", { name: "Your choice about cookies" }); await expect(b).toBeVisible(); await b.getByRole("button", { name: "Reject all" }).click(); await expect(b).toBeHidden(); await page.reload(); await expect(page.locator("h1")).toBeVisible(); await expect(b).toBeHidden();
  await page.getByRole("button", { name: "Cookie preferences" }).click(); await expect(drawer(page).getByLabel(/^Analytics/)).not.toBeChecked();
});
test("withdrawal takes two steps and gives a dated receipt", async ({ page }) => {
  await page.goto("/en/withdraw"); await page.getByLabel("Name", { exact: true }).fill("Eva Peeters"); await page.getByLabel("Order number").fill("FP2612-TEST22"); await page.getByLabel("Email address for the acknowledgement").fill("eva@example.be"); await page.getByRole("button", { name: "Continue" }).click(); await page.getByRole("button", { name: "Confirm withdrawal" }).click(); await expect(page.getByText(/reference W-[0-9A-F]{8}/)).toBeVisible();
});
test("customers can register, log out and log in", async ({ page }) => {
  const mail = `c${Date.now()}@example.be`; await page.goto("/en/account"); const reg = page.locator("form").filter({ hasText: "At least 10" }); await reg.getByLabel("Name").fill("Eva Peeters"); await reg.getByLabel("Email address").fill(mail); await reg.getByLabel("Password").fill("roses-after-rain"); await reg.getByRole("button").click(); await expect(page.locator("h1")).toHaveText("Hello Eva");
  await page.goto("/admin"); await expect(page).toHaveURL(/admin\/login/); await page.goto("/en/account"); await page.getByRole("button", { name: "Log out" }).click(); await page.locator("#l-email").fill(mail); await page.locator("#l-pw").fill("wrong-password"); await page.getByRole("button", { name: "Log in" }).click(); await expect(page.getByText("Email or password is incorrect")).toBeVisible(); await page.locator("#l-email").fill(mail); await page.locator("#l-pw").fill("roses-after-rain"); await page.getByRole("button", { name: "Log in" }).click(); await expect(page.locator("h1")).toHaveText("Hello Eva");
});
test("search engine basics", async ({ page, request }) => {
  await page.goto("/fr/product/zilt"); await expect(page).toHaveTitle(/Zilt.*FEEL PARFUMS/); await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/fr\/product\/zilt$/); expect(await page.locator('link[rel="alternate"][hreflang]').count()).toBe(4); await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", /zilt-1\.jpg/);
  const ld = (await page.locator('script[type="application/ld+json"]').allTextContents()).map((x) => JSON.parse(x)), p = ld.find((x) => x["@type"] === "Product"); expect(p.offers[0].priceCurrency).toBe("EUR"); expect(p.aggregateRating).toBeUndefined(); expect(ld.some((x) => x["@type"] === "BreadcrumbList")).toBe(true);
  expect(await (await request.get("/robots.txt")).text()).toContain("Disallow: /"); expect(await (await request.get("/sitemap.xml")).text()).toContain("/nl/product/zilt"); expect((await request.get("/nl/product/unknown")).status()).toBe(404);
});
for (const path of ["/nl", "/fr/shop", "/en/product/soie-blanche", "/nl/cart", "/en/contact", "/fr/returns", "/en/account"]) test(`accessibility: ${path}`, async ({ page }) => {
  await page.goto(path); await page.waitForLoadState("networkidle"); const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
  expect(r.violations.map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target.join(" ")).join(" | ")}`)).toEqual([]);
});
