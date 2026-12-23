import type { MetadataRoute } from "next";
import { SITE } from "@/config/site";
export const dynamic = "force-dynamic";
export default function robots(): MetadataRoute.Robots {
  if (!SITE.indexable) return { rules: { userAgent: "*", disallow: "/" } };
  return { rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api/", "/*/checkout", "/*/cart", "/*/account", "/*/wishlist"] }, sitemap: `${SITE.url}/sitemap.xml` };
}
