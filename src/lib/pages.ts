import "server-only";
import path from "node:path";
import { readFile } from "node:fs/promises";
import { cache } from "react";
import { marked } from "marked";
import { getTranslations } from "next-intl/server";
import type { StoreSettings } from "@/config/commerce";
import type { Locale } from "@/config/site";

/** Text pages are Markdown files in src/content/pages/<language>. Edit them there. */
export const INFO_PAGES = ["shipping", "returns", "privacy", "cookies", "terms"] as const;
export type InfoPage = (typeof INFO_PAGES)[number];
const ROOT = path.join(/* turbopackIgnore: true */ process.cwd(), "src/content/pages");
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

export const readInfoPage = cache(async (slug: InfoPage, locale: Locale) => {
  const raw = await readFile(path.join(ROOT, locale, `${slug}.md`), "utf8"), [, head = "", body = ""] = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/) ?? [];
  const meta = Object.fromEntries(head.split("\n").map((l) => { const i = l.indexOf(":"); return [l.slice(0, i).trim(), l.slice(i + 1).trim()]; }));
  return { title: meta.title ?? slug, description: meta.description ?? "", updated: new Date(`${meta.updated ?? "2026-01-01"}T12:00:00Z`), body };
});
/** Fills {{placeholders}} from the store settings. Missing details stay visible and highlighted. */
export async function renderInfoPage(body: string, s: StoreSettings, locale: Locale): Promise<string[]> {
  const t = await getTranslations({ locale, namespace: "company" });
  const filled = body.replace(/\{\{(?!rates)(\w+)(?::([^}]+))?\}\}/g, (_, key: string, note?: string) => {
    if (key === "days") return String(s.returnDays);
    if (key === "todo") return `<mark>[${esc(note ?? "")}]</mark>`;
    const v = s.company[key as keyof StoreSettings["company"]];
    return v ? esc(v) : `<mark>[${t(key as "legalName")}]</mark>`;
  }).replace(/\]\(\/(?!\/)/g, `](/${locale}/`);
  return Promise.all(filled.split("{{rates}}").map((x) => marked.parse(x, { async: true, gfm: true, breaks: true })));
}
export const readFaq = cache(async (locale: Locale) => JSON.parse(await readFile(path.join(ROOT, locale, "faq.json"), "utf8")) as { q: string; a: string }[]);
