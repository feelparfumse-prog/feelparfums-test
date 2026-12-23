import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
export default async function NotFound() {
  const t = await getTranslations("errors");
  return <div className="relative isolate overflow-hidden bg-[#dbd3c8]"><Image src="/images/campaign/satin.jpg" alt="" fill sizes="100vw" className="-z-10 object-cover" /><div className="wrap flex min-h-[calc(100svh-7.5rem)] flex-col justify-end py-14 lg:py-20"><h1 className="max-w-5xl text-h1">{t("notFoundTitle")}</h1><p className="mt-6 max-w-md text-lg">{t("notFoundText")}</p><Link href="/shop" className="btn mt-9 self-start">{t("shop")}</Link></div></div>;
}
