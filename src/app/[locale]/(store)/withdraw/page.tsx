import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import type { Locale } from "@/config/site";
import { pageMeta } from "@/lib/seo";
import { getSettings } from "@/lib/settings";
import { PageHead } from "@/components/ui/page-head";
import { WithdrawForm } from "@/components/ui/withdraw-form";
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> { const locale = (await params).locale as Locale, t = await getTranslations({ locale, namespace: "withdraw" }), s = await getSettings(); return pageMeta({ locale, path: "/withdraw", title: t("title"), description: t("text", { days: s.returnDays }) }); }
export default async function Withdraw() { const [t, s] = await Promise.all([getTranslations("withdraw"), getSettings()]); return <><PageHead title={t("title")} text={t("text", { days: s.returnDays })} href="/withdraw" /><div className="wrap pt-12 pb-28 lg:pt-24 lg:pb-44"><WithdrawForm /></div></>; }
