import sharp from "sharp";
import { expect, test } from "@playwright/test";
import { adminLogin } from "./helpers";
test("admin is closed to visitors", async ({ page, request }) => {
  for (const p of ["", "/products", "/orders", "/customers", "/settings", "/inbox", "/products/FP-001"]) { await page.goto(`/admin${p}`); await expect(page).toHaveURL(/\/admin\/login/); } expect((await request.get("/admin/subscribers.csv")).status()).toBe(404);
  await page.getByLabel("Email").fill("owner@example.com"); await page.getByLabel("Password").fill("not-the-password"); await page.getByRole("button", { name: "Log in" }).click(); await expect(page.getByText("Email or password is incorrect")).toBeVisible();
});
test("add, publish, edit and delete a product with an uploaded photo", async ({ page }) => {
  await adminLogin(page); await page.goto("/admin/products/new"); const name = `Test Scent ${Date.now()}`;
  await page.getByLabel("Product name").fill(name); await page.locator('input[name="v.price"]').fill("abc"); await page.getByRole("button", { name: "Add product" }).click(); await expect(page.getByText("must be valid numbers")).toBeVisible(); await expect(page.getByLabel("Product name")).toHaveValue(name);
  await page.locator('input[name="v.price"]').fill("49,50"); await page.locator('input[name="v.stock"]').fill("4"); await page.locator('input[name="summary.en"]').or(page.locator('textarea[name="summary.en"]')).fill("A test.");
  await page.locator('input[type="file"]').setInputFiles({ name: "photo.png", mimeType: "image/png", buffer: await sharp({ create: { width: 800, height: 1000, channels: 3, background: "#c6aa82" } }).png().toBuffer() });
  await page.getByRole("button", { name: "Add product" }).click(); await expect(page.getByText("Product saved")).toBeVisible();
  await page.getByRole("link", { name: "View in shop" }).click(); await expect(page.locator("h1")).toHaveText(name); await expect(page.locator("main")).toContainText("49,50"); await expect.poll(() => page.locator("main img").first().evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0);
  await page.goBack(); await page.locator('input[name="v.price"]').fill("39"); await page.getByRole("button", { name: "Save product" }).click(); await expect(page.getByText("Product saved")).toBeVisible(); await expect(page.locator('input[name="v.price"]')).toHaveValue("39.00");
  page.on("dialog", (d) => d.accept()); await page.getByRole("button", { name: "Delete this product" }).click(); await expect(page).toHaveURL(/admin\/products$/); await expect(page.getByText(name)).toHaveCount(0);
});
test("rejects files that are not images", async ({ page }) => { await adminLogin(page); await page.goto("/admin/products/FP-001"); await page.locator('input[type="file"]').setInputFiles({ name: "x.png", mimeType: "image/png", buffer: Buffer.from("<script>alert(1)</script>") }); await page.getByRole("button", { name: "Save product" }).click(); await expect(page.getByText("could not be read as an image")).toBeVisible(); });
test("settings reach the shop at once", async ({ page }) => {
  await adminLogin(page); await page.goto("/admin/settings"); const free = page.locator('input[name="zone.be.free"]'), name = page.getByLabel("Legal company name"); await free.fill("60"); await name.fill("Example Shop"); await page.getByRole("button", { name: "Save settings" }).click(); await expect(page.getByText("They are live now")).toBeVisible();
  await page.goto("/en"); await expect(page.getByText("orders over €60")).toBeVisible(); await page.goto("/nl/terms"); await expect(page.locator("article")).toContainText("Example Shop"); await page.goto("/admin/settings"); await page.locator('input[name="zone.be.free"]').fill("75"); await page.getByLabel("Legal company name").fill(""); await page.getByRole("button", { name: "Save settings" }).click(); await expect(page.getByText("They are live now")).toBeVisible();
});
test("create a category and use it", async ({ page }) => {
  await adminLogin(page); await page.goto("/admin/catalogue"); await page.getByText("Add a category").click(); const f = page.locator("form").filter({ has: page.getByRole("button", { name: "Add category" }) }), n = `Summer ${Date.now()}`; for (const l of ["nl", "fr", "en"]) await f.locator(`input[name="name.${l}"]`).fill(n); await f.getByRole("button").click(); await expect(page.getByText(`${n} saved.`)).toBeVisible();
  await page.goto(`/en/collections/${n.toLowerCase().replace(" ", "-")}`); await expect(page.locator("h1")).toHaveText(n);
});
