import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
export default async function NotFound() { const t = await getTranslations("errors"); return <div className="wrap flex min-h-[60vh] flex-col justify-center py-24"><h1 className="text-h1">{t("notFoundTitle")}</h1><p className="mt-6 text-lg text-stone">{t("notFoundText")}</p><Link href="/shop" className="btn mt-9 self-start">{t("shop")}</Link></div>; }
