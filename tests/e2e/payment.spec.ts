import { expect, test, type Page } from "@playwright/test";
import { addToBag, adminLogin, drawer, fillAddress, quiet } from "./helpers";
const S = "http://localhost:3101", M = "http://localhost:4010";
test.beforeEach(async ({ page }) => quiet(page));
async function toBank(page: Page, slug: string) { await addToBag(page, slug, S); await drawer(page).getByRole("link", { name: "Check out" }).click(); await expect(page.getByText("Test mode: no real money")).toBeVisible(); await fillAddress(page); await page.getByRole("button", { name: /Order with obligation to pay/ }).click(); await expect(page.getByText("Simulated bank")).toBeVisible(); return new URL(page.url()).searchParams.get("id")!; }
const back = (p: Page) => p.getByRole("link", { name: "Return to shop" }).click();
async function stock(page: Page, id: string) { await page.goto(`${S}/admin/products/${id}`); return Number(await page.locator('input[name="v.stock"]').first().inputValue()); }

test("coming back without paying is not a sale", async ({ page }) => { await toBank(page, "pineta"); await back(page); await expect(page.locator("h1")).toHaveText("Waiting for your payment"); });
test("a paid order is confirmed once and lowers stock once", async ({ page, request }) => {
  await adminLogin(page, S); const before = await stock(page, "FP-010"), id = await toBank(page, "pineta"); await request.get(`${M}/set?id=${id}&status=paid`);
  for (let i = 0; i < 3; i++) expect((await request.post(`${S}/api/webhooks/mollie`, { form: { id } })).status()).toBe(200);
  await back(page); await expect(page.locator("h1")).toHaveText("Thank you, Eva"); expect(await stock(page, "FP-010")).toBe(before - 1);
  const text = `Walking under pines ${Date.now()}`; const number = await page.goto(`${S}/admin/orders`).then(() => page.locator("tbody tr").first().locator("a").first().innerText()); await page.goto(`${S}/admin/orders/${number}`); await page.getByLabel("Order status").selectOption("shipped"); await page.getByRole("button", { name: "Save status" }).click(); await expect(page.getByText("Status saved.")).toBeVisible();
  await page.goto(`${S}/en/product/pineta`); await page.locator("summary").filter({ hasText: "Write a review" }).click(); await page.locator("#r-order").fill(number); await page.locator("#r-email").fill("eva@example.be"); await page.locator("#r-name").fill("Eva"); await page.locator("#r-body").fill(text); await page.getByRole("button", { name: "Send review" }).click(); await expect(page.getByText("We’ll read your review")).toBeVisible();
  await page.reload(); await expect(page.getByText(text)).toHaveCount(0); await page.goto(`${S}/admin/inbox`); const row = page.locator("tr").filter({ hasText: text }); await row.getByRole("button", { name: "Publish" }).click(); await expect(row.getByRole("button", { name: "Publish" })).toHaveCount(0); await page.goto(`${S}/en/product/pineta`); await expect(page.getByText(text)).toBeVisible();
});
test("a cancelled payment keeps the bag", async ({ page, request }) => { const id = await toBank(page, "zilt"); await request.get(`${M}/set?id=${id}&status=canceled`); await back(page); await expect(page.locator("h1")).toHaveText("The payment didn’t go through"); await page.goto(`${S}/en/cart`); await expect(page.locator("main h3").first()).toHaveText("Zilt"); });
test("a wrong amount is never accepted as paid", async ({ page, request }) => { const id = await toBank(page, "zilt"); await request.get(`${M}/set?id=${id}&status=paid&amount=0.01`); await back(page); await expect(page.locator("h1")).toHaveText("Waiting for your payment"); });
test("invented webhooks change nothing", async ({ request }) => { expect((await request.post(`${S}/api/webhooks/mollie`, { form: { id: "tr_invented" } })).status()).toBe(400); expect((await request.post(`${S}/api/webhooks/stripe`, { data: {} })).status()).toBe(404); });
